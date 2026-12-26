import React, { useState } from 'react';
import { LogIn, UserPlus, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ensureUserProfile } from '../services/supabaseMedia';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  React.useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setNotice('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const translateAuthError = (message: string): string => {
    const lower = message.toLowerCase();
    if (lower.includes('invalid login credentials')) {
      return 'Correo o contraseña incorrectos.';
    }
    if (lower.includes('user already registered')) {
      return 'Este correo ya está registrado. Intenta iniciar sesión.';
    }
    if (lower.includes('password should be at least')) {
      return 'La contraseña debe tener al menos 6 caracteres.';
    }
    if (lower.includes('email not confirmed')) {
      return 'Debes confirmar tu correo electrónico antes de iniciar sesión.';
    }
    return message;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!email.trim() || !password) {
      setError('Completa tu correo electrónico y contraseña.');
      return;
    }

    if (mode === 'register' && password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        if (data.user) {
          await ensureUserProfile(data.user);
        }
        onSuccess('¡Sesión iniciada correctamente!');
        onClose();
      } else {
        const cleanName = displayName.trim() || email.trim().split('@')[0];
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: cleanName },
          },
        });
        if (signUpErr) throw signUpErr;

        if (data.user && data.session) {
          await ensureUserProfile(data.user, cleanName);
          onSuccess('¡Cuenta creada y sesión iniciada!');
          onClose();
        } else {
          setNotice(
            'Cuenta creada. Revisa tu correo electrónico para confirmar la cuenta y luego inicia sesión.'
          );
          setMode('login');
          setPassword('');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo completar la autenticación.';
      setError(translateAuthError(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-[420px] bg-white border border-[#ccc] shadow-[0_6px_24px_rgba(0,0,0,0.3)] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#e0a800] bg-[#ffcc00]">
          <div className="flex items-center gap-2 text-[14px] font-bold text-[#1a1a1a]">
            {mode === 'login' ? (
              <LogIn className="w-4 h-4" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            {mode === 'login' ? 'Iniciar sesión en R&G Media' : 'Crear cuenta en R&G Media'}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de acceso"
            className="p-1 text-[#1a1a1a]/80 hover:text-[#1a1a1a]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Classic Tabs */}
        <div className="flex border-b border-[#e2e2e2] bg-[#fafafa]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 py-2.5 text-[12px] font-bold border-b-2 transition-colors ${
              mode === 'login'
                ? 'border-[#ffcc00] bg-white text-[#1a1a1a]'
                : 'border-transparent text-[#666] hover:text-[#222]'
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 py-2.5 text-[12px] font-bold border-b-2 transition-colors ${
              mode === 'register'
                ? 'border-[#ffcc00] bg-white text-[#1a1a1a]'
                : 'border-transparent text-[#666] hover:text-[#222]'
            }`}
          >
            Registrarse
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-[13px]">
          {notice && (
            <div className="p-2.5 text-[12px] bg-[#fff9db] border border-[#e0a800] text-[#4a3600] rounded-[2px]">
              {notice}
            </div>
          )}

          {error && (
            <div className="p-2.5 text-[12px] bg-[#fef2f2] border border-[#fca5a5] text-[#991b1b] rounded-[2px]">
              {error}
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="block font-bold text-[#333] mb-1">Nombre de usuario / canal</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ej. Carlos Videos"
                maxLength={60}
                className="w-full px-2.5 py-1.5 border border-[#ccc] text-[#222] rounded-[2px] focus:outline-none focus:border-[#167ac6]"
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-[#333] mb-1">Correo electrónico</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full px-2.5 py-1.5 border border-[#ccc] text-[#222] rounded-[2px] focus:outline-none focus:border-[#167ac6]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#333] mb-1">Contraseña</label>
            <input
              type="password"
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full px-2.5 py-1.5 border border-[#ccc] text-[#222] rounded-[2px] focus:outline-none focus:border-[#167ac6]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#eee]">
            <button
              type="button"
              onClick={onClose}
              className="rg-classic-btn px-3 py-1.5 text-[12px] rounded-[2px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 bg-[#ffcc00] hover:bg-[#f0b400] disabled:opacity-60 border border-[#e0a800] text-[#1a1a1a] text-[12px] font-bold rounded-[2px]"
            >
              {loading
                ? 'Procesando...'
                : mode === 'login'
                ? 'Entrar'
                : 'Crear cuenta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
