import React, { useState } from 'react';
import { Sparkles, Terminal } from 'lucide-react';
import { api } from '../services/api';
import type { ExecuteResponse } from '../types/api';
import { SqlEditorPanel } from '../components/editor/SqlEditorPanel';

const TEMPLATES = [
  {
    name: 'Bloque anónimo',
    code: `DO $$
DECLARE
    v_a INTEGER := 15;
    v_b INTEGER := 25;
    v_suma INTEGER;
BEGIN
    v_suma := v_a + v_b;
    RAISE NOTICE 'Resultado: %', v_suma;
END $$;`,
  },
  {
    name: 'Función calcular IVA',
    code: `CREATE OR REPLACE FUNCTION calcular_iva(p_subtotal NUMERIC)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_subtotal IS NULL OR p_subtotal <= 0 THEN
        RETURN 0;
    END IF;
    RETURN ROUND(p_subtotal * 0.15, 2);
END;
$$;

SELECT calcular_iva(100) AS iva_100, calcular_iva(49.90) AS iva_49_90;`,
  },
  {
    name: 'Trigger de auditoría',
    code: `CREATE TABLE productos (id SERIAL PRIMARY KEY, nombre TEXT, precio NUMERIC(10,2));
CREATE TABLE log_precios (id SERIAL PRIMARY KEY, op TEXT, anterior NUMERIC, nuevo NUMERIC);

CREATE OR REPLACE FUNCTION fn_audit() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO log_precios(op, anterior, nuevo)
    VALUES (TG_OP, OLD.precio, NEW.precio);
    RETURN NULL;
END;
$$;

CREATE TRIGGER trg_audit AFTER UPDATE ON productos FOR EACH ROW EXECUTE FUNCTION fn_audit();

INSERT INTO productos(nombre, precio) VALUES ('Laptop', 850.00);
UPDATE productos SET precio = 920.00 WHERE nombre = 'Laptop';
SELECT * FROM log_precios;`,
  },
];

export const PlaygroundPage: React.FC = () => {
  const [code, setCode] = useState(TEMPLATES[0].code);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ExecuteResponse | null>(null);

  const handleRun = async () => {
    setRunning(true);
    try {
      const res = await api.executeSql(code);
      setResult(res);
    } catch (err) {
      setResult({
        success: false,
        executionMs: 0,
        notices: [],
        resultTables: [],
        error: {
          sqlState: 'CLIENT',
          message: err instanceof Error ? err.message : 'Error de conexión con el sandbox',
          detail: null,
          hint: null,
          position: null,
          line: null,
          column: null,
        },
        adaptiveTip: null,
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800">
            <Terminal className="h-3.5 w-3.5" />
            Entorno efímero aislado · PostgreSQL 16
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Laboratorio libre PL/pgSQL
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Experimenta creando tablas, bloques <code className="rounded bg-slate-200 px-1">DO $$</code>, funciones y triggers. Cada ejecución corre en un esquema temporal limpio con límite de 3 segundos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-sky-600" /> Plantillas:
          </span>
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.name}
              type="button"
              onClick={() => {
                setCode(tpl.code);
                setResult(null);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-sky-400 hover:bg-sky-50"
            >
              {tpl.name}
            </button>
          ))}
        </div>
      </div>

      <SqlEditorPanel
        code={code}
        onChange={setCode}
        onRun={handleRun}
        onReset={() => {
          setCode(TEMPLATES[0].code);
          setResult(null);
        }}
        running={running}
        height="400px"
        notices={result?.notices ?? []}
        resultTables={result?.resultTables ?? []}
        error={result?.error ?? null}
        executionMs={result?.executionMs ?? null}
        success={result ? result.success : null}
        adaptiveTip={result?.adaptiveTip ?? null}
      />
    </div>
  );
};
