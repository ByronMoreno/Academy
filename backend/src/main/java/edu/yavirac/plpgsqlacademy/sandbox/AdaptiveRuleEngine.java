package edu.yavirac.plpgsqlacademy.sandbox;

import org.springframework.stereotype.Service;

import java.util.Locale;

/**
 * Motor de refuerzo adaptativo basado exclusivamente en códigos SQLSTATE
 * y patrones de error propios de PostgreSQL / PL/pgSQL (sin dependencias externas).
 */
@Service
public class AdaptiveRuleEngine {

    public record Diagnosis(
            String category,
            SandboxDtos.AdaptiveTip tip
    ) {}

    public Diagnosis diagnoseError(
            SandboxDtos.SqlErrorInfo error,
            String challengeType,
            long previousCategoryCount
    ) {
        if (error == null) {
            return null;
        }
        String state = error.sqlState() != null ? error.sqlState().toUpperCase(Locale.ROOT) : "";
        String msg = error.message() != null ? error.message().toLowerCase(Locale.ROOT) : "";
        long totalOccurrences = previousCategoryCount + 1;
        boolean escalated = totalOccurrences >= 2;

        // 1. Falta RETURN en función (SQLSTATE 2F005)
        if ("2F005".equals(state) || msg.contains("without return")) {
            return new Diagnosis("MISSING_RETURN", new SandboxDtos.AdaptiveTip(
                    "MISSING_RETURN",
                    "Tu función terminó sin ejecutar RETURN",
                    "En PostgreSQL toda función cuyo tipo de retorno no sea VOID debe ejecutar una sentencia RETURN en todos los caminos posibles (incluidos IF y ELSE).",
                    "CREATE OR REPLACE FUNCTION mi_fn(p_x NUMERIC)\nRETURNS NUMERIC\nLANGUAGE plpgsql AS $$\nBEGIN\n    IF p_x <= 0 THEN\n        RETURN 0;\n    END IF;\n    RETURN p_x * 0.15;\nEND;\n$$;",
                    escalated
                            ? "Refuerzo detectado (" + totalOccurrences + " intentos): revisa si tu RETURN está dentro de un IF sin cubrir el caso ELSE, o si olvidaste escribir RETURN al final de BEGIN...END."
                            : "Agrega RETURN <valor>; al final del bloque BEGIN...END.",
                    totalOccurrences,
                    escalated
            ));
        }

        // 2. Timeout / posible bucle infinito (SQLSTATE 57014)
        if ("57014".equals(state) || msg.contains("statement timeout") || msg.contains("canceling statement")) {
            return new Diagnosis("TIMEOUT_INFINITE_LOOP", new SandboxDtos.AdaptiveTip(
                    "TIMEOUT_INFINITE_LOOP",
                    "Tiempo máximo de ejecución superado (posible bucle infinito)",
                    "El sandbox detuvo la ejecución tras 3 segundos para proteger PostgreSQL. Esto ocurre casi siempre por un LOOP o WHILE cuya condición nunca cambia.",
                    "WHILE v_i <= 10 LOOP\n    v_i := v_i + 1; -- Asegura avanzar el contador\nEND LOOP;",
                    escalated
                            ? "Refuerzo detectado: verifica que cada LOOP tenga una condición EXIT WHEN o que el contador se incremente en cada iteración."
                            : "Revisa las condiciones de salida de tus bucles LOOP/WHILE.",
                    totalOccurrences,
                    escalated
            ));
        }

        // 3. Permiso denegado / operación bloqueada por sandbox (SQLSTATE 42501)
        if ("42501".equals(state) || "SANDBOX_POLICY".equals(state)) {
            return new Diagnosis("SANDBOX_SECURITY", new SandboxDtos.AdaptiveTip(
                    "SANDBOX_SECURITY",
                    "Operación restringida en el laboratorio PostgreSQL",
                    "El rol sandbox_runner no tiene permisos de superusuario, acceso a archivos del servidor ni modificación de parámetros de seguridad.",
                    "-- Usa tablas dentro de tu esquema temporal de prácticas:\nSELECT * FROM productos;",
                    "Limítate a SQL y PL/pgSQL estándar sobre las tablas del ejercicio.",
                    totalOccurrences,
                    escalated
            ));
        }

        // 4. Error con NEW / OLD en triggers
        if (msg.contains("record \"new\" is not assigned") || msg.contains("record \"old\" is not assigned")
                || msg.contains("has no field")) {
            return new Diagnosis("TRIGGER_RECORD_MISUSE", new SandboxDtos.AdaptiveTip(
                    "TRIGGER_RECORD_MISUSE",
                    "Uso incorrecto de NEW o OLD en el Trigger",
                    "Recuerda la regla de PostgreSQL: en INSERT solo existe NEW, en DELETE solo existe OLD, y en UPDATE existen ambos. Además el nombre de campo debe coincidir exactamente con la columna de la tabla.",
                    "IF TG_OP = 'INSERT' THEN\n    -- Usa solo NEW.columna\nELSIF TG_OP = 'DELETE' THEN\n    -- Usa solo OLD.columna\nELSIF TG_OP = 'UPDATE' THEN\n    -- Puedes comparar OLD.columna y NEW.columna\nEND IF;",
                    escalated
                            ? "Refuerzo detectado (" + totalOccurrences + " veces): separa tu lógica con IF TG_OP = 'INSERT' ... ELSIF TG_OP = 'DELETE' y verifica el nombre exacto de cada columna."
                            : "Comprueba que usas NEW para INSERT/UPDATE y OLD para UPDATE/DELETE.",
                    totalOccurrences,
                    escalated
            ));
        }

        // 5. Referencia ambigua entre parámetro/variable y columna (SQLSTATE 42702)
        if ("42702".equals(state) || msg.contains("ambiguous")) {
            return new Diagnosis("AMBIGUOUS_IDENTIFIER", new SandboxDtos.AdaptiveTip(
                    "AMBIGUOUS_IDENTIFIER",
                    "Nombre ambiguo entre variable/parámetro y columna",
                    "PostgreSQL no puede distinguir si te refieres a una columna de la tabla o a una variable/parámetro con el mismo nombre.",
                    "CREATE OR REPLACE FUNCTION ejemplo(p_id INT)\nRETURNS TABLE(prod_id INT, prod_nombre VARCHAR) ...\nSELECT p.id, p.nombre FROM productos p WHERE p.id = p_id;",
                    escalated
                            ? "Refuerzo detectado: usa prefijos p_ para parámetros, v_ para variables y alias de tabla (p.columna) en tus SELECT."
                            : "Agrega un alias a la tabla (ej. p.nombre) o renombra tu variable con prefijo v_.",
                    totalOccurrences,
                    escalated
            ));
        }

        // 5b. SELECT sin INTO dentro de bloque PL/pgSQL (suele reportarse con 42601)
        if (msg.contains("query has no destination for result data") || "21000".equals(state) || "P0003".equals(state)) {
            return new Diagnosis("SELECT_WITHOUT_INTO", new SandboxDtos.AdaptiveTip(
                    "SELECT_WITHOUT_INTO",
                    "SELECT dentro de PL/pgSQL requiere INTO o PERFORM",
                    "Dentro de un bloque PL/pgSQL no puedes ejecutar un SELECT suelto: debes guardar su resultado con SELECT ... INTO variable, o usar RETURN QUERY si es una función tabular.",
                    "SELECT SUM(total)\nINTO v_total\nFROM pedidos;",
                    escalated
                            ? "Refuerzo detectado (" + totalOccurrences + " veces): recuerda que en PL/pgSQL todo SELECT de una fila usa SELECT col INTO v_var FROM ...;"
                            : "Agrega la cláusula INTO v_variable en tu consulta SELECT.",
                    totalOccurrences,
                    escalated
            ));
        }

        // 6. Error de sintaxis PL/pgSQL (SQLSTATE 42601)
        if ("42601".equals(state)) {
            String extra = "TRIGGER".equals(challengeType)
                    ? "Verifica que tu función termine con END; $$; y que CREATE TRIGGER use FOR EACH ROW EXECUTE FUNCTION nombre_fn();"
                    : "Revisa puntos y coma (;), cierres END IF; / END LOOP; y delimitadores $$.";
            return new Diagnosis("SYNTAX_ERROR", new SandboxDtos.AdaptiveTip(
                    "SYNTAX_ERROR",
                    "Error de sintaxis en PostgreSQL (SQLSTATE 42601)",
                    "PostgreSQL encontró una palabra o símbolo inesperado" + (error.line() != null ? " cerca de la línea " + error.line() : "") + ". En PL/pgSQL cada sentencia debe terminar en ';' y cada estructura (IF, LOOP, BEGIN) exige su cierre exacto.",
                    "IF condicion THEN\n    -- instrucciones;\nELSIF otra_condicion THEN\n    -- instrucciones;\nEND IF;",
                    escalated
                            ? "Refuerzo detectado (" + totalOccurrences + " errores de sintaxis): revisa 3 clásicos de PL/pgSQL: 1) usar ELSIF (no ELIF), 2) asignar con :=, 3) cerrar con END IF; y END $$."
                            : extra,
                    totalOccurrences,
                    escalated
            ));
        }

        // 7. Columna o variable inexistente (SQLSTATE 42703)
        if ("42703".equals(state)) {
            return new Diagnosis("UNDEFINED_COLUMN_OR_VAR", new SandboxDtos.AdaptiveTip(
                    "UNDEFINED_COLUMN_OR_VAR",
                    "Variable o columna no reconocida (SQLSTATE 42703)",
                    "PostgreSQL no encontró el identificador indicado. Puede ser una variable no declarada en DECLARE o una columna mal escrita.",
                    "DECLARE\n    v_total NUMERIC := 0;\nBEGIN\n    v_total := v_total + 10;\nEND;",
                    escalated
                            ? "Refuerzo detectado: revisa la sección DECLARE y confirma que cada variable esté declarada antes de usarla y que los nombres de columnas coincidan con el esquema del ejercicio."
                            : "Verifica la ortografía de tus variables en DECLARE y los nombres de columna.",
                    totalOccurrences,
                    escalated
            ));
        }

        // 8. Incompatibilidad de tipos (SQLSTATE 42804 / 42883)
        if ("42804".equals(state) || "42883".equals(state) || "22P02".equals(state)) {
            return new Diagnosis("TYPE_MISMATCH", new SandboxDtos.AdaptiveTip(
                    "TYPE_MISMATCH",
                    "Incompatibilidad de tipos de datos en PostgreSQL (" + state + ")",
                    "El tipo de dato devuelto o asignado no coincide con el esperado por la columna, el parámetro o la firma RETURNS.",
                    "-- En RETURNS TABLE, los tipos del SELECT deben coincidir en orden y tipo:\nRETURNS TABLE(prod_id INT, prod_nombre VARCHAR, prod_stock INT)",
                    escalated
                            ? "Refuerzo detectado: compara uno a uno los tipos declarados en RETURNS / DECLARE frente a las columnas de la tabla (o usa tabla.columna%TYPE)."
                            : "Verifica los tipos de tus variables y el orden de columnas en SELECT / RETURNS.",
                    totalOccurrences,
                    escalated
            ));
        }

        // 9. Tabla o relación no existe (SQLSTATE 42P01)
        if ("42P01".equals(state)) {
            return new Diagnosis("UNDEFINED_TABLE", new SandboxDtos.AdaptiveTip(
                    "UNDEFINED_TABLE",
                    "Tabla no encontrada en el esquema de prácticas (SQLSTATE 42P01)",
                    "La tabla referenciada no existe en el entorno del ejercicio o su nombre está escrito distinto.",
                    "-- Consulta el enunciado del reto para ver los nombres exactos de tablas y columnas.",
                    "Verifica el nombre exacto de las tablas creadas para este ejercicio.",
                    totalOccurrences,
                    escalated
            ));
        }

        // Fallback genérico PostgreSQL
        return new Diagnosis("POSTGRES_ERROR_" + (state.isEmpty() ? "GENERAL" : state), new SandboxDtos.AdaptiveTip(
                "POSTGRES_ERROR",
                "PostgreSQL reportó el error " + (state.isEmpty() ? "" : "[" + state + "]"),
                error.message(),
                error.hint() != null ? "-- Sugerencia de PostgreSQL:\n-- " + error.hint() : "-- Revisa la línea indicada en el editor.",
                "Corrige el error señalado por PostgreSQL y vuelve a ejecutar en el laboratorio.",
                totalOccurrences,
                escalated
        ));
    }

    public Diagnosis diagnoseFailedTests(
            String challengeType,
            String firstFailureDescription,
            long previousLogicFailures
    ) {
        long total = previousLogicFailures + 1;
        boolean escalated = total >= 2;
        String example = switch (challengeType) {
            case "FUNCTION" -> "IF p_subtotal IS NULL OR p_subtotal <= 0 THEN\n    RETURN 0;\nEND IF;\nRETURN ROUND(p_subtotal * 0.15, 2);";
            case "TRIGGER" -> "CREATE TRIGGER trg_ejemplo\nBEFORE INSERT ON mi_tabla\nFOR EACH ROW\nEXECUTE FUNCTION fn_ejemplo();";
            default -> "RAISE NOTICE 'Etiqueta: %', v_resultado;";
        };
        return new Diagnosis("LOGIC_TEST_FAILURE", new SandboxDtos.AdaptiveTip(
                "LOGIC_TEST_FAILURE",
                "Tu código se ejecutó, pero no superó todas las pruebas automáticas",
                "Fallo principal detectado: " + firstFailureDescription + ". Esto indica que la sintaxis es válida, pero falta cubrir un requisito o caso límite.",
                example,
                escalated
                        ? "Refuerzo adaptativo (" + total + " intentos con fallo lógico): revisa los casos límite (valores 0, NULL, negativos, texto exacto del NOTICE o eventos UPDATE/DELETE en triggers)."
                        : "Revisa el detalle de cada caso de prueba fallido y ajusta tu lógica.",
                total,
                escalated
        ));
    }
}
