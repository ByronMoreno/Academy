-- ============================================================================
-- V2: Contenido semilla MVP - 3 Módulos completos (Bloques, Funciones, Triggers)
-- 9 Lecciones x 5 Etapas obligatorias + 9 Retos con casos de prueba reales
-- ============================================================================

-- ----------------------------------------------------------------------------
-- MÓDULOS
-- ----------------------------------------------------------------------------
INSERT INTO modules (id, code, order_index, title, level, description, icon, published) VALUES
(1, 'MOD-01', 1, 'Fundamentos de PL/pgSQL', 'PRINCIPIANTE',
 'Domina bloques anónimos (DO $$), declaración de variables, tipos de datos, consultas SELECT INTO y estructuras de control dentro de PostgreSQL.',
 'terminal', TRUE),
(2, 'MOD-02', 2, 'Funciones en PostgreSQL', 'INTERMEDIO',
 'Construye funciones reutilizables con CREATE FUNCTION, parámetros tipados, RETURN, lógica con consultas SQL y retorno de conjuntos con RETURNS TABLE.',
 'function-square', TRUE),
(3, 'MOD-03', 3, 'Triggers y Auditoría Automática', 'AVANZADO',
 'Automatiza validaciones, auditoría de cambios y reglas de integridad en tiempo real con funciones trigger, BEFORE/AFTER, NEW, OLD y TG_OP.',
 'zap', TRUE);

SELECT setval('modules_id_seq', 3);

-- ----------------------------------------------------------------------------
-- LECCIONES (3 por módulo = 9 lecciones)
-- ----------------------------------------------------------------------------
INSERT INTO lessons (id, module_id, order_index, slug, title, objective, estimated_minutes) VALUES
-- Módulo 1
(1, 1, 1, 'm1-l1-primer-bloque', 'Mi primer bloque anónimo (DO $$)',
 'Comprender la estructura DECLARE / BEGIN / END y emitir salidas diagnósticas con RAISE NOTICE.', 12),
(2, 1, 2, 'm1-l2-variables-select-into', 'Variables, %TYPE y SELECT INTO',
 'Almacenar resultados de consultas SQL en variables PL/pgSQL usando SELECT INTO, %TYPE y la bandera FOUND.', 15),
(3, 1, 3, 'm1-l3-control-flujo', 'Estructuras de control: IF, ELSIF y FOR',
 'Aplicar decisiones condicionales y bucles FOR dentro de bloques PL/pgSQL para procesar datos.', 18),

-- Módulo 2
(4, 2, 1, 'm2-l1-primera-funcion', 'Creación de funciones y RETURN',
 'Crear funciones escalares con CREATE OR REPLACE FUNCTION, validar entradas y retornar valores calculados.', 15),
(5, 2, 2, 'm2-l2-funciones-con-sql', 'Funciones con consultas y manejo de nulos',
 'Consultar tablas reales dentro de una función PL/pgSQL y controlar resultados vacíos con COALESCE o FOUND.', 18),
(6, 2, 3, 'm2-l3-funciones-returns-table', 'Funciones que retornan tablas (RETURNS TABLE)',
 'Devolver múltiples filas y columnas desde una función parametrizada usando RETURNS TABLE y RETURN QUERY.', 20),

-- Módulo 3
(7, 3, 1, 'm3-l1-trigger-before-validacion', 'Triggers BEFORE: validación y normalización con NEW',
 'Crear una función RETURNS TRIGGER y enlazarla con BEFORE INSERT OR UPDATE para normalizar y validar datos.', 20),
(8, 3, 2, 'm3-l2-trigger-after-auditoria', 'Auditoría automática con AFTER y TG_OP',
 'Registrar automáticamente inserciones, actualizaciones y eliminaciones en una tabla de auditoría usando TG_OP, OLD y NEW.', 22),
(9, 3, 3, 'm3-l3-trigger-control-stock', 'Reglas de negocio y RAISE EXCEPTION en Triggers',
 'Descontar stock automáticamente en ventas y bloquear operaciones inválidas lanzando excepciones personalizadas.', 25);

SELECT setval('lessons_id_seq', 9);

-- ============================================================================
-- MÓDULO 1 - LECCIÓN 1: Mi primer bloque anónimo (DO $$)
-- ============================================================================
INSERT INTO lesson_steps (lesson_id, stage_number, stage_type, title, content_json) VALUES
(1, 1, 'LEARN', 'Comprende la estructura de un bloque anónimo', $json$
{
  "summary": "Un bloque anónimo en PostgreSQL permite ejecutar código procedural PL/pgSQL directamente sin necesidad de guardarlo como función. Se inicia con DO $$ y se divide en secciones opcionales de declaración (DECLARE) y obligatorias de ejecución (BEGIN ... END).",
  "whenToUse": [
    "Probar lógica procedural rápidamente dentro de PostgreSQL.",
    "Ejecutar scripts de mantenimiento, migraciones de datos o validaciones puntuales.",
    "Aprender variables, operadores y control de flujo antes de crear funciones permanentes."
  ],
  "syntaxCode": "DO $$\nDECLARE\n    -- Declaración de variables (opcional)\n    v_mensaje TEXT := 'Hola PL/pgSQL';\nBEGIN\n    -- Instrucciones ejecutables (obligatorio)\n    RAISE NOTICE '%', v_mensaje;\nEND $$;",
  "keyPoints": [
    {"label": "DO $$ ... $$", "detail": "Delimitador de bloque anónimo en PostgreSQL. El lenguaje por defecto es plpgsql."},
    {"label": "DECLARE", "detail": "Sección donde defines variables, constantes y tipos antes de comenzar la lógica."},
    {"label": "BEGIN ... END;", "detail": "Cuerpo principal donde viven las asignaciones (:=), consultas y RAISE NOTICE."},
    {"label": "RAISE NOTICE", "detail": "Imprime mensajes informativos usando % como marcador de posición para cada variable."}
  ],
  "quiz": [
    {
      "id": "m1l1-q1",
      "question": "¿Qué sección permite declarar variables dentro de un bloque PL/pgSQL?",
      "options": ["DECLARE", "BEGIN", "END", "DO"],
      "correctIndex": 0,
      "explanation": "La sección DECLARE va antes de BEGIN y se usa para definir todas las variables locales."
    },
    {
      "id": "m1l1-q2",
      "question": "¿Cuál es el operador correcto para asignar un valor a una variable en PL/pgSQL?",
      "options": ["==", ":=", "->", "SET"],
      "correctIndex": 1,
      "explanation": "En PL/pgSQL el operador idiomático de asignación es := (por ejemplo, v_total := 100;)."
    },
    {
      "id": "m1l1-q3",
      "question": "¿Qué instrucción permite ejecutar un bloque anónimo directamente en PostgreSQL?",
      "options": ["CREATE FUNCTION", "CALL", "DO", "CREATE TRIGGER"],
      "correctIndex": 2,
      "explanation": "DO $$ ... $$; ejecuta código PL/pgSQL de forma inmediata sin almacenarlo en el catálogo."
    }
  ]
}
$json$),
(1, 2, 'OBSERVE', 'Observa un bloque ejecutarse línea por línea', $json$
{
  "intro": "Recorre cada paso para ver cómo PostgreSQL reserva las variables en memoria y genera la salida NOTICE.",
  "setupSql": "",
  "code": "DO $$\nDECLARE\n    v_nombre VARCHAR(50) := 'Carlos';\n    v_edad INTEGER := 20;\nBEGIN\n    RAISE NOTICE 'Nombre: %', v_nombre;\n    RAISE NOTICE 'Edad: %', v_edad;\nEND $$;",
  "expectedOutput": "NOTICE: Nombre: Carlos\nNOTICE: Edad: 20",
  "lineExplanations": [
    {"lineStart": 1, "lineEnd": 1, "title": "Inicio del bloque anónimo", "explanation": "DO $$ indica a PostgreSQL que compile y ejecute el bloque con el motor PL/pgSQL.", "stateSnapshot": "Motor PL/pgSQL listo"},
    {"lineStart": 2, "lineEnd": 4, "title": "Sección DECLARE", "explanation": "Se reservan v_nombre con 'Carlos' y v_edad con 20 usando el operador :=.", "stateSnapshot": "v_nombre = 'Carlos' | v_edad = 20"},
    {"lineStart": 5, "lineEnd": 6, "title": "Primer RAISE NOTICE", "explanation": "PostgreSQL sustituye el símbolo % por el valor de v_nombre y envía el aviso al cliente.", "stateSnapshot": "Salida: NOTICE: Nombre: Carlos"},
    {"lineStart": 7, "lineEnd": 8, "title": "Segundo aviso y cierre", "explanation": "Emite la edad y END $$; finaliza la ejecución liberando las variables locales.", "stateSnapshot": "Salida: NOTICE: Edad: 20 (Fin)"}
  ]
}
$json$),
(1, 3, 'COMPLETE', 'Completa el bloque PL/pgSQL', $json$
{
  "instruction": "Completa las 3 partes faltantes para declarar la variable entera v_numero con valor 10 y mostrarla por consola.",
  "template": "DO $$\n{{0}}\n    v_numero INTEGER {{1}} 10;\nBEGIN\n    RAISE NOTICE 'El número es %', {{2}};\nEND $$;",
  "blanks": [
    {"index": 0, "placeholder": "sección", "acceptedAnswers": ["DECLARE"], "hint": "Palabra clave donde se declaran variables."},
    {"index": 1, "placeholder": "operador", "acceptedAnswers": [":="], "hint": "Operador de asignación en PL/pgSQL."},
    {"index": 2, "placeholder": "variable", "acceptedAnswers": ["v_numero"], "hint": "Nombre exacto de la variable declarada arriba."}
  ],
  "setupSql": "",
  "runAfterComplete": true
}
$json$),
(1, 4, 'CODE', 'Practica en PostgreSQL real', $json$
{
  "instruction": "Escribe un bloque anónimo que declare dos variables: v_precio NUMERIC := 45.50 y v_cantidad INTEGER := 3. Calcula el total en una tercera variable v_total y muéstralo con RAISE NOTICE.",
  "goalSummary": "Ejecuta tu bloque en el sandbox y verifica que aparezca el NOTICE con 136.50.",
  "setupSql": "",
  "starterCode": "DO $$\nDECLARE\n    v_precio NUMERIC := 45.50;\n    -- Declara v_cantidad y v_total aquí\nBEGIN\n    -- Calcula v_total y usa RAISE NOTICE\nEND $$;",
  "hints": [
    "Declara v_cantidad INTEGER := 3; y v_total NUMERIC;",
    "Dentro de BEGIN escribe: v_total := v_precio * v_cantidad;",
    "Muestra el valor con: RAISE NOTICE 'Total: %', v_total;"
  ],
  "sampleExpectedNotice": "Total: 136.50"
}
$json$),
(1, 5, 'CHALLENGE', 'Reto: Calculadora en bloque anónimo', $json$
{
  "intro": "Demuestra que dominas DECLARE, BEGIN, asignaciones y RAISE NOTICE sin código de ejemplo.",
  "rubric": [
    "Usa un bloque anónimo DO $$ válido en PostgreSQL.",
    "Declara dos enteros con valores 15 y 25, calcula su suma y su multiplicación.",
    "Muestra exactamente ambos resultados usando RAISE NOTICE."
  ]
}
$json$);

INSERT INTO challenges (id, lesson_id, challenge_type, title, prompt, starter_code, setup_sql, solution_reference, max_score) VALUES
(1, 1, 'ANONYMOUS_BLOCK', 'Reto 1.1: Suma y producto en bloque anónimo',
 'Crea un bloque anónimo (DO $$) que declare dos variables enteras v_a := 15 y v_b := 25, calcule su suma y su producto en variables separadas, y muestre exactamente dos mensajes RAISE NOTICE: uno con "Suma: 40" y otro con "Producto: 375".',
 $sql$DO $$
DECLARE
    -- Declara v_a, v_b, v_suma y v_producto
BEGIN
    -- Calcula y muestra con RAISE NOTICE
END $$;$sql$,
 '',
 $sql$DO $$
DECLARE
    v_a INTEGER := 15;
    v_b INTEGER := 25;
    v_suma INTEGER;
    v_producto INTEGER;
BEGIN
    v_suma := v_a + v_b;
    v_producto := v_a * v_b;
    RAISE NOTICE 'Suma: %', v_suma;
    RAISE NOTICE 'Producto: %', v_producto;
END $$;$sql$, 100);

INSERT INTO test_cases (challenge_id, order_index, description, check_type, verification_sql, expected_value, weight, is_hidden) VALUES
(1, 1, 'Emite el resultado correcto de la suma (Suma: 40)', 'NOTICE_CONTAINS', '', 'Suma: 40', 50, FALSE),
(1, 2, 'Emite el resultado correcto del producto (Producto: 375)', 'NOTICE_CONTAINS', '', 'Producto: 375', 50, FALSE);

-- ============================================================================
-- MÓDULO 1 - LECCIÓN 2: Variables, %TYPE y SELECT INTO
-- ============================================================================
INSERT INTO lesson_steps (lesson_id, stage_number, stage_type, title, content_json) VALUES
(2, 1, 'LEARN', 'Conecta SQL con tus variables PL/pgSQL', $json$
{
  "summary": "Para leer datos de una tabla dentro de un bloque PL/pgSQL se usa SELECT ... INTO variable. Con %TYPE heredas automáticamente el tipo de dato de una columna real, evitando errores si la tabla cambia en el futuro.",
  "whenToUse": [
    "Consultar el valor de un registro específico para usarlo en cálculos.",
    "Evitar desajustes de tipo de dato mediante tabla.columna%TYPE.",
    "Comprobar con la variable automática FOUND si la consulta devolvió al menos una fila."
  ],
  "syntaxCode": "DO $$\nDECLARE\n    v_nombre productos.nombre%TYPE;\n    v_precio productos.precio%TYPE;\nBEGIN\n    SELECT nombre, precio\n    INTO v_nombre, v_precio\n    FROM productos\n    WHERE id = 1;\n\n    IF FOUND THEN\n        RAISE NOTICE 'Producto: % ($%)', v_nombre, v_precio;\n    END IF;\nEND $$;",
  "keyPoints": [
    {"label": "SELECT ... INTO", "detail": "Asigna los valores de una fila directamente a variables declaradas."},
    {"label": "tabla.columna%TYPE", "detail": "Copia dinámicamente el tipo de dato de esa columna en PostgreSQL."},
    {"label": "FOUND", "detail": "Variable booleana especial que vale TRUE si SELECT INTO encontró una fila, y FALSE si no."}
  ],
  "quiz": [
    {
      "id": "m1l2-q1",
      "question": "¿Para qué sirve declarar v_precio productos.precio%TYPE?",
      "options": [
        "Para crear una nueva columna en la tabla productos",
        "Para que v_precio adopte automáticamente el mismo tipo de dato que la columna precio",
        "Para convertir texto a número automáticamente",
        "Para declarar un arreglo de precios"
      ],
      "correctIndex": 1,
      "explanation": "%TYPE vincula el tipo de la variable al tipo real de la columna en PostgreSQL."
    },
    {
      "id": "m1l2-q2",
      "question": "¿Qué valor tiene la variable FOUND si SELECT INTO no encuentra ningún registro?",
      "options": ["NULL", "0", "FALSE", "Lanza error siempre"],
      "correctIndex": 2,
      "explanation": "Sin la cláusula STRICT, SELECT INTO deja las variables en NULL y establece FOUND en FALSE."
    }
  ]
}
$json$),
(2, 2, 'OBSERVE', 'Observa SELECT INTO y FOUND en acción', $json$
{
  "intro": "Observa cómo consultamos la tabla productos precargada en el sandbox y validamos FOUND.",
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre VARCHAR(80), precio NUMERIC(10,2), stock INT); INSERT INTO productos(nombre, precio, stock) VALUES ('Teclado Mecánico', 65.00, 12), ('Mouse Gamer', 35.50, 20);",
  "code": "DO $$\nDECLARE\n    v_nombre productos.nombre%TYPE;\n    v_stock productos.stock%TYPE;\nBEGIN\n    SELECT nombre, stock\n    INTO v_nombre, v_stock\n    FROM productos\n    WHERE id = 1;\n\n    IF FOUND THEN\n        RAISE NOTICE '% tiene % unidades', v_nombre, v_stock;\n    END IF;\nEND $$;",
  "expectedOutput": "NOTICE: Teclado Mecánico tiene 12 unidades",
  "lineExplanations": [
    {"lineStart": 3, "lineEnd": 4, "title": "Tipos anclados (%TYPE)", "explanation": "v_nombre toma VARCHAR(80) y v_stock toma INT directamente desde la tabla productos.", "stateSnapshot": "v_nombre = NULL | v_stock = NULL"},
    {"lineStart": 6, "lineEnd": 9, "title": "Consulta SELECT INTO", "explanation": "Busca el producto id = 1 y guarda sus columnas en las variables locales.", "stateSnapshot": "v_nombre = 'Teclado Mecánico' | v_stock = 12 | FOUND = true"},
    {"lineStart": 11, "lineEnd": 13, "title": "Validación FOUND", "explanation": "Como FOUND es verdadero, emite el mensaje formateado con ambos valores.", "stateSnapshot": "NOTICE: Teclado Mecánico tiene 12 unidades"}
  ]
}
$json$),
(2, 3, 'COMPLETE', 'Completa la consulta SELECT INTO', $json$
{
  "instruction": "Completa el bloque para consultar el precio del producto con id = 2 usando %TYPE y SELECT INTO.",
  "template": "DO $$\nDECLARE\n    v_precio productos.precio{{0}};\nBEGIN\n    SELECT precio {{1}} v_precio\n    FROM productos\n    WHERE id = 2;\n    IF {{2}} THEN\n        RAISE NOTICE 'Precio: %', v_precio;\n    END IF;\nEND $$;",
  "blanks": [
    {"index": 0, "placeholder": "atributo", "acceptedAnswers": ["%TYPE"], "hint": "Usa %TYPE para copiar el tipo de la columna."},
    {"index": 1, "placeholder": "cláusula", "acceptedAnswers": ["INTO"], "hint": "Cláusula que guarda el resultado en la variable."},
    {"index": 2, "placeholder": "bandera", "acceptedAnswers": ["FOUND"], "hint": "Variable booleana especial de PL/pgSQL."}
  ],
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre VARCHAR(80), precio NUMERIC(10,2), stock INT); INSERT INTO productos(nombre, precio, stock) VALUES ('Teclado Mecánico', 65.00, 12), ('Mouse Gamer', 35.50, 20);",
  "runAfterComplete": true
}
$json$),
(2, 4, 'CODE', 'Calcula el valor total de un producto en stock', $json$
{
  "instruction": "La tabla productos ya existe en el sandbox. Consulta precio y stock del producto id = 1, multiplica ambos valores y muestra el valor total de inventario con RAISE NOTICE.",
  "goalSummary": "Calcula precio * stock usando SELECT INTO y muestra el resultado.",
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre VARCHAR(80), precio NUMERIC(10,2), stock INT); INSERT INTO productos(nombre, precio, stock) VALUES ('Teclado Mecánico', 65.00, 12), ('Mouse Gamer', 35.50, 20);",
  "starterCode": "DO $$\nDECLARE\n    v_precio productos.precio%TYPE;\n    v_stock productos.stock%TYPE;\n    v_valor NUMERIC(12,2);\nBEGIN\n    -- Usa SELECT INTO desde productos WHERE id = 1\nEND $$;",
  "hints": [
    "SELECT precio, stock INTO v_precio, v_stock FROM productos WHERE id = 1;",
    "v_valor := v_precio * v_stock;",
    "RAISE NOTICE 'Valor inventario: %', v_valor;"
  ],
  "sampleExpectedNotice": "Valor inventario: 780.00"
}
$json$),
(2, 5, 'CHALLENGE', 'Reto: Resumen de inventario desde PostgreSQL', $json$
{
  "intro": "Consulta la tabla productos precargada y almacena un resumen calculado en la tabla reporte_resumen.",
  "rubric": [
    "Lee la cantidad total de productos y la suma de (precio * stock) usando SELECT INTO.",
    "Inserta el resultado en reporte_resumen(total_items, valor_total).",
    "Muestra un RAISE NOTICE con el valor total del inventario."
  ]
}
$json$);

INSERT INTO challenges (id, lesson_id, challenge_type, title, prompt, starter_code, setup_sql, solution_reference, max_score) VALUES
(2, 2, 'ANONYMOUS_BLOCK', 'Reto 1.2: Resumen de inventario con SELECT INTO',
 'Se han creado las tablas productos(id, nombre, precio, stock) con 3 registros y reporte_resumen(total_items INT, valor_total NUMERIC(12,2)). Escribe un bloque anónimo que use SELECT INTO para obtener el total de unidades (SUM(stock)) y el valor total del inventario (SUM(precio * stock)), inserte esa fila en reporte_resumen y muestre un RAISE NOTICE con "Valor total: <monto>".',
 $sql$DO $$
DECLARE
    v_total_items INT;
    v_valor_total NUMERIC(12,2);
BEGIN
    -- 1. Consulta SUM(stock) y SUM(precio * stock) con SELECT INTO
    -- 2. Inserta en reporte_resumen(total_items, valor_total)
    -- 3. Emite RAISE NOTICE 'Valor total: %', v_valor_total;
END $$;$sql$,
 $sql$CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    precio NUMERIC(10,2) NOT NULL,
    stock INT NOT NULL
);
CREATE TABLE reporte_resumen (
    total_items INT NOT NULL,
    valor_total NUMERIC(12,2) NOT NULL
);
INSERT INTO productos(nombre, precio, stock) VALUES
('Laptop', 800.00, 3),
('Monitor', 250.00, 4),
('Teclado', 50.00, 10);$sql$,
 $sql$DO $$
DECLARE
    v_total_items INT;
    v_valor_total NUMERIC(12,2);
BEGIN
    SELECT SUM(stock), SUM(precio * stock)
    INTO v_total_items, v_valor_total
    FROM productos;

    INSERT INTO reporte_resumen(total_items, valor_total)
    VALUES (v_total_items, v_valor_total);

    RAISE NOTICE 'Valor total: %', v_valor_total;
END $$;$sql$, 100);

INSERT INTO test_cases (challenge_id, order_index, description, check_type, verification_sql, expected_value, weight, is_hidden) VALUES
(2, 1, 'Inserta exactamente 1 fila en reporte_resumen', 'SQL_ROWS_COUNT', 'SELECT * FROM reporte_resumen;', '1', 30, FALSE),
(2, 2, 'Calcula correctamente total_items = 17', 'SQL_EQUALS', 'SELECT total_items FROM reporte_resumen LIMIT 1;', '17', 30, FALSE),
(2, 3, 'Calcula correctamente valor_total = 3900.00', 'SQL_EQUALS', 'SELECT valor_total FROM reporte_resumen LIMIT 1;', '3900.00', 25, FALSE),
(2, 4, 'Emite RAISE NOTICE con el valor total 3900', 'NOTICE_CONTAINS', '', 'Valor total: 3900', 15, TRUE);

-- ============================================================================
-- MÓDULO 1 - LECCIÓN 3: Estructuras de control (IF, ELSIF, FOR)
-- ============================================================================
INSERT INTO lesson_steps (lesson_id, stage_number, stage_type, title, content_json) VALUES
(3, 1, 'LEARN', 'Toma decisiones y recorre registros con IF y FOR', $json$
{
  "summary": "PL/pgSQL ofrece IF / ELSIF / ELSE / END IF para lógica condicional y bucles FOR ... IN para iterar rangos numéricos o resultados completos de una consulta SELECT.",
  "whenToUse": [
    "Clasificar registros según reglas de negocio (aprobado, supletorio, reprobado).",
    "Recorrer filas de una consulta sin declarar cursores explícitos usando FOR rec IN SELECT ... LOOP.",
    "Acumular totales o actualizar múltiples filas con lógica personalizada."
  ],
  "syntaxCode": "DO $$\nDECLARE\n    v_rec RECORD;\nBEGIN\n    FOR v_rec IN SELECT nombre, nota FROM estudiantes LOOP\n        IF v_rec.nota >= 7 THEN\n            RAISE NOTICE '%: APROBADO', v_rec.nombre;\n        ELSIF v_rec.nota >= 5 THEN\n            RAISE NOTICE '%: SUPLETORIO', v_rec.nombre;\n        ELSE\n            RAISE NOTICE '%: REPROBADO', v_rec.nombre;\n        END IF;\n    END LOOP;\nEND $$;",
  "keyPoints": [
    {"label": "ELSIF (sin la E)", "detail": "En PostgreSQL se escribe ELSIF o ELSEIF, nunca ELIF."},
    {"label": "END IF; y END LOOP;", "detail": "Todo bloque de control se cierra explícitamente con punto y coma."},
    {"label": "RECORD", "detail": "Tipo genérico ideal para iterar filas de cualquier consulta en un bucle FOR."}
  ],
  "quiz": [
    {
      "id": "m1l3-q1",
      "question": "¿Cómo se cierra correctamente un bloque IF en PL/pgSQL?",
      "options": ["FI;", "END;", "END IF;", "}"],
      "correctIndex": 2,
      "explanation": "PostgreSQL exige cerrar cada estructura IF con END IF;."
    },
    {
      "id": "m1l3-q2",
      "question": "¿Qué tipo de variable se suele usar para recibir cada fila en FOR v_fila IN SELECT ... LOOP?",
      "options": ["TEXT", "RECORD", "BOOLEAN", "INTEGER"],
      "correctIndex": 1,
      "explanation": "RECORD se adapta automáticamente a las columnas devueltas por el SELECT del bucle."
    }
  ]
}
$json$),
(3, 2, 'OBSERVE', 'Recorriendo filas con FOR y clasificando con IF', $json$
{
  "intro": "Mira cómo un bucle FOR recorre la tabla estudiantes y clasifica cada calificación paso a paso.",
  "setupSql": "CREATE TABLE estudiantes (id SERIAL PRIMARY KEY, nombre VARCHAR(60), nota NUMERIC(4,2)); INSERT INTO estudiantes(nombre, nota) VALUES ('Ana', 9.20), ('Luis', 6.00), ('Sofía', 4.10);",
  "code": "DO $$\nDECLARE\n    v_est RECORD;\nBEGIN\n    FOR v_est IN SELECT nombre, nota FROM estudiantes ORDER BY id LOOP\n        IF v_est.nota >= 7 THEN\n            RAISE NOTICE '% -> APROBADO', v_est.nombre;\n        ELSIF v_est.nota >= 5 THEN\n            RAISE NOTICE '% -> SUPLETORIO', v_est.nombre;\n        ELSE\n            RAISE NOTICE '% -> REPROBADO', v_est.nombre;\n        END IF;\n    END LOOP;\nEND $$;",
  "expectedOutput": "NOTICE: Ana -> APROBADO\nNOTICE: Luis -> SUPLETORIO\nNOTICE: Sofía -> REPROBADO",
  "lineExplanations": [
    {"lineStart": 3, "lineEnd": 3, "title": "Variable RECORD", "explanation": "v_est almacenará temporalmente las columnas nombre y nota de cada iteración.", "stateSnapshot": "v_est = sin asignar"},
    {"lineStart": 5, "lineEnd": 7, "title": "Iteración 1: Ana (9.20)", "explanation": "9.20 >= 7 es verdadero, por lo que entra al primer IF.", "stateSnapshot": "NOTICE: Ana -> APROBADO"},
    {"lineStart": 8, "lineEnd": 9, "title": "Iteración 2: Luis (6.00)", "explanation": "No cumple >= 7, pero sí cumple ELSIF >= 5.", "stateSnapshot": "NOTICE: Luis -> SUPLETORIO"},
    {"lineStart": 10, "lineEnd": 13, "title": "Iteración 3: Sofía (4.10)", "explanation": "Entra a ELSE y al terminar las filas sale del END LOOP.", "stateSnapshot": "NOTICE: Sofía -> REPROBADO"}
  ]
}
$json$),
(3, 3, 'COMPLETE', 'Completa el bucle FOR y las condiciones', $json$
{
  "instruction": "Completa las palabras clave faltantes del bucle numérico que suma los números pares del 1 al 6.",
  "template": "DO $$\nDECLARE\n    v_suma INT := 0;\n    i INT;\nBEGIN\n    {{0}} i IN 1..6 LOOP\n        IF i % 2 = 0 THEN\n            v_suma := v_suma + i;\n        {{1}}\n    {{2}}\n    RAISE NOTICE 'Suma pares: %', v_suma;\nEND $$;",
  "blanks": [
    {"index": 0, "placeholder": "bucle", "acceptedAnswers": ["FOR"], "hint": "Palabra clave para iniciar un ciclo controlado por rango."},
    {"index": 1, "placeholder": "cierre IF", "acceptedAnswers": ["END IF;"], "hint": "Incluye el punto y coma al cerrar el IF."},
    {"index": 2, "placeholder": "cierre bucle", "acceptedAnswers": ["END LOOP;"], "hint": "Cierra el ciclo FOR con END LOOP;."}
  ],
  "setupSql": "",
  "runAfterComplete": true
}
$json$),
(3, 4, 'CODE', 'Actualiza estados con FOR e IF', $json$
{
  "instruction": "Recorre la tabla estudiantes y actualiza su columna estado a 'APROBADO' si nota >= 7 o 'REPROBADO' en caso contrario. Luego imprime cuántos aprobaron.",
  "goalSummary": "Combina FOR ... IN SELECT, IF/ELSE y UPDATE dentro de un bloque anónimo.",
  "setupSql": "CREATE TABLE estudiantes (id SERIAL PRIMARY KEY, nombre VARCHAR(60), nota NUMERIC(4,2), estado VARCHAR(20)); INSERT INTO estudiantes(nombre, nota) VALUES ('Ana', 9.0), ('Pedro', 5.5), ('María', 7.5);",
  "starterCode": "DO $$\nDECLARE\n    v_est RECORD;\n    v_aprobados INT := 0;\nBEGIN\n    FOR v_est IN SELECT id, nota FROM estudiantes LOOP\n        -- Actualiza estado e incrementa v_aprobados si nota >= 7\n    END LOOP;\n    RAISE NOTICE 'Aprobados: %', v_aprobados;\nEND $$;",
  "hints": [
    "Usa UPDATE estudiantes SET estado = 'APROBADO' WHERE id = v_est.id;",
    "Incrementa con v_aprobados := v_aprobados + 1;"
  ],
  "sampleExpectedNotice": "Aprobados: 2"
}
$json$),
(3, 5, 'CHALLENGE', 'Reto: Clasificador académico automático', $json$
{
  "intro": "Clasifica todos los registros de la tabla estudiantes según las 3 reglas académicas.",
  "rubric": [
    "Actualiza la columna estado de todos los registros en estudiantes.",
    "nota >= 7 -> 'APROBADO', nota >= 5 y < 7 -> 'SUPLETORIO', nota < 5 -> 'REPROBADO'.",
    "Emite un RAISE NOTICE indicando la cantidad de aprobados (Aprobados: X)."
  ]
}
$json$);

INSERT INTO challenges (id, lesson_id, challenge_type, title, prompt, starter_code, setup_sql, solution_reference, max_score) VALUES
(3, 3, 'ANONYMOUS_BLOCK', 'Reto 1.3: Clasificación de estudiantes con FOR e IF/ELSIF',
 'La tabla estudiantes(id, nombre, nota, estado) contiene 4 estudiantes con estado NULL. Escribe un bloque anónimo que recorra la tabla con FOR y actualice estado así: >= 7.00 -> ''APROBADO'', >= 5.00 y < 7.00 -> ''SUPLETORIO'', < 5.00 -> ''REPROBADO''. Además muestra RAISE NOTICE ''Aprobados: %'', v_aprobados.',
 $sql$DO $$
DECLARE
    v_est RECORD;
    v_aprobados INT := 0;
BEGIN
    -- Recorre estudiantes, clasifica con IF/ELSIF/ELSE y actualiza estado
END $$;$sql$,
 $sql$CREATE TABLE estudiantes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    nota NUMERIC(4,2) NOT NULL,
    estado VARCHAR(20)
);
INSERT INTO estudiantes(nombre, nota) VALUES
('Ana', 8.50),
('Luis', 6.20),
('Sofía', 4.00),
('Carlos', 7.00);$sql$,
 $sql$DO $$
DECLARE
    v_est RECORD;
    v_aprobados INT := 0;
BEGIN
    FOR v_est IN SELECT id, nota FROM estudiantes LOOP
        IF v_est.nota >= 7.00 THEN
            UPDATE estudiantes SET estado = 'APROBADO' WHERE id = v_est.id;
            v_aprobados := v_aprobados + 1;
        ELSIF v_est.nota >= 5.00 THEN
            UPDATE estudiantes SET estado = 'SUPLETORIO' WHERE id = v_est.id;
        ELSE
            UPDATE estudiantes SET estado = 'REPROBADO' WHERE id = v_est.id;
        END IF;
    END LOOP;
    RAISE NOTICE 'Aprobados: %', v_aprobados;
END $$;$sql$, 100);

INSERT INTO test_cases (challenge_id, order_index, description, check_type, verification_sql, expected_value, weight, is_hidden) VALUES
(3, 1, 'Ana (8.50) y Carlos (7.00 límite exacto) quedan APROBADO', 'SQL_EQUALS', 'SELECT COUNT(*) FROM estudiantes WHERE estado = ''APROBADO'';', '2', 35, FALSE),
(3, 2, 'Luis (6.20) queda en SUPLETORIO', 'SQL_EQUALS', 'SELECT estado FROM estudiantes WHERE nombre = ''Luis'';', 'SUPLETORIO', 25, FALSE),
(3, 3, 'Sofía (4.00) queda en REPROBADO', 'SQL_EQUALS', 'SELECT estado FROM estudiantes WHERE nombre = ''Sofía'';', 'REPROBADO', 25, FALSE),
(3, 4, 'Emite RAISE NOTICE "Aprobados: 2"', 'NOTICE_CONTAINS', '', 'Aprobados: 2', 15, TRUE);

-- ============================================================================
-- MÓDULO 2 - LECCIÓN 1: Creación de funciones y RETURN
-- ============================================================================
INSERT INTO lesson_steps (lesson_id, stage_number, stage_type, title, content_json) VALUES
(4, 1, 'LEARN', 'Anatomía de una función en PostgreSQL', $json$
{
  "summary": "Las funciones almacenadas en PostgreSQL encapsulan lógica reutilizable dentro de la base de datos. Se crean con CREATE OR REPLACE FUNCTION, definen parámetros tipados, especifican su tipo de retorno con RETURNS y siempre devuelven un valor mediante RETURN.",
  "whenToUse": [
    "Centralizar cálculos de negocio (impuestos, descuentos, validaciones) para usarlos desde cualquier SELECT.",
    "Evitar repetir fórmulas en múltiples consultas o aplicaciones.",
    "Garantizar consistencia de cálculo directamente en el motor PostgreSQL."
  ],
  "syntaxCode": "CREATE OR REPLACE FUNCTION calcular_descuento(\n    p_precio NUMERIC,\n    p_porcentaje NUMERIC\n)\nRETURNS NUMERIC\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_resultado NUMERIC;\nBEGIN\n    v_resultado := ROUND(p_precio * (p_porcentaje / 100.0), 2);\n    RETURN v_resultado;\nEND;\n$$;",
  "keyPoints": [
    {"label": "RETURNS tipo", "detail": "Declara el tipo de dato que devolverá la función (NUMERIC, INT, TEXT, BOOLEAN, etc.)."},
    {"label": "RETURN valor;", "detail": "Finaliza la función y devuelve el resultado. Si se omite en un camino de ejecución, PostgreSQL lanza SQLSTATE 2F005."},
    {"label": "LANGUAGE plpgsql", "detail": "Especifica que el cuerpo usa PL/pgSQL."}
  ],
  "quiz": [
    {
      "id": "m2l1-q1",
      "question": "¿Qué ocurre en PostgreSQL si una función con RETURNS NUMERIC termina BEGIN...END sin ejecutar RETURN?",
      "options": [
        "Devuelve 0 automáticamente",
        "Devuelve NULL sin error",
        "Lanza un error en tiempo de ejecución (control reached end of function without RETURN)",
        "No pasa nada"
      ],
      "correctIndex": 2,
      "explanation": "Toda función no-VOID debe ejecutar RETURN en cada ruta posible (SQLSTATE 2F005 si falta)."
    },
    {
      "id": "m2l1-q2",
      "question": "¿Cómo se invoca una función escalar calcular_iva(100) en PostgreSQL?",
      "options": ["CALL calcular_iva(100);", "SELECT calcular_iva(100);", "RUN calcular_iva(100);", "EXEC calcular_iva(100);"],
      "correctIndex": 1,
      "explanation": "Las funciones se invocan dentro de SELECT; CALL se reserva para procedimientos (PROCEDURE)."
    }
  ]
}
$json$),
(4, 2, 'OBSERVE', 'Observa cómo se crea y ejecuta una función', $json$
{
  "intro": "Observa la definición de una función que aplica un descuento y luego su invocación con SELECT.",
  "setupSql": "",
  "code": "CREATE OR REPLACE FUNCTION aplicar_descuento(p_monto NUMERIC, p_pct NUMERIC)\nRETURNS NUMERIC\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    IF p_monto IS NULL OR p_monto < 0 THEN\n        RETURN 0;\n    END IF;\n    RETURN ROUND(p_monto - (p_monto * p_pct / 100.0), 2);\nEND;\n$$;\n\nSELECT aplicar_descuento(200, 15) AS precio_final;",
  "expectedOutput": "precio_final: 170.00",
  "lineExplanations": [
    {"lineStart": 1, "lineEnd": 4, "title": "Firma de la función", "explanation": "Define el nombre, dos parámetros NUMERIC, el tipo de retorno NUMERIC y LANGUAGE plpgsql.", "stateSnapshot": "Firma registrada en pg_proc"},
    {"lineStart": 6, "lineEnd": 8, "title": "Guarda defensiva", "explanation": "Si el monto es NULL o negativo retorna 0 inmediatamente, evitando cálculos inválidos.", "stateSnapshot": "p_monto = 200 (válido)"},
    {"lineStart": 9, "lineEnd": 9, "title": "Cálculo y RETURN", "explanation": "Calcula 200 - 30 = 170.00 y lo redondea a 2 decimales con ROUND.", "stateSnapshot": "Retorna 170.00"},
    {"lineStart": 13, "lineEnd": 13, "title": "Invocación con SELECT", "explanation": "PostgreSQL ejecuta la función y devuelve una tabla con el resultado 170.00.", "stateSnapshot": "Resultado: 170.00"}
  ]
}
$json$),
(4, 3, 'COMPLETE', 'Completa la función de conversión de temperatura', $json$
{
  "instruction": "Completa las 3 partes faltantes para crear una función que convierta grados Celsius a Fahrenheit.",
  "template": "CREATE OR REPLACE FUNCTION celsius_a_fahrenheit(p_c NUMERIC)\n{{0}} NUMERIC\nLANGUAGE {{1}}\nAS $$\nBEGIN\n    {{2}} ROUND((p_c * 9.0 / 5.0) + 32, 2);\nEND;\n$$;\nSELECT celsius_a_fahrenheit(25);",
  "blanks": [
    {"index": 0, "placeholder": "cláusula", "acceptedAnswers": ["RETURNS"], "hint": "En plural: declara el tipo que devuelve la función."},
    {"index": 1, "placeholder": "lenguaje", "acceptedAnswers": ["plpgsql"], "hint": "Lenguaje procedural nativo de PostgreSQL."},
    {"index": 2, "placeholder": "instrucción", "acceptedAnswers": ["RETURN"], "hint": "En singular: devuelve el valor calculado."}
  ],
  "setupSql": "",
  "runAfterComplete": true
}
$json$),
(4, 4, 'CODE', 'Crea tu función de cálculo de propina', $json$
{
  "instruction": "Crea una función calcular_propina(p_cuenta NUMERIC) que devuelva el 10% redondeado a 2 decimales. Si p_cuenta es NULL o menor a 0, devuelve 0. Pruébala con SELECT.",
  "goalSummary": "Define la función y ejecútala con un SELECT de prueba.",
  "setupSql": "",
  "starterCode": "CREATE OR REPLACE FUNCTION calcular_propina(p_cuenta NUMERIC)\nRETURNS NUMERIC\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    -- Tu lógica aquí\nEND;\n$$;\n\nSELECT calcular_propina(85.50);",
  "hints": [
    "Valida con IF p_cuenta IS NULL OR p_cuenta <= 0 THEN RETURN 0; END IF;",
    "Retorna ROUND(p_cuenta * 0.10, 2);"
  ],
  "sampleExpectedNotice": "8.55"
}
$json$),
(4, 5, 'CHALLENGE', 'Reto: Función calcular_iva con casos límite', $json$
{
  "intro": "Tu función será verificada en el catálogo pg_proc y probada con montos normales, decimales, cero, negativos y NULL.",
  "rubric": [
    "Crear la función calcular_iva(p_subtotal NUMERIC) RETURNS NUMERIC.",
    "Calcular el 15% de IVA redondeado a 2 decimales (ROUND(p_subtotal * 0.15, 2)).",
    "Retornar 0 si p_subtotal es NULL o <= 0."
  ]
}
$json$);

INSERT INTO challenges (id, lesson_id, challenge_type, title, prompt, starter_code, setup_sql, solution_reference, max_score) VALUES
(4, 4, 'FUNCTION', 'Reto 2.1: Función calcular_iva(p_subtotal NUMERIC)',
 'Crea una función llamada calcular_iva(p_subtotal NUMERIC) que retorne NUMERIC (15% del subtotal redondeado a 2 decimales con ROUND). Si p_subtotal es NULL o menor o igual a 0, debe retornar 0.00.',
 $sql$CREATE OR REPLACE FUNCTION calcular_iva(p_subtotal NUMERIC)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
BEGIN
    -- Implementa la validación de casos límite y el cálculo del 15%
END;
$$;$sql$,
 '',
 $sql$CREATE OR REPLACE FUNCTION calcular_iva(p_subtotal NUMERIC)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_subtotal IS NULL OR p_subtotal <= 0 THEN
        RETURN 0.00;
    END IF;
    RETURN ROUND(p_subtotal * 0.15, 2);
END;
$$;$sql$, 100);

INSERT INTO test_cases (challenge_id, order_index, description, check_type, verification_sql, expected_value, weight, is_hidden) VALUES
(4, 1, 'La función calcular_iva existe en el catálogo de PostgreSQL', 'CATALOG_EXISTS',
 'SELECT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = current_schema() AND p.proname = ''calcular_iva'' AND p.prokind = ''f'');',
 'true', 20, FALSE),
(4, 2, 'Calcula correctamente IVA de 100 -> 15.00', 'SQL_EQUALS', 'SELECT calcular_iva(100);', '15.00', 25, FALSE),
(4, 3, 'Redondea correctamente decimales: calcular_iva(33.33) -> 5.00', 'SQL_EQUALS', 'SELECT calcular_iva(33.33);', '5.00', 20, FALSE),
(4, 4, 'Caso límite: monto 0 retorna 0', 'SQL_EQUALS', 'SELECT calcular_iva(0);', '0', 15, FALSE),
(4, 5, 'Caso límite oculto: NULL o negativo (-50) retorna 0', 'SQL_EQUALS', 'SELECT calcular_iva(NULL) + calcular_iva(-50);', '0', 20, TRUE);

-- ============================================================================
-- MÓDULO 2 - LECCIÓN 2: Funciones con consultas SQL
-- ============================================================================
INSERT INTO lesson_steps (lesson_id, stage_number, stage_type, title, content_json) VALUES
(5, 1, 'LEARN', 'Consultas agregadas y COALESCE dentro de funciones', $json$
{
  "summary": "El verdadero poder de PL/pgSQL aparece cuando una función consulta tablas de la base de datos. Al usar funciones de agregación como SUM(), si no hay filas coincidentes PostgreSQL devuelve NULL, por lo que conviene proteger el retorno con COALESCE.",
  "whenToUse": [
    "Calcular saldos, totales de facturación o métricas de un cliente o cuenta.",
    "Encapsular consultas complejas para reutilizarlas en reportes y vistas.",
    "Garantizar un valor por defecto limpio (como 0) cuando no existan movimientos."
  ],
  "syntaxCode": "CREATE OR REPLACE FUNCTION saldo_cuenta(p_cuenta_id INT)\nRETURNS NUMERIC\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_saldo NUMERIC;\nBEGIN\n    SELECT COALESCE(SUM(monto), 0)\n    INTO v_saldo\n    FROM movimientos\n    WHERE cuenta_id = p_cuenta_id;\n\n    RETURN v_saldo;\nEND;\n$$;",
  "keyPoints": [
    {"label": "COALESCE(SUM(...), 0)", "detail": "Convierte NULL en 0 cuando el cliente no tiene registros."},
    {"label": "Prefijo p_ y v_", "detail": "Nombrar parámetros con p_ y variables con v_ evita ambigüedades con los nombres de columnas de las tablas."}
  ],
  "quiz": [
    {
      "id": "m2l2-q1",
      "question": "¿Por qué es buena práctica usar el prefijo p_ en parámetros (ej. p_cliente_id) dentro de funciones que consultan tablas?",
      "options": [
        "Porque PostgreSQL no permite otros nombres",
        "Para evitar colisiones de nombre entre el parámetro y una columna con el mismo nombre",
        "Para que la consulta use índices automáticamente",
        "Porque es obligatorio en SQL estándar"
      ],
      "correctIndex": 1,
      "explanation": "Si un parámetro se llama igual que una columna (ej. cliente_id), PostgreSQL lanza error de referencia ambigua (42702)."
    },
    {
      "id": "m2l2-q2",
      "question": "¿Qué devuelve SUM(total) en PostgreSQL si la cláusula WHERE no coincide con ninguna fila?",
      "options": ["0", "NULL", "-1", "Lanza excepción"],
      "correctIndex": 1,
      "explanation": "SUM() sobre 0 filas siempre retorna NULL; por eso se envuelve en COALESCE(SUM(total), 0)."
    }
  ]
}
$json$),
(5, 2, 'OBSERVE', 'Observa una función que consulta pedidos', $json$
{
  "intro": "Observa cómo la función suma solo los pedidos PAGADOS de un cliente y maneja el caso sin pedidos.",
  "setupSql": "CREATE TABLE pedidos (id SERIAL PRIMARY KEY, cliente_id INT, estado VARCHAR(20), total NUMERIC(10,2)); INSERT INTO pedidos(cliente_id, estado, total) VALUES (1, 'PAGADO', 120.00), (1, 'ANULADO', 50.00), (1, 'PAGADO', 80.00);",
  "code": "CREATE OR REPLACE FUNCTION total_pagado(p_cliente_id INT)\nRETURNS NUMERIC\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_total NUMERIC;\nBEGIN\n    SELECT COALESCE(SUM(total), 0)\n    INTO v_total\n    FROM pedidos\n    WHERE cliente_id = p_cliente_id\n      AND estado = 'PAGADO';\n    RETURN v_total;\nEND;\n$$;\n\nSELECT total_pagado(1) AS cliente_1, total_pagado(99) AS sin_pedidos;",
  "expectedOutput": "cliente_1: 200.00 | sin_pedidos: 0",
  "lineExplanations": [
    {"lineStart": 8, "lineEnd": 12, "title": "Filtro + COALESCE", "explanation": "Suma únicamente filas con estado = 'PAGADO' y convierte NULL en 0 si no hay coincidencias.", "stateSnapshot": "Cliente 1 -> 200.00 | Cliente 99 -> 0"},
    {"lineStart": 13, "lineEnd": 13, "title": "Retorno seguro", "explanation": "Devuelve siempre un NUMERIC válido, nunca NULL.", "stateSnapshot": "Retorno garantizado"}
  ]
}
$json$),
(5, 3, 'COMPLETE', 'Completa la función de conteo por categoría', $json$
{
  "instruction": "Completa la función contar_productos para devolver cuántos productos activos existen en una categoría.",
  "template": "CREATE OR REPLACE FUNCTION contar_productos(p_categoria TEXT)\nRETURNS INT\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_cantidad INT;\nBEGIN\n    SELECT {{0}}(*)\n    {{1}} v_cantidad\n    FROM productos\n    WHERE categoria = {{2}};\n    RETURN v_cantidad;\nEND;\n$$;\nSELECT contar_productos('Audio');",
  "blanks": [
    {"index": 0, "placeholder": "agregación", "acceptedAnswers": ["COUNT"], "hint": "Función SQL para contar filas."},
    {"index": 1, "placeholder": "cláusula", "acceptedAnswers": ["INTO"], "hint": "Guarda el resultado en v_cantidad."},
    {"index": 2, "placeholder": "parámetro", "acceptedAnswers": ["p_categoria"], "hint": "Nombre del parámetro recibido por la función."}
  ],
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre TEXT, categoria TEXT); INSERT INTO productos(nombre, categoria) VALUES ('Audífonos', 'Audio'), ('Parlante', 'Audio'), ('Teclado', 'Periféricos');",
  "runAfterComplete": true
}
$json$),
(5, 4, 'CODE', 'Calcula el ticket promedio de un cliente', $json$
{
  "instruction": "Crea la función promedio_compras(p_cliente_id INT) RETURNS NUMERIC que calcule el promedio (ROUND(AVG(total), 2)) de los pedidos de ese cliente, devolviendo 0 si no tiene pedidos.",
  "goalSummary": "Consulta la tabla pedidos y prueba con cliente 1 y cliente 99.",
  "setupSql": "CREATE TABLE pedidos (id SERIAL PRIMARY KEY, cliente_id INT, total NUMERIC(10,2)); INSERT INTO pedidos(cliente_id, total) VALUES (1, 100.00), (1, 150.00), (2, 80.00);",
  "starterCode": "CREATE OR REPLACE FUNCTION promedio_compras(p_cliente_id INT)\nRETURNS NUMERIC\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_prom NUMERIC;\nBEGIN\n    -- Calcula ROUND(COALESCE(AVG(total), 0), 2) INTO v_prom\nEND;\n$$;\n\nSELECT promedio_compras(1), promedio_compras(99);",
  "hints": [
    "SELECT ROUND(COALESCE(AVG(total), 0), 2) INTO v_prom FROM pedidos WHERE cliente_id = p_cliente_id;",
    "Finaliza con RETURN v_prom;"
  ],
  "sampleExpectedNotice": "125.00"
}
$json$),
(5, 5, 'CHALLENGE', 'Reto: Total de compras válidas por cliente', $json$
{
  "intro": "Implementa la función total_compras_cliente(p_cliente_id INT) filtrando solo pedidos confirmados y manejando clientes inexistentes.",
  "rubric": [
    "Crear total_compras_cliente(p_cliente_id INT) RETURNS NUMERIC.",
    "Sumar únicamente los pedidos con estado = 'CONFIRMADO'.",
    "Devolver 0 cuando el cliente no tenga pedidos confirmados o no exista."
  ]
}
$json$);

INSERT INTO challenges (id, lesson_id, challenge_type, title, prompt, starter_code, setup_sql, solution_reference, max_score) VALUES
(5, 5, 'FUNCTION', 'Reto 2.2: Función total_compras_cliente(p_cliente_id INT)',
 'Dada la tabla pedidos(id, cliente_id, estado, total), crea la función total_compras_cliente(p_cliente_id INT) RETURNS NUMERIC que devuelva la suma de total de los pedidos con estado = ''CONFIRMADO'' para ese cliente. Si no tiene pedidos confirmados o el cliente no existe, debe retornar 0.',
 $sql$CREATE OR REPLACE FUNCTION total_compras_cliente(p_cliente_id INT)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
DECLARE
    v_total NUMERIC;
BEGIN
    -- Consulta la tabla pedidos filtrando por p_cliente_id y estado = 'CONFIRMADO'
END;
$$;$sql$,
 $sql$CREATE TABLE pedidos (
    id SERIAL PRIMARY KEY,
    cliente_id INT NOT NULL,
    estado VARCHAR(20) NOT NULL,
    total NUMERIC(10,2) NOT NULL
);
INSERT INTO pedidos(cliente_id, estado, total) VALUES
(10, 'CONFIRMADO', 150.50),
(10, 'CONFIRMADO', 49.50),
(10, 'CANCELADO', 500.00),
(20, 'CANCELADO', 90.00),
(30, 'CONFIRMADO', 75.25);$sql$,
 $sql$CREATE OR REPLACE FUNCTION total_compras_cliente(p_cliente_id INT)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
DECLARE
    v_total NUMERIC;
BEGIN
    SELECT COALESCE(SUM(total), 0)
    INTO v_total
    FROM pedidos
    WHERE cliente_id = p_cliente_id
      AND estado = 'CONFIRMADO';

    RETURN v_total;
END;
$$;$sql$, 100);

INSERT INTO test_cases (challenge_id, order_index, description, check_type, verification_sql, expected_value, weight, is_hidden) VALUES
(5, 1, 'La función total_compras_cliente existe en pg_proc', 'CATALOG_EXISTS',
 'SELECT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = current_schema() AND p.proname = ''total_compras_cliente'');',
 'true', 20, FALSE),
(5, 2, 'Cliente 10 suma solo pedidos CONFIRMADO (200.00) e ignora CANCELADO', 'SQL_EQUALS', 'SELECT total_compras_cliente(10);', '200.00', 30, FALSE),
(5, 3, 'Cliente 20 (solo cancelados) retorna 0', 'SQL_EQUALS', 'SELECT total_compras_cliente(20);', '0', 25, FALSE),
(5, 4, 'Caso límite oculto: cliente 999 inexistente retorna 0 y cliente 30 retorna 75.25', 'SQL_EQUALS', 'SELECT total_compras_cliente(999) + total_compras_cliente(30);', '75.25', 25, TRUE);

-- ============================================================================
-- MÓDULO 2 - LECCIÓN 3: Funciones RETURNS TABLE / RETURN QUERY
-- ============================================================================
INSERT INTO lesson_steps (lesson_id, stage_number, stage_type, title, content_json) VALUES
(6, 1, 'LEARN', 'Devuelve conjuntos de filas con RETURNS TABLE', $json$
{
  "summary": "En PostgreSQL una función también puede comportarse como una tabla parametrizada usando RETURNS TABLE(...) y RETURN QUERY SELECT .... Luego se consulta directamente en la cláusula FROM.",
  "whenToUse": [
    "Construir reportes parametrizados (por rango de fechas, stock mínimo o categoría).",
    "Reutilizar consultas con filtros dinámicos desde aplicaciones backend o BI.",
    "Encapsular joins y cálculos columna por columna devolviendo múltiples registros."
  ],
  "syntaxCode": "CREATE OR REPLACE FUNCTION productos_por_categoria(p_cat TEXT)\nRETURNS TABLE (\n    producto_id INT,\n    producto_nombre VARCHAR,\n    producto_precio NUMERIC\n)\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    RETURN QUERY\n    SELECT p.id, p.nombre, p.precio\n    FROM productos p\n    WHERE p.categoria = p_cat\n    ORDER BY p.precio DESC;\nEND;\n$$;\n\nSELECT * FROM productos_por_categoria('Redes');",
  "keyPoints": [
    {"label": "RETURNS TABLE(...)", "detail": "Define el nombre y tipo de cada columna de salida."},
    {"label": "RETURN QUERY", "detail": "Agrega todas las filas de un SELECT al resultado de la función."},
    {"label": "Aliases de tabla (p.id)", "detail": "Califica las columnas con alias para evitar conflictos con los nombres de salida de RETURNS TABLE."}
  ],
  "quiz": [
    {
      "id": "m2l3-q1",
      "question": "¿Qué instrucción agrega todas las filas de un SELECT al resultado de una función RETURNS TABLE?",
      "options": ["RETURN ROW", "RETURN QUERY", "RETURN TABLE", "YIELD SELECT"],
      "correctIndex": 1,
      "explanation": "RETURN QUERY ejecuta el SELECT y devuelve el conjunto completo de filas."
    },
    {
      "id": "m2l3-q2",
      "question": "¿Cuál es la forma correcta de consultar todas las columnas de una función tabular mi_reporte(10)?",
      "options": ["SELECT * FROM mi_reporte(10);", "CALL mi_reporte(10);", "DO mi_reporte(10);", "EXEC * FROM mi_reporte(10);"],
      "correctIndex": 0,
      "explanation": "Las funciones que devuelven conjuntos (SRF) se usan directamente en la cláusula FROM."
    }
  ]
}
$json$),
(6, 2, 'OBSERVE', 'Observa RETURN QUERY en ejecución', $json$
{
  "intro": "Observa cómo la función filtra productos caros y devuelve una tabla ordenada.",
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre VARCHAR(80), precio NUMERIC(10,2), stock INT); INSERT INTO productos(nombre, precio, stock) VALUES ('Switch 24P', 180.00, 4), ('Cable UTP', 12.00, 50), ('Router WiFi 6', 110.00, 2);",
  "code": "CREATE OR REPLACE FUNCTION productos_caros(p_min_precio NUMERIC)\nRETURNS TABLE (nombre_prod VARCHAR, precio_prod NUMERIC)\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    RETURN QUERY\n    SELECT p.nombre, p.precio\n    FROM productos p\n    WHERE p.precio >= p_min_precio\n    ORDER BY p.precio DESC;\nEND;\n$$;\n\nSELECT * FROM productos_caros(100);",
  "expectedOutput": "Switch 24P (180.00) | Router WiFi 6 (110.00)",
  "lineExplanations": [
    {"lineStart": 2, "lineEnd": 2, "title": "Esquema de salida", "explanation": "Se usan nombres distintos (nombre_prod, precio_prod) para evitar colisión con p.nombre y p.precio.", "stateSnapshot": "2 columnas definidas"},
    {"lineStart": 6, "lineEnd": 10, "title": "RETURN QUERY", "explanation": "Filtra productos >= 100 y los entrega ordenados de mayor a menor precio.", "stateSnapshot": "2 filas retornadas"},
    {"lineStart": 14, "lineEnd": 14, "title": "Consulta tabular", "explanation": "SELECT * FROM productos_caros(100) consume la función igual que una vista parametrizada.", "stateSnapshot": "Tabla de resultados lista"}
  ]
}
$json$),
(6, 3, 'COMPLETE', 'Completa la función tabular', $json$
{
  "instruction": "Completa la definición de una función que retorna nombre y stock de productos disponibles.",
  "template": "CREATE OR REPLACE FUNCTION disponibles()\n{{0}} TABLE (nombre_item VARCHAR, stock_item INT)\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    {{1}} QUERY\n    SELECT p.nombre, p.stock\n    FROM productos p\n    WHERE p.stock > 0;\nEND;\n$$;\nSELECT * {{2}} disponibles();",
  "blanks": [
    {"index": 0, "placeholder": "cláusula", "acceptedAnswers": ["RETURNS"], "hint": "Declara el tipo de salida tabular."},
    {"index": 1, "placeholder": "instrucción", "acceptedAnswers": ["RETURN"], "hint": "Junto con QUERY devuelve todas las filas del SELECT."},
    {"index": 2, "placeholder": "cláusula", "acceptedAnswers": ["FROM"], "hint": "Las funciones tabulares se consultan en FROM."}
  ],
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre VARCHAR(80), stock INT); INSERT INTO productos(nombre, stock) VALUES ('SSD 1TB', 8), ('RAM 16GB', 0);",
  "runAfterComplete": true
}
$json$),
(6, 4, 'CODE', 'Filtra clientes por ciudad con RETURNS TABLE', $json$
{
  "instruction": "Crea una función clientes_ciudad(p_ciudad VARCHAR) que retorne TABLE(id_cliente INT, nombre_cliente VARCHAR) con los clientes de esa ciudad ordenados por nombre.",
  "goalSummary": "Implementa RETURNS TABLE + RETURN QUERY y pruébala con Quito.",
  "setupSql": "CREATE TABLE clientes (id SERIAL PRIMARY KEY, nombre VARCHAR(80), ciudad VARCHAR(50)); INSERT INTO clientes(nombre, ciudad) VALUES ('Carlos', 'Quito'), ('Ana', 'Quito'), ('Pedro', 'Cuenca');",
  "starterCode": "CREATE OR REPLACE FUNCTION clientes_ciudad(p_ciudad VARCHAR)\nRETURNS TABLE (id_cliente INT, nombre_cliente VARCHAR)\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    -- Usa RETURN QUERY SELECT ...\nEND;\n$$;\n\nSELECT * FROM clientes_ciudad('Quito');",
  "hints": [
    "RETURN QUERY SELECT c.id, c.nombre FROM clientes c WHERE c.ciudad = p_ciudad ORDER BY c.nombre;"
  ],
  "sampleExpectedNotice": "2 filas (Ana, Carlos)"
}
$json$),
(6, 5, 'CHALLENGE', 'Reto: Alerta de productos con bajo stock', $json$
{
  "intro": "Crea una función tabular que identifique rápidamente los productos cuyo stock esté por debajo o igual a un umbral.",
  "rubric": [
    "Crear productos_bajo_stock(p_minimo INT) RETURNS TABLE(prod_id INT, prod_nombre VARCHAR, prod_stock INT).",
    "Retornar productos con stock <= p_minimo ordenados por stock ASC, id ASC.",
    "Validar que no retorne filas cuando el mínimo sea inferior a todos los stocks."
  ]
}
$json$);

INSERT INTO challenges (id, lesson_id, challenge_type, title, prompt, starter_code, setup_sql, solution_reference, max_score) VALUES
(6, 6, 'FUNCTION', 'Reto 2.3: Función productos_bajo_stock(p_minimo INT)',
 'Dada la tabla productos(id INT, nombre VARCHAR, stock INT), crea la función productos_bajo_stock(p_minimo INT) RETURNS TABLE (prod_id INT, prod_nombre VARCHAR, prod_stock INT) que devuelva los productos con stock <= p_minimo ordenados por stock ascendente y luego por id ascendente.',
 $sql$CREATE OR REPLACE FUNCTION productos_bajo_stock(p_minimo INT)
RETURNS TABLE (
    prod_id INT,
    prod_nombre VARCHAR,
    prod_stock INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    -- Usa RETURN QUERY para retornar los productos con stock <= p_minimo
END;
$$;$sql$,
 $sql$CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    stock INT NOT NULL
);
INSERT INTO productos(nombre, stock) VALUES
('Mouse', 25),
('Cable HDMI', 3),
('Webcam', 5),
('Cargador', 1);$sql$,
 $sql$CREATE OR REPLACE FUNCTION productos_bajo_stock(p_minimo INT)
RETURNS TABLE (
    prod_id INT,
    prod_nombre VARCHAR,
    prod_stock INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT p.id, p.nombre, p.stock
    FROM productos p
    WHERE p.stock <= p_minimo
    ORDER BY p.stock ASC, p.id ASC;
END;
$$;$sql$, 100);

INSERT INTO test_cases (challenge_id, order_index, description, check_type, verification_sql, expected_value, weight, is_hidden) VALUES
(6, 1, 'La función productos_bajo_stock existe en el catálogo', 'CATALOG_EXISTS',
 'SELECT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = current_schema() AND p.proname = ''productos_bajo_stock'');',
 'true', 20, FALSE),
(6, 2, 'Con p_minimo = 5 retorna exactamente 3 productos', 'SQL_ROWS_COUNT', 'SELECT * FROM productos_bajo_stock(5);', '3', 30, FALSE),
(6, 3, 'El primer resultado ordenado por stock ASC es Cargador (stock 1)', 'SQL_EQUALS', 'SELECT prod_nombre FROM productos_bajo_stock(5) LIMIT 1;', 'Cargador', 30, FALSE),
(6, 4, 'Caso límite oculto: con p_minimo = 0 retorna 0 filas', 'SQL_ROWS_COUNT', 'SELECT * FROM productos_bajo_stock(0);', '0', 20, TRUE);

-- ============================================================================
-- MÓDULO 3 - LECCIÓN 1: Triggers BEFORE y validación con NEW
-- ============================================================================
INSERT INTO lesson_steps (lesson_id, stage_number, stage_type, title, content_json) VALUES
(7, 1, 'LEARN', 'Triggers BEFORE: intercepta y limpia datos antes de guardar', $json$
{
  "summary": "En PostgreSQL un trigger siempre consta de dos partes: 1) una función con RETURNS TRIGGER, y 2) la sentencia CREATE TRIGGER que la asocia a una tabla y evento. Un trigger BEFORE puede modificar los valores entrantes en el registro NEW antes de escribirlos en disco.",
  "whenToUse": [
    "Normalizar texto (TRIM, UPPER, LOWER) automáticamente antes de guardar.",
    "Asignar marcas de tiempo (updated_at := NOW()) sin depender del backend.",
    "Validar reglas de negocio y abortar con RAISE EXCEPTION si los datos son inválidos."
  ],
  "syntaxCode": "CREATE OR REPLACE FUNCTION fn_normalizar_email()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    NEW.email := LOWER(TRIM(NEW.email));\n    RETURN NEW;\nEND;\n$$;\n\nCREATE TRIGGER trg_normalizar_email\nBEFORE INSERT OR UPDATE ON usuarios\nFOR EACH ROW\nEXECUTE FUNCTION fn_normalizar_email();",
  "keyPoints": [
    {"label": "RETURNS TRIGGER", "detail": "Tipo especial obligatorio para funciones usadas en triggers. No recibe parámetros normales."},
    {"label": "NEW", "detail": "Registro con los nuevos valores en INSERT y UPDATE. Puedes modificar sus campos en un trigger BEFORE."},
    {"label": "RETURN NEW;", "detail": "Indispensable en triggers BEFORE: si devuelves NULL, PostgreSQL cancela silenciosamente la inserción de esa fila."}
  ],
  "quiz": [
    {
      "id": "m3l1-q1",
      "question": "¿Qué sucede si un trigger BEFORE INSERT ejecuta RETURN NULL; en lugar de RETURN NEW;?",
      "options": [
        "Inserta la fila con todos los campos NULL",
        "Omite/cancela la inserción de esa fila sin lanzar error",
        "Elimina toda la tabla",
        "No tiene ningún efecto"
      ],
      "correctIndex": 1,
      "explanation": "En triggers BEFORE FOR EACH ROW, retornar NULL cancela la operación para esa fila; siempre debes retornar NEW si deseas guardar."
    },
    {
      "id": "m3l1-q2",
      "question": "¿Qué momento de ejecución (timing) se necesita para modificar NEW.nombre antes de que se guarde en la tabla?",
      "options": ["AFTER", "BEFORE", "INSTEAD OF", "ALWAYS"],
      "correctIndex": 1,
      "explanation": "Solo un trigger BEFORE permite alterar NEW antes de persistirlo en la tabla."
    }
  ]
}
$json$),
(7, 2, 'OBSERVE', 'Observa un trigger BEFORE normalizando datos', $json$
{
  "intro": "Observa cómo al insertar un correo con espacios y mayúsculas, el trigger lo normaliza automáticamente.",
  "setupSql": "CREATE TABLE usuarios (id SERIAL PRIMARY KEY, email VARCHAR(120) NOT NULL);",
  "code": "CREATE OR REPLACE FUNCTION fn_limpiar_email()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    NEW.email := LOWER(TRIM(NEW.email));\n    RETURN NEW;\nEND;\n$$;\n\nCREATE TRIGGER trg_limpiar_email\nBEFORE INSERT OR UPDATE ON usuarios\nFOR EACH ROW\nEXECUTE FUNCTION fn_limpiar_email();\n\nINSERT INTO usuarios(email) VALUES ('  ANA.GOMEZ@YAVIRAC.EDU.EC  ');\nSELECT email FROM usuarios;",
  "expectedOutput": "email: ana.gomez@yavirac.edu.ec",
  "lineExplanations": [
    {"lineStart": 1, "lineEnd": 8, "title": "Función trigger", "explanation": "Limpia espacios con TRIM, pasa a minúsculas con LOWER y devuelve NEW.", "stateSnapshot": "Función fn_limpiar_email creada"},
    {"lineStart": 11, "lineEnd": 14, "title": "Vinculación a la tabla", "explanation": "Enlaza la función para dispararse BEFORE INSERT OR UPDATE por cada fila.", "stateSnapshot": "Trigger activo en usuarios"},
    {"lineStart": 16, "lineEnd": 17, "title": "Prueba automática", "explanation": "El INSERT dispara el trigger antes de escribir en disco y el SELECT confirma el correo ya limpio.", "stateSnapshot": "email = 'ana.gomez@yavirac.edu.ec'"}
  ]
}
$json$),
(7, 3, 'COMPLETE', 'Completa la función y el CREATE TRIGGER', $json$
{
  "instruction": "Completa las 3 partes faltantes para convertir automáticamente a mayúsculas el código de un producto antes de insertar.",
  "template": "CREATE OR REPLACE FUNCTION fn_upper_codigo()\nRETURNS {{0}}\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    NEW.codigo := UPPER(TRIM(NEW.codigo));\n    RETURN {{1}};\nEND;\n$$;\n\nCREATE TRIGGER trg_upper_codigo\n{{2}} INSERT ON items\nFOR EACH ROW\nEXECUTE FUNCTION fn_upper_codigo();\n\nINSERT INTO items(codigo) VALUES ('  ab-12 ');\nSELECT codigo FROM items;",
  "blanks": [
    {"index": 0, "placeholder": "tipo retorno", "acceptedAnswers": ["TRIGGER"], "hint": "Toda función trigger usa RETURNS TRIGGER."},
    {"index": 1, "placeholder": "registro", "acceptedAnswers": ["NEW"], "hint": "Devuelve el registro modificado."},
    {"index": 2, "placeholder": "momento", "acceptedAnswers": ["BEFORE"], "hint": "Debe ejecutarse ANTES de insertar."}
  ],
  "setupSql": "CREATE TABLE items (id SERIAL PRIMARY KEY, codigo VARCHAR(30));",
  "runAfterComplete": true
}
$json$),
(7, 4, 'CODE', 'Normaliza y valida precios en productos', $json$
{
  "instruction": "Crea un trigger BEFORE INSERT en productos que elimine espacios del nombre (TRIM) y lance RAISE EXCEPTION si NEW.precio <= 0.",
  "goalSummary": "Prueba insertar un producto válido y comprueba el nombre limpio.",
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre VARCHAR(80), precio NUMERIC(10,2));",
  "starterCode": "CREATE OR REPLACE FUNCTION fn_validar_producto()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    -- Limpia NEW.nombre y valida NEW.precio > 0\n    RETURN NEW;\nEND;\n$$;\n\n-- Crea el CREATE TRIGGER aquí\n\nINSERT INTO productos(nombre, precio) VALUES ('  Laptop Pro  ', 950.00);\nSELECT * FROM productos;",
  "hints": [
    "NEW.nombre := TRIM(NEW.nombre);",
    "IF NEW.precio <= 0 THEN RAISE EXCEPTION 'Precio inválido'; END IF;",
    "CREATE TRIGGER trg_validar_producto BEFORE INSERT ON productos FOR EACH ROW EXECUTE FUNCTION fn_validar_producto();"
  ],
  "sampleExpectedNotice": "Laptop Pro | 950.00"
}
$json$),
(7, 5, 'CHALLENGE', 'Reto: Trigger BEFORE de normalización y validación', $json$
{
  "intro": "Crea un trigger completo que limpie datos y rechace precios negativos o cero.",
  "rubric": [
    "Crear función trigger y trigger BEFORE INSERT OR UPDATE en la tabla productos.",
    "Normalizar NEW.nombre con TRIM y NEW.sku con UPPER(TRIM(NEW.sku)).",
    "Si NEW.precio IS NULL o NEW.precio <= 0, lanzar RAISE EXCEPTION."
  ]
}
$json$);

INSERT INTO challenges (id, lesson_id, challenge_type, title, prompt, starter_code, setup_sql, solution_reference, max_score) VALUES
(7, 7, 'TRIGGER', 'Reto 3.1: Trigger BEFORE de normalización y validación en productos',
 'Sobre la tabla productos(id, sku, nombre, precio), crea una función trigger y un trigger BEFORE INSERT OR UPDATE FOR EACH ROW que: 1) normalice NEW.sku a mayúsculas sin espacios (UPPER(TRIM(NEW.sku))), 2) limpie espacios de NEW.nombre (TRIM(NEW.nombre)), y 3) lance RAISE EXCEPTION si NEW.precio IS NULL o NEW.precio <= 0.',
 $sql$CREATE OR REPLACE FUNCTION fn_normalizar_producto()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    -- Normaliza sku y nombre, valida precio > 0 y retorna NEW
END;
$$;

CREATE TRIGGER trg_normalizar_producto
BEFORE INSERT OR UPDATE ON productos
FOR EACH ROW
EXECUTE FUNCTION fn_normalizar_producto();$sql$,
 $sql$CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(30) NOT NULL,
    nombre VARCHAR(80) NOT NULL,
    precio NUMERIC(10,2)
);$sql$,
 $sql$CREATE OR REPLACE FUNCTION fn_normalizar_producto()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.sku := UPPER(TRIM(NEW.sku));
    NEW.nombre := TRIM(NEW.nombre);
    IF NEW.precio IS NULL OR NEW.precio <= 0 THEN
        RAISE EXCEPTION 'El precio debe ser mayor a cero';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_normalizar_producto
BEFORE INSERT OR UPDATE ON productos
FOR EACH ROW
EXECUTE FUNCTION fn_normalizar_producto();$sql$, 100);

INSERT INTO test_cases (challenge_id, order_index, description, check_type, verification_sql, expected_value, weight, is_hidden) VALUES
(7, 1, 'Existe un trigger activo sobre la tabla productos en pg_trigger', 'CATALOG_EXISTS',
 'SELECT EXISTS (SELECT 1 FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = current_schema() AND c.relname = ''productos'' AND NOT t.tgisinternal);',
 'true', 20, FALSE),
(7, 2, 'Normaliza SKU en mayúsculas y nombre sin espacios al insertar', 'SQL_EQUALS',
 'INSERT INTO productos(sku, nombre, precio) VALUES (''  pr-01 '', ''  Teclado  '', 45.00); SELECT sku || ''|'' || nombre FROM productos LIMIT 1;',
 'PR-01|Teclado', 35, FALSE),
(7, 3, 'Rechaza inserción con precio <= 0 lanzando RAISE EXCEPTION (P0001)', 'SQL_THROWS_STATE',
 'INSERT INTO productos(sku, nombre, precio) VALUES (''pr-02'', ''Error'', -10.00);',
 'P0001', 25, FALSE),
(7, 4, 'Caso límite oculto: también valida en UPDATE cuando precio pasa a 0', 'SQL_THROWS_STATE',
 'UPDATE productos SET precio = 0 WHERE sku = ''PR-01'';',
 'P0001', 20, TRUE);

-- ============================================================================
-- MÓDULO 3 - LECCIÓN 2: Auditoría automática con AFTER y TG_OP
-- ============================================================================
INSERT INTO lesson_steps (lesson_id, stage_number, stage_type, title, content_json) VALUES
(8, 1, 'LEARN', 'Audita INSERT, UPDATE y DELETE con TG_OP, OLD y NEW', $json$
{
  "summary": "Los triggers AFTER son ideales para auditoría porque se disparan una vez que el cambio ya fue validado. PostgreSQL provee las variables especiales TG_OP ('INSERT', 'UPDATE', 'DELETE'), OLD (valor anterior) y NEW (valor nuevo).",
  "whenToUse": [
    "Llevar bitácora histórica de cambios de precios, sueldos o estados críticos.",
    "Cumplir requisitos de trazabilidad y seguridad en sistemas empresariales.",
    "Registrar automáticamente qué operación ocurrió sin duplicar lógica en cada módulo."
  ],
  "syntaxCode": "CREATE OR REPLACE FUNCTION fn_auditar_productos()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    IF TG_OP = 'INSERT' THEN\n        INSERT INTO auditoria(operacion, producto_id, precio_nuevo)\n        VALUES (TG_OP, NEW.id, NEW.precio);\n    ELSIF TG_OP = 'UPDATE' THEN\n        INSERT INTO auditoria(operacion, producto_id, precio_anterior, precio_nuevo)\n        VALUES (TG_OP, NEW.id, OLD.precio, NEW.precio);\n    ELSIF TG_OP = 'DELETE' THEN\n        INSERT INTO auditoria(operacion, producto_id, precio_anterior)\n        VALUES (TG_OP, OLD.id, OLD.precio);\n    END IF;\n    RETURN NULL;\nEND;\n$$;",
  "keyPoints": [
    {"label": "TG_OP", "detail": "Contiene el texto 'INSERT', 'UPDATE' o 'DELETE' indicando qué disparó el trigger."},
    {"label": "OLD vs NEW", "detail": "En INSERT solo existe NEW; en DELETE solo existe OLD; en UPDATE existen ambos."},
    {"label": "AFTER trigger", "detail": "En triggers AFTER el valor de retorno se ignora, por convención se usa RETURN NULL;."}
  ],
  "quiz": [
    {
      "id": "m3l2-q1",
      "question": "¿Qué registros están disponibles durante una operación DELETE en un trigger?",
      "options": ["Solo NEW", "Solo OLD", "Ambos OLD y NEW", "Ninguno"],
      "correctIndex": 1,
      "explanation": "Al eliminar una fila no hay fila nueva, por lo que solo existe OLD."
    },
    {
      "id": "m3l2-q2",
      "question": "¿Qué variable especial indica si el trigger se disparó por INSERT, UPDATE o DELETE?",
      "options": ["TG_EVENT", "TG_OP", "SQL_OP", "TG_ACTION"],
      "correctIndex": 1,
      "explanation": "TG_OP entrega exactamente la cadena 'INSERT', 'UPDATE' o 'DELETE'."
    }
  ]
}
$json$),
(8, 2, 'OBSERVE', 'Observa la bitácora llenándose automáticamente', $json$
{
  "intro": "Observa cómo una misma función trigger registra un INSERT y un UPDATE en la tabla auditoria_precios.",
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre VARCHAR(80), precio NUMERIC(10,2)); CREATE TABLE auditoria_precios (id SERIAL PRIMARY KEY, operacion VARCHAR(10), producto_id INT, precio_anterior NUMERIC(10,2), precio_nuevo NUMERIC(10,2));",
  "code": "CREATE OR REPLACE FUNCTION fn_auditar()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    IF TG_OP = 'INSERT' THEN\n        INSERT INTO auditoria_precios(operacion, producto_id, precio_nuevo)\n        VALUES ('INSERT', NEW.id, NEW.precio);\n    ELSIF TG_OP = 'UPDATE' THEN\n        INSERT INTO auditoria_precios(operacion, producto_id, precio_anterior, precio_nuevo)\n        VALUES ('UPDATE', NEW.id, OLD.precio, NEW.precio);\n    END IF;\n    RETURN NULL;\nEND;\n$$;\n\nCREATE TRIGGER trg_auditar\nAFTER INSERT OR UPDATE ON productos\nFOR EACH ROW\nEXECUTE FUNCTION fn_auditar();\n\nINSERT INTO productos(nombre, precio) VALUES ('Monitor', 200.00);\nUPDATE productos SET precio = 230.00 WHERE nombre = 'Monitor';\nSELECT operacion, precio_anterior, precio_nuevo FROM auditoria_precios ORDER BY id;",
  "expectedOutput": "INSERT (NULL -> 200.00) | UPDATE (200.00 -> 230.00)",
  "lineExplanations": [
    {"lineStart": 6, "lineEnd": 8, "title": "Rama INSERT", "explanation": "Cuando TG_OP = 'INSERT', registra el precio_nuevo usando NEW.precio.", "stateSnapshot": "Bitácora: INSERT 200.00"},
    {"lineStart": 9, "lineEnd": 11, "title": "Rama UPDATE", "explanation": "Compara OLD.precio (200.00) contra NEW.precio (230.00) y guarda ambos.", "stateSnapshot": "Bitácora: UPDATE 200.00 -> 230.00"},
    {"lineStart": 17, "lineEnd": 20, "title": "Disparador AFTER", "explanation": "Se ejecuta después de confirmar cada fila modificada en productos.", "stateSnapshot": "2 filas en auditoria_precios"}
  ]
}
$json$),
(8, 3, 'COMPLETE', 'Completa el trigger de auditoría de eliminaciones', $json$
{
  "instruction": "Completa las 3 partes faltantes para auditar eliminaciones usando AFTER DELETE y el registro OLD.",
  "template": "CREATE OR REPLACE FUNCTION fn_audit_del()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    IF {{0}} = 'DELETE' THEN\n        INSERT INTO log_bajas(item_id, nombre)\n        VALUES ({{1}}.id, OLD.nombre);\n    END IF;\n    RETURN NULL;\nEND;\n$$;\n\nCREATE TRIGGER trg_audit_del\n{{2}} DELETE ON items\nFOR EACH ROW\nEXECUTE FUNCTION fn_audit_del();",
  "blanks": [
    {"index": 0, "placeholder": "variable", "acceptedAnswers": ["TG_OP"], "hint": "Variable especial con el tipo de operación."},
    {"index": 1, "placeholder": "registro", "acceptedAnswers": ["OLD"], "hint": "En DELETE solo existe el registro anterior."},
    {"index": 2, "placeholder": "momento", "acceptedAnswers": ["AFTER"], "hint": "Para auditoría se ejecuta después del evento."}
  ],
  "setupSql": "CREATE TABLE items (id SERIAL PRIMARY KEY, nombre VARCHAR(50)); CREATE TABLE log_bajas (id SERIAL PRIMARY KEY, item_id INT, nombre VARCHAR(50));",
  "runAfterComplete": true
}
$json$),
(8, 4, 'CODE', 'Crea tu auditoría de cambios de salario', $json$
{
  "instruction": "Crea un trigger AFTER UPDATE en empleados que inserte en log_salarios(empleado_id, salario_anterior, salario_nuevo) solo cuando OLD.salario IS DISTINCT FROM NEW.salario.",
  "goalSummary": "Registra el cambio únicamente si el salario realmente cambió.",
  "setupSql": "CREATE TABLE empleados (id SERIAL PRIMARY KEY, nombre VARCHAR(60), salario NUMERIC(10,2)); CREATE TABLE log_salarios (id SERIAL PRIMARY KEY, empleado_id INT, salario_anterior NUMERIC(10,2), salario_nuevo NUMERIC(10,2)); INSERT INTO empleados(nombre, salario) VALUES ('Elena', 1200.00);",
  "starterCode": "CREATE OR REPLACE FUNCTION fn_log_salario()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nBEGIN\n    -- Inserta en log_salarios si cambió el salario\n    RETURN NULL;\nEND;\n$$;\n\n-- Crea el trigger AFTER UPDATE ON empleados\n\nUPDATE empleados SET salario = 1350.00 WHERE nombre = 'Elena';\nSELECT * FROM log_salarios;",
  "hints": [
    "IF OLD.salario IS DISTINCT FROM NEW.salario THEN INSERT INTO log_salarios(empleado_id, salario_anterior, salario_nuevo) VALUES (NEW.id, OLD.salario, NEW.salario); END IF;"
  ],
  "sampleExpectedNotice": "1200.00 -> 1350.00"
}
$json$),
(8, 5, 'CHALLENGE', 'Reto: Sistema completo de auditoría (INSERT, UPDATE, DELETE)', $json$
{
  "intro": "Implementa un trigger AFTER que audite las 3 operaciones DML sobre productos.",
  "rubric": [
    "Crear función y trigger AFTER INSERT OR UPDATE OR DELETE ON productos.",
    "Registrar en auditoria_productos(operacion, producto_id, precio_anterior, precio_nuevo).",
    "Manejar correctamente INSERT (OLD NULL), UPDATE (OLD y NEW) y DELETE (NEW NULL)."
  ]
}
$json$);

INSERT INTO challenges (id, lesson_id, challenge_type, title, prompt, starter_code, setup_sql, solution_reference, max_score) VALUES
(8, 8, 'TRIGGER', 'Reto 3.2: Auditoría completa INSERT / UPDATE / DELETE con TG_OP',
 'Existen las tablas productos(id, nombre, precio) y auditoria_productos(id, operacion, producto_id, precio_anterior, precio_nuevo). Crea una función trigger y un trigger AFTER INSERT OR UPDATE OR DELETE FOR EACH ROW sobre productos que registre cada operación en auditoria_productos con su operacion (TG_OP), producto_id, precio_anterior y precio_nuevo.',
 $sql$CREATE OR REPLACE FUNCTION fn_auditoria_productos()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    -- Maneja INSERT, UPDATE y DELETE usando TG_OP, OLD y NEW
    RETURN NULL;
END;
$$;

CREATE TRIGGER trg_auditoria_productos
AFTER INSERT OR UPDATE OR DELETE ON productos
FOR EACH ROW
EXECUTE FUNCTION fn_auditoria_productos();$sql$,
 $sql$CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    precio NUMERIC(10,2) NOT NULL
);
CREATE TABLE auditoria_productos (
    id SERIAL PRIMARY KEY,
    operacion VARCHAR(10) NOT NULL,
    producto_id INT NOT NULL,
    precio_anterior NUMERIC(10,2),
    precio_nuevo NUMERIC(10,2)
);$sql$,
 $sql$CREATE OR REPLACE FUNCTION fn_auditoria_productos()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO auditoria_productos(operacion, producto_id, precio_anterior, precio_nuevo)
        VALUES (TG_OP, NEW.id, NULL, NEW.precio);
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO auditoria_productos(operacion, producto_id, precio_anterior, precio_nuevo)
        VALUES (TG_OP, NEW.id, OLD.precio, NEW.precio);
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO auditoria_productos(operacion, producto_id, precio_anterior, precio_nuevo)
        VALUES (TG_OP, OLD.id, OLD.precio, NULL);
    END IF;
    RETURN NULL;
END;
$$;

CREATE TRIGGER trg_auditoria_productos
AFTER INSERT OR UPDATE OR DELETE ON productos
FOR EACH ROW
EXECUTE FUNCTION fn_auditoria_productos();$sql$, 100);

INSERT INTO test_cases (challenge_id, order_index, description, check_type, verification_sql, expected_value, weight, is_hidden) VALUES
(8, 1, 'Audita INSERT registrando operacion = INSERT y precio_nuevo = 100.00', 'SQL_EQUALS',
 'INSERT INTO productos(nombre, precio) VALUES (''Impresora'', 100.00); SELECT operacion || ''|'' || COALESCE(precio_anterior::text,''NULL'') || ''|'' || precio_nuevo::text FROM auditoria_productos ORDER BY id DESC LIMIT 1;',
 'INSERT|NULL|100.00', 30, FALSE),
(8, 2, 'Audita UPDATE registrando precio_anterior = 100.00 y precio_nuevo = 125.00', 'SQL_EQUALS',
 'UPDATE productos SET precio = 125.00 WHERE nombre = ''Impresora''; SELECT operacion || ''|'' || precio_anterior::text || ''|'' || precio_nuevo::text FROM auditoria_productos ORDER BY id DESC LIMIT 1;',
 'UPDATE|100.00|125.00', 35, FALSE),
(8, 3, 'Audita DELETE registrando precio_anterior = 125.00 y precio_nuevo = NULL', 'SQL_EQUALS',
 'DELETE FROM productos WHERE nombre = ''Impresora''; SELECT operacion || ''|'' || precio_anterior::text || ''|'' || COALESCE(precio_nuevo::text,''NULL'') FROM auditoria_productos ORDER BY id DESC LIMIT 1;',
 'DELETE|125.00|NULL', 35, TRUE);

-- ============================================================================
-- MÓDULO 3 - LECCIÓN 3: Control de stock y reglas de integridad con Triggers
-- ============================================================================
INSERT INTO lesson_steps (lesson_id, stage_number, stage_type, title, content_json) VALUES
(9, 1, 'LEARN', 'Protege el inventario con triggers transaccionales', $json$
{
  "summary": "Un trigger puede consultar y actualizar otras tablas dentro de la misma transacción. Si una regla crítica falla (como vender más unidades de las que existen en stock), RAISE EXCEPTION revierte automáticamente toda la operación.",
  "whenToUse": [
    "Descontar inventario automáticamente al registrar una venta.",
    "Bloquear sobregiros bancarios o reservas duplicadas a nivel de base de datos.",
    "Garantizar integridad incluso si múltiples aplicaciones escriben en la misma tabla."
  ],
  "syntaxCode": "CREATE OR REPLACE FUNCTION fn_descontar_stock()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_stock_actual INT;\nBEGIN\n    SELECT stock INTO v_stock_actual\n    FROM productos\n    WHERE id = NEW.producto_id;\n\n    IF v_stock_actual IS NULL OR v_stock_actual < NEW.cantidad THEN\n        RAISE EXCEPTION 'Stock insuficiente para producto %', NEW.producto_id;\n    END IF;\n\n    UPDATE productos\n    SET stock = stock - NEW.cantidad\n    WHERE id = NEW.producto_id;\n\n    RETURN NEW;\nEND;\n$$;",
  "keyPoints": [
    {"label": "Atomicidad", "detail": "Si el trigger lanza RAISE EXCEPTION, el INSERT en detalle_ventas se deshace completamente."},
    {"label": "Validar cantidad > 0", "detail": "Siempre valida tanto la existencia del producto como que la cantidad solicitada sea positiva."}
  ],
  "quiz": [
    {
      "id": "m3l3-q1",
      "question": "¿Qué ocurre con la fila que se intentaba insertar si el trigger lanza RAISE EXCEPTION?",
      "options": [
        "La fila se guarda igual y solo sale una advertencia",
        "PostgreSQL aborta y hace rollback automático de la sentencia INSERT",
        "El stock queda en negativo",
        "El trigger se desactiva"
      ],
      "correctIndex": 1,
      "explanation": "Una excepción no capturada dentro de un trigger revierte toda la sentencia que lo disparó."
    },
    {
      "id": "m3l3-q2",
      "question": "¿Cuál es el código SQLSTATE por defecto de RAISE EXCEPTION en PostgreSQL?",
      "options": ["00000", "42601", "P0001", "23505"],
      "correctIndex": 2,
      "explanation": "P0001 corresponde a raise_exception en PostgreSQL cuando no se indica un ERRCODE distinto."
    }
  ]
}
$json$),
(9, 2, 'OBSERVE', 'Observa un descuento de stock atómico', $json$
{
  "intro": "Observa cómo una venta válida descuenta el inventario inmediatamente.",
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre VARCHAR(60), stock INT); CREATE TABLE ventas (id SERIAL PRIMARY KEY, producto_id INT REFERENCES productos(id), cantidad INT); INSERT INTO productos(nombre, stock) VALUES ('SSD 500GB', 10);",
  "code": "CREATE OR REPLACE FUNCTION fn_venta_stock()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_stock INT;\nBEGIN\n    SELECT stock INTO v_stock FROM productos WHERE id = NEW.producto_id;\n    IF v_stock < NEW.cantidad THEN\n        RAISE EXCEPTION 'Stock insuficiente';\n    END IF;\n    UPDATE productos SET stock = stock - NEW.cantidad WHERE id = NEW.producto_id;\n    RETURN NEW;\nEND;\n$$;\n\nCREATE TRIGGER trg_venta_stock\nBEFORE INSERT ON ventas\nFOR EACH ROW\nEXECUTE FUNCTION fn_venta_stock();\n\nINSERT INTO ventas(producto_id, cantidad) VALUES (1, 4);\nSELECT nombre, stock FROM productos;",
  "expectedOutput": "SSD 500GB | stock: 6",
  "lineExplanations": [
    {"lineStart": 8, "lineEnd": 11, "title": "Verificación de stock", "explanation": "Lee stock actual (10) y confirma que 10 >= 4 antes de continuar.", "stateSnapshot": "v_stock = 10 | NEW.cantidad = 4"},
    {"lineStart": 12, "lineEnd": 13, "title": "Descuento y RETURN NEW", "explanation": "Actualiza el stock a 6 y permite que la venta se registre.", "stateSnapshot": "productos.stock = 6"}
  ]
}
$json$),
(9, 3, 'COMPLETE', 'Completa el control de stock insuficiente', $json$
{
  "instruction": "Completa las 3 partes faltantes para bloquear ventas sin inventario y descontar el stock.",
  "template": "CREATE OR REPLACE FUNCTION fn_check_stock()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_stock INT;\nBEGIN\n    SELECT stock {{0}} v_stock FROM productos WHERE id = NEW.producto_id;\n    IF v_stock < NEW.cantidad THEN\n        RAISE {{1}} 'Stock insuficiente';\n    END IF;\n    UPDATE productos SET stock = stock - {{2}}.cantidad WHERE id = NEW.producto_id;\n    RETURN NEW;\nEND;\n$$;",
  "blanks": [
    {"index": 0, "placeholder": "cláusula", "acceptedAnswers": ["INTO"], "hint": "Asigna el resultado del SELECT a v_stock."},
    {"index": 1, "placeholder": "nivel", "acceptedAnswers": ["EXCEPTION"], "hint": "Nivel de RAISE que aborta la transacción."},
    {"index": 2, "placeholder": "registro", "acceptedAnswers": ["NEW"], "hint": "Contiene la cantidad de la nueva venta."}
  ],
  "setupSql": "CREATE TABLE productos (id SERIAL PRIMARY KEY, stock INT); CREATE TABLE ventas (id SERIAL PRIMARY KEY, producto_id INT, cantidad INT);",
  "runAfterComplete": false
}
$json$),
(9, 4, 'CODE', 'Implementa un control de cupo en matrículas', $json$
{
  "instruction": "Sobre cursos(id, cupos) y matriculas(id, curso_id), crea un trigger BEFORE INSERT en matriculas que verifique cupos > 0, descuente 1 cupo o lance RAISE EXCEPTION si ya no hay cupos.",
  "goalSummary": "Valida la disponibilidad de cupo antes de registrar la matrícula.",
  "setupSql": "CREATE TABLE cursos (id SERIAL PRIMARY KEY, nombre VARCHAR(60), cupos INT); CREATE TABLE matriculas (id SERIAL PRIMARY KEY, curso_id INT REFERENCES cursos(id), estudiante VARCHAR(60)); INSERT INTO cursos(nombre, cupos) VALUES ('PostgreSQL Avanzado', 2);",
  "starterCode": "CREATE OR REPLACE FUNCTION fn_control_cupo()\nRETURNS TRIGGER\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_cupos INT;\nBEGIN\n    -- Verifica cupos > 0, resta 1 y retorna NEW\nEND;\n$$;\n\nCREATE TRIGGER trg_control_cupo\nBEFORE INSERT ON matriculas\nFOR EACH ROW\nEXECUTE FUNCTION fn_control_cupo();\n\nINSERT INTO matriculas(curso_id, estudiante) VALUES (1, 'Ana');\nSELECT nombre, cupos FROM cursos;",
  "hints": [
    "SELECT cupos INTO v_cupos FROM cursos WHERE id = NEW.curso_id;",
    "IF v_cupos <= 0 THEN RAISE EXCEPTION 'Sin cupos'; END IF;",
    "UPDATE cursos SET cupos = cupos - 1 WHERE id = NEW.curso_id; RETURN NEW;"
  ],
  "sampleExpectedNotice": "PostgreSQL Avanzado | cupos: 1"
}
$json$),
(9, 5, 'CHALLENGE', 'Reto Final MVP: Trigger de control de stock en ventas', $json$
{
  "intro": "Supera el reto integrador del módulo de triggers controlando ventas válidas, cantidades inválidas y stock insuficiente.",
  "rubric": [
    "Crear función trigger y trigger BEFORE INSERT ON detalle_ventas FOR EACH ROW.",
    "Validar que NEW.cantidad > 0; de lo contrario lanzar RAISE EXCEPTION.",
    "Verificar que el producto tenga stock suficiente; si no, lanzar RAISE EXCEPTION sin insertar la venta.",
    "Descontar NEW.cantidad del stock en productos."
  ]
}
$json$);

INSERT INTO challenges (id, lesson_id, challenge_type, title, prompt, starter_code, setup_sql, solution_reference, max_score) VALUES
(9, 9, 'TRIGGER', 'Reto 3.3: Control de stock automático en detalle_ventas',
 'Dadas las tablas productos(id, nombre, stock) y detalle_ventas(id, producto_id, cantidad), crea una función trigger y un trigger BEFORE INSERT FOR EACH ROW sobre detalle_ventas que: 1) lance RAISE EXCEPTION si NEW.cantidad <= 0, 2) consulte el stock del producto y lance RAISE EXCEPTION si el stock es menor que NEW.cantidad, y 3) descuente NEW.cantidad de productos.stock cuando la venta sea válida.',
 $sql$CREATE OR REPLACE FUNCTION fn_control_stock_venta()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_stock INT;
BEGIN
    -- 1. Valida NEW.cantidad > 0
    -- 2. Consulta stock actual y valida stock >= NEW.cantidad
    -- 3. Descuenta stock y retorna NEW
END;
$$;

CREATE TRIGGER trg_control_stock_venta
BEFORE INSERT ON detalle_ventas
FOR EACH ROW
EXECUTE FUNCTION fn_control_stock_venta();$sql$,
 $sql$CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    stock INT NOT NULL
);
CREATE TABLE detalle_ventas (
    id SERIAL PRIMARY KEY,
    producto_id INT NOT NULL REFERENCES productos(id),
    cantidad INT NOT NULL
);
INSERT INTO productos(nombre, stock) VALUES
('Disco NVMe 1TB', 10),
('Fuente 650W', 2);$sql$,
 $sql$CREATE OR REPLACE FUNCTION fn_control_stock_venta()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_stock INT;
BEGIN
    IF NEW.cantidad IS NULL OR NEW.cantidad <= 0 THEN
        RAISE EXCEPTION 'La cantidad debe ser mayor a cero';
    END IF;

    SELECT stock INTO v_stock
    FROM productos
    WHERE id = NEW.producto_id;

    IF v_stock IS NULL OR v_stock < NEW.cantidad THEN
        RAISE EXCEPTION 'Stock insuficiente para el producto %', NEW.producto_id;
    END IF;

    UPDATE productos
    SET stock = stock - NEW.cantidad
    WHERE id = NEW.producto_id;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_control_stock_venta
BEFORE INSERT ON detalle_ventas
FOR EACH ROW
EXECUTE FUNCTION fn_control_stock_venta();$sql$, 100);

INSERT INTO test_cases (challenge_id, order_index, description, check_type, verification_sql, expected_value, weight, is_hidden) VALUES
(9, 1, 'Venta válida descuenta stock correctamente (10 - 3 = 7)', 'SQL_EQUALS',
 'INSERT INTO detalle_ventas(producto_id, cantidad) VALUES (1, 3); SELECT stock FROM productos WHERE id = 1;',
 '7', 35, FALSE),
(9, 2, 'Venta con cantidad superior al stock lanza RAISE EXCEPTION (P0001)', 'SQL_THROWS_STATE',
 'INSERT INTO detalle_ventas(producto_id, cantidad) VALUES (2, 5);',
 'P0001', 30, FALSE),
(9, 3, 'El stock del producto 2 permanece intacto (2) tras la venta rechazada', 'SQL_EQUALS',
 'SELECT stock FROM productos WHERE id = 2;',
 '2', 15, FALSE),
(9, 4, 'Caso límite oculto: cantidad <= 0 lanza RAISE EXCEPTION (P0001)', 'SQL_THROWS_STATE',
 'INSERT INTO detalle_ventas(producto_id, cantidad) VALUES (1, 0);',
 'P0001', 20, TRUE);

SELECT setval('challenges_id_seq', 9);
