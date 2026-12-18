import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, Phone, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BubbleButton } from './BubbleButton';

export interface AuthUser {
  name: string;
  email: string;
  phone: string;
  provider: 'email' | 'google';
}

interface AuthModalProps {
  open: boolean;
  initialMode: 'login' | 'signup';
  darkMode: boolean;
  reasonBanner?: string;
  onClose: () => void;
  onAuthSuccess: (user: AuthUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode,
  darkMode,
  reasonBanner,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
    }
  }, [open, initialMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (phone.replace(/\D/g, '').length < 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
    }

    const derivedName =
      mode === 'signup'
        ? name.trim()
        : email
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());

    onAuthSuccess({
      name: derivedName,
      email: email.trim(),
      phone: phone.trim() || '+91 98765 43210',
      provider: 'email',
    });
    onClose();
  };

  const handleGoogleContinue = () => {
    onAuthSuccess({
      name: name.trim() || 'PizzaView Foodie',
      email: email.trim() || 'member@pizzaview.in',
      phone: phone.trim() || '+91 98765 43210',
      provider: 'google',
    });
    onClose();
  };

  const inputClass = `w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm outline-none transition ${
    darkMode
      ? 'bg-zinc-900/90 border-white/15 text-zinc-100 placeholder:text-zinc-500 focus:border-red-500'
      : 'bg-white border-black/12 text-[#111111] placeholder:text-neutral-400 focus:border-[#B91C1C]'
  }`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 290, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden ${
              darkMode
                ? 'bg-[#18191E] border-white/15 text-zinc-100'
                : 'bg-[#F5F5F3] border-black/10 text-[#111111]'
            }`}
          >
            <div
              className={`px-6 py-4 border-b flex items-center justify-between ${
                darkMode ? 'border-white/10' : 'border-black/8'
              }`}
            >
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-red-500 font-semibold">
                  PizzaView Studio Kitchen
                </span>
                <h2 className="text-lg font-medium tracking-tight">
                  {mode === 'login' ? 'Sign In to Order' : 'Create PizzaView Account'}
                </h2>
              </div>
              <BubbleButton
                onClick={onClose}
                className={`w-8 h-8 rounded-full border flex items-center justify-center ${
                  darkMode
                    ? 'bg-zinc-800 border-white/15 text-zinc-200 hover:bg-zinc-700'
                    : 'bg-white/80 border-black/10 text-neutral-700 hover:bg-white'
                }`}
                aria-label="Close sign in dialog"
              >
                <X className="w-4 h-4" />
              </BubbleButton>
            </div>

            <div className="p-6">
              {reasonBanner && (
                <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-600/15 border border-red-500/30 text-xs text-red-400">
                  {reasonBanner}
                </div>
              )}

              <div
                className={`grid grid-cols-2 p-1 rounded-xl mb-5 border ${
                  darkMode ? 'bg-zinc-900 border-white/10' : 'bg-white/70 border-black/8'
                }`}
              >
                <BubbleButton
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`py-2 rounded-lg text-xs font-medium transition ${
                    mode === 'login'
                      ? 'bg-[#B91C1C] text-white'
                      : darkMode
                      ? 'text-zinc-400 hover:text-white'
                      : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  Log In
                </BubbleButton>
                <BubbleButton
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className={`py-2 rounded-lg text-xs font-medium transition ${
                    mode === 'signup'
                      ? 'bg-[#B91C1C] text-white'
                      : darkMode
                      ? 'text-zinc-400 hover:text-white'
                      : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  Sign Up
                </BubbleButton>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'signup' && (
                  <>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400 mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Aarav Sharma"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400 mb-1">
                        Mobile Number (+91)
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="98765 43210"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </div>
                </div>

                {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

                <BubbleButton
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-red-900/30"
                >
                  <span>{mode === 'login' ? 'Sign In & Continue' : 'Create Account & Continue'}</span>
                  <ArrowRight className="w-4 h-4" />
                </BubbleButton>
              </form>

              <div className="my-4 flex items-center gap-3">
                <div className={`h-px flex-1 ${darkMode ? 'bg-white/10' : 'bg-black/10'}`} />
                <span className="text-[10px] uppercase tracking-widest text-neutral-400">or</span>
                <div className={`h-px flex-1 ${darkMode ? 'bg-white/10' : 'bg-black/10'}`} />
              </div>

              <BubbleButton
                onClick={handleGoogleContinue}
                className={`w-full py-2.5 rounded-full border text-xs font-medium flex items-center justify-center gap-2 ${
                  darkMode
                    ? 'border-white/15 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-100'
                    : 'border-black/12 bg-white hover:bg-neutral-50 text-[#111111]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Quick Continue as Guest Member</span>
              </BubbleButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
