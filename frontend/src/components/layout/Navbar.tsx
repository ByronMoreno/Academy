import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Database, GraduationCap, LogOut, Terminal } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = (path: string) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      location.pathname === path
        ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-900/40">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white">
              PL/pgSQL Academy
            </span>
            <span className="block text-[11px] font-medium text-sky-400">
              Laboratorio Interactivo PostgreSQL
            </span>
          </div>
        </Link>

        {user && (
          <nav className="flex items-center gap-2">
            <Link to="/" className={navLinkClass('/')}>
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Ruta</span>
            </Link>
            <Link to="/laboratorio" className={navLinkClass('/laboratorio')}>
              <Terminal className="h-4 w-4" />
              <span className="hidden sm:inline">Laboratorio</span>
            </Link>
            {user.role === 'TEACHER' && (
              <Link to="/docente" className={navLinkClass('/docente')}>
                <GraduationCap className="h-4 w-4" />
                <span className="hidden sm:inline">Panel Docente</span>
              </Link>
            )}

            <div className="ml-2 flex items-center gap-3 border-l border-slate-800 pl-3">
              <div className="hidden text-right md:block">
                <div className="text-xs font-semibold text-white">{user.fullName}</div>
                <div className="text-[11px] text-slate-400">
                  {user.role === 'TEACHER' ? 'Docente' : 'Estudiante'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Cerrar sesión"
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};
