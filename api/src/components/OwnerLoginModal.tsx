import React, { useState } from 'react';
import { Lock, Eye, EyeOff, ArrowLeft, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface OwnerLoginModalProps {
  cafeName: string;
  backendMode: 'neon' | 'local';
  onLoginSuccess: (email: string) => void;
  onCancel: () => void;
}

export const OwnerLoginModal: React.FC<OwnerLoginModalProps> = ({
  cafeName,
  backendMode,
  onLoginSuccess,
  onCancel,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (backendMode === 'neon') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error || 'Invalid email or password.');
          setLoading(false);
          return;
        }
        onLoginSuccess(data.email || email.trim());
      } else {
        // Local preview fallback (before deploying to Vercel + Neon)
        const okEmail = email.trim().toLowerCase() === 'owner@azzulle.cafe';
        const okPass = password === 'azzulle2026';
        if (!okEmail || !okPass) {
          setError('Local preview credentials: owner@azzulle.cafe / azzulle2026');
          setLoading(false);
          return;
        }
        sessionStorage.setItem('azzulle_local_owner', email.trim().toLowerCase());
        onLoginSuccess(email.trim().toLowerCase());
      }
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md paper-surface gold-frame rounded-3xl p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <BrandMark className="w-12 h-12 mx-auto" />
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#8C6A3D] font-semibold">
            <Lock className="w-3 h-3" /> Restricted Staff Portal
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2A1E12]">
            Owner Login
          </h2>
          <p className="text-xs text-[#6B5439]">
            Sign in to manage <strong>{cafeName}</strong> menu, rates, table & parking QR codes, and orders.
          </p>
        </div>

        <div
          className={`rounded-xl px-3.5 py-2.5 text-[11px] flex items-center justify-between border ${
            backendMode === 'neon'
              ? 'bg-[#167A4B]/10 border-[#167A4B]/30 text-[#167A4B]'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            {backendMode === 'neon' ? 'Connected to Neon Server' : 'Local Preview Mode'}
          </span>
          {backendMode === 'local' && <span className="opacity-80">Ready for Vercel</span>}
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#8C6A3D] font-semibold mb-1.5">
              Owner Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="owner@azzulle.cafe"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-white border border-[#C5A26B]/50 px-4 py-3 text-sm focus:outline-none focus:border-[#5B4327]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#8C6A3D] font-semibold mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Enter owner password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/50 pl-4 pr-11 py-3 text-sm focus:outline-none focus:border-[#5B4327]"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6A3D] hover:text-[#5B4327]"
                aria-label="Toggle password visibility"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-luxury rounded-full py-3.5 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Signing in...' : 'Unlock Owner Dashboard'}
          </button>
        </form>

        {backendMode === 'local' && (
          <div className="rounded-xl bg-[#F4EDE1] border border-[#C5A26B]/35 p-3 text-[11px] text-[#5B4327] text-center space-y-0.5">
            <p className="font-semibold">Local Preview Login (Change on Vercel env):</p>
            <p className="font-mono text-[10px]">
              owner@azzulle.cafe · azzulle2026
            </p>
          </div>
        )}

        <button
          onClick={onCancel}
          className="w-full text-xs font-semibold text-[#8C6A3D] hover:text-[#2A1E12] inline-flex items-center justify-center gap-1.5 pt-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Customer Menu
        </button>
      </div>
    </div>
  );
};
