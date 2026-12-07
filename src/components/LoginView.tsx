import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, Shield, User as UserIcon } from 'lucide-react';
import { Profile, User } from '../types';
import { Avatar } from './Avatar';

export const DEFAULT_DEMO_PASSWORD = 'klara2026';

interface LoginViewProps {
  users: User[];
  profiles: Profile[];
  onLogin: (
    email: string,
    password: string,
    rememberMe: boolean
  ) => { ok: true } | { ok: false; error: string };
}

export const LoginView: React.FC<LoginViewProps> = ({ users, profiles, onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const demoAccounts = users
    .filter((u) => u.active && (u.id === 'u-sophie' || u.id === 'u-lucas'))
    .slice(0, 2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Veuillez renseigner votre adresse e-mail et votre mot de passe.');
      return;
    }

    const result = onLogin(email.trim(), password, rememberMe);
    if (!result.ok) {
      setError(result.error);
    }
  };

  const handleFillDemoAccount = (demoUser: User) => {
    setEmail(demoUser.email);
    setPassword(demoUser.password || DEFAULT_DEMO_PASSWORD);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD] text-[#14151F] flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      {/* Subtle ambient background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 -left-32 w-[460px] h-[460px] rounded-full opacity-[0.12] blur-3xl"
        style={{ background: 'radial-gradient(circle, #6D6AF4 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-44 -right-32 w-[480px] h-[480px] rounded-full opacity-[0.12] blur-3xl"
        style={{ background: 'radial-gradient(circle, #2EC4B6 0%, transparent 70%)' }}
      />

      <div className="w-full max-w-[430px] relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-xl klara-primary-gradient flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(109,106,244,0.55)]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 2C13.2 7.8 16.2 10.8 22 12C16.2 13.2 13.2 16.2 12 22C10.8 16.2 7.8 13.2 2 12C7.8 10.8 10.8 7.8 12 2Z"
                  fill="white"
                />
              </svg>
            </div>
            <span className="text-[26px] font-extrabold tracking-[-0.03em] text-[#14151F]">
              klara
            </span>
          </div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">
            Connexion à votre espace
          </h1>
          <p className="text-[13.5px] text-[#6B7280] mt-1">
            Accédez à vos projets, tâches et équipes en toute sécurité.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl border border-[#E9ECF4] shadow-[0_18px_45px_-18px_rgba(20,21,31,0.12)] p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12.5px] font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-[12.5px] font-semibold text-[#3F4354] mb-1.5"
              >
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="prenom.nom@klara.fr"
                  className="w-full pl-10 pr-3.5 py-2.5 text-[13.5px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl text-[#14151F] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#6D6AF4] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[12.5px] font-semibold text-[#3F4354] mb-1.5"
              >
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-[13.5px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl text-[#14151F] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#6D6AF4] focus:bg-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8A8FA3] hover:text-[#3F4354] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 text-[12.5px] text-[#54586A] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#D5D9E8] text-[#6D6AF4] accent-[#6D6AF4] cursor-pointer"
                />
                <span>Se souvenir de moi</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full klara-primary-gradient hover:opacity-95 text-white py-2.5 px-4 rounded-xl text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(109,106,244,0.55)] transition-all cursor-pointer mt-1"
            >
              <span>Se connecter</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Accounts Quick-Fill */}
          {demoAccounts.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#F0F1F7]">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11.5px] font-semibold text-[#6B7280]">
                  Comptes de démonstration
                </span>
                <span className="text-[11px] font-mono text-[#8A8FA3] bg-[#F5F6FB] px-2 py-0.5 rounded-md">
                  mdp : {DEFAULT_DEMO_PASSWORD}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {demoAccounts.map((acc) => {
                  const prof = profiles.find((p) => p.id === acc.profileId);
                  const isAdmin = acc.profileId === 'prof-admin';
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleFillDemoAccount(acc)}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[#ECEEF6] bg-[#FAFBFD] hover:bg-[#F3F3FE] hover:border-[#D4D3FB] transition-colors text-left cursor-pointer"
                    >
                      <Avatar user={acc} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-semibold text-[#14151F] truncate">
                          {acc.firstName} {acc.lastName}
                        </p>
                        <p className="text-[10.5px] text-[#6D6AF4] font-medium flex items-center gap-1 truncate">
                          {isAdmin ? (
                            <Shield className="w-3 h-3 shrink-0" />
                          ) : (
                            <UserIcon className="w-3 h-3 shrink-0" />
                          )}
                          <span className="truncate">{prof?.name}</span>
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-[11.5px] text-[#8A8FA3] mt-5">
          Klara — Tableau de bord Projets & Équipes
        </p>
      </div>
    </div>
  );
};
