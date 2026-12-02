import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Code2, Database, GraduationCap, ShieldCheck, Terminal, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(fullName, email, password);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo autenticar.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPassword: string, target: string) => {
    setError(null);
    setLoading(true);
    try {
      await login(demoEmail, demoPassword);
      navigate(target);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión demo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-2">
        {/* Hero educativo */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
            <Database className="h-3.5 w-3.5" />
            100% Especializado en PostgreSQL &amp; PL/pgSQL
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            PL/pgSQL <span className="text-sky-400">Academy</span>
          </h1>
          <p className="text-lg leading-relaxed text-slate-300">
            Aprende. Practica. Ejecuta. Domina PostgreSQL en un laboratorio interactivo real con
            5 etapas obligatorias, evaluación automática y refuerzo adaptativo basado en{' '}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">SQLSTATE</code>.
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            {[
              { icon: Terminal, title: 'Bloques anónimos', desc: 'DECLARE, BEGIN, SELECT INTO y FOR' },
              { icon: Code2, title: 'Funciones reales', desc: 'RETURN, consultas SQL y RETURNS TABLE' },
              { icon: Zap, title: 'Triggers & Auditoría', desc: 'BEFORE/AFTER, NEW, OLD y TG_OP' },
              { icon: ShieldCheck, title: 'Sandbox seguro', desc: 'PostgreSQL 16 aislado con pruebas automáticas' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
              >
                <item.icon className="h-5 w-5 text-sky-400" />
                <h3 className="mt-2 text-sm font-bold">{item.title}</h3>
                <p className="mt-0.5 text-xs text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tarjeta de autenticación */}
        <div className="rounded-2xl border border-slate-800 bg-white p-8 text-slate-900 shadow-2xl">
          <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Crear cuenta estudiante
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nombre completo
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej. María Fernanda López"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Correo institucional
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@yavirac.edu.ec"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Contraseña
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-sky-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-500 disabled:opacity-50"
            >
              {loading
                ? 'Procesando...'
                : mode === 'login'
                  ? 'Entrar a la plataforma'
                  : 'Registrarme y comenzar'}
            </button>
          </form>

          {/* Accesos rápidos de prueba */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
              Accesos de prueba rápida
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => quickLogin('estudiante@yavirac.edu.ec', 'Estudiante2026!', '/')}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-400 hover:bg-sky-50"
              >
                <CheckCircle2 className="h-4 w-4 text-sky-600" />
                Demo Estudiante
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickLogin('docente@yavirac.edu.ec', 'Docente2026!', '/docente')}
                className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100"
              >
                <GraduationCap className="h-4 w-4 text-indigo-600" />
                Demo Docente
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
