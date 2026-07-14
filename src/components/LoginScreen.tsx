/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CompanyProfile } from '../types';
import { KeyRound, User, ShieldCheck, Building, HelpCircle, Eye, EyeOff } from 'lucide-react';

interface LoginScreenProps {
  companies: CompanyProfile[];
  onLogin: (role: 'admin' | 'client', companyId?: string) => void;
}

export default function LoginScreen({ companies, onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHelper, setShowHelper] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUser = username.trim().toLowerCase();
    const trimmedPass = passcode.trim();

    if (!trimmedUser || !trimmedPass) {
      setError('Please fill in both fields.');
      return;
    }

    // Check Admin Credentials
    if (trimmedUser === 'admin' && trimmedPass === 'admin123') {
      onLogin('admin');
      return;
    }

    // Check Client Credentials
    const foundCo = companies.find(
      (co) =>
        co.username?.toLowerCase() === trimmedUser &&
        co.passcode === trimmedPass
    );

    if (foundCo) {
      onLogin('client', foundCo.id);
    } else {
      setError('Invalid username or passcode. Refer to the credential helper below.');
    }
  };

  const fillCredentials = (user: string, pass: string) => {
    setUsername(user);
    setPasscode(pass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 selection:bg-black selection:text-white">
      <div className="max-w-md w-full space-y-6">
        {/* Hub Logo / Brand Typography */}
        <div className="text-center space-y-2">
          <div className="bg-black text-white w-14 h-14 border border-black flex items-center justify-center font-bold font-mono text-2xl tracking-tight leading-none mx-auto mb-4 select-none rounded-2xl shadow-sm">
            RP
          </div>
          <h2 className="text-3xl font-black tracking-tighter uppercase text-black">
            Room Print Portal
          </h2>
          <p className="text-xs text-gray-500 uppercase font-mono tracking-widest font-bold">
            Secure B2B Ordering &amp; Tracking Center
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white border-2 border-black rounded-[28px] p-8 shadow-xl space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 text-xs font-mono rounded-xl flex items-center gap-2">
                <span className="font-bold">Error:</span> {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">
                B2B Username
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. acme"
                  className="w-full bg-gray-50 border border-gray-200 focus:border-black focus:bg-white text-sm pl-11 pr-4 py-3 rounded-xl focus:outline-none transition-all text-black font-semibold"
                  id="login-username-input"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">
                Portal Passcode
              </label>
              <div className="relative flex items-center">
                <KeyRound className="absolute left-3.5 w-4 h-4 text-gray-400" />
                <input
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-gray-50 border border-gray-200 focus:border-black focus:bg-white text-sm pl-11 pr-11 py-3 rounded-xl focus:outline-none transition-all text-black font-semibold font-mono"
                  id="login-passcode-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode(!showPasscode)}
                  className="absolute right-3 text-gray-400 hover:text-black cursor-pointer focus:outline-none"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-black text-white py-3.5 rounded-xl text-xs uppercase font-extrabold tracking-widest border border-black hover:bg-white hover:text-black transition-all cursor-pointer shadow-md mt-6"
              id="login-submit-btn"
            >
              Sign In to Catalog
            </button>
          </form>

          {/* Credential Help Helper */}
          {showHelper && (
            <div className="border-t border-gray-100 pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 font-mono flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-gray-400" />
                  Instant Credential Helper
                </span>
                <button
                  onClick={() => setShowHelper(false)}
                  className="text-[10px] text-gray-400 hover:text-black font-mono underline"
                >
                  Dismiss
                </button>
              </div>
              <p className="text-[10px] text-gray-500 leading-relaxed font-mono">
                Click any profile to pre-fill standard credentials:
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {/* Client Acme */}
                <button
                  onClick={() => fillCredentials('acme', 'acme123')}
                  className="flex items-center justify-between p-2.5 border border-gray-100 bg-gray-50 hover:bg-neutral-100 rounded-xl transition-colors text-left font-mono text-[10px] w-full"
                  type="button"
                >
                  <span className="flex items-center gap-1.5 font-bold text-black">
                    <Building className="w-3.5 h-3.5 text-gray-500" />
                    Acme Corp (Client)
                  </span>
                  <span className="text-gray-400">acme / acme123</span>
                </button>

                {/* Client GreenLife */}
                <button
                  onClick={() => fillCredentials('greenlife', 'greenlife123')}
                  className="flex items-center justify-between p-2.5 border border-gray-100 bg-gray-50 hover:bg-neutral-100 rounded-xl transition-colors text-left font-mono text-[10px] w-full"
                  type="button"
                >
                  <span className="flex items-center gap-1.5 font-bold text-black">
                    <Building className="w-3.5 h-3.5 text-gray-500" />
                    GreenLife Labs (Client)
                  </span>
                  <span className="text-gray-400">greenlife / greenlife123</span>
                </button>

                {/* Portal Administrator */}
                <button
                  onClick={() => fillCredentials('admin', 'admin123')}
                  className="flex items-center justify-between p-2.5 border border-black/10 bg-[#edf2f7] hover:bg-[#e2e8f0] rounded-xl transition-colors text-left font-mono text-[10px] w-full"
                  type="button"
                >
                  <span className="flex items-center gap-1.5 font-extrabold text-black">
                    <ShieldCheck className="w-3.5 h-3.5 text-black" />
                    Portal Admin (Full Access)
                  </span>
                  <span className="font-semibold text-black">admin / admin123</span>
                </button>
              </div>
            </div>
          )}
        </div>
        <p className="text-center text-[10px] font-mono tracking-wider text-gray-400 uppercase select-none">
          Room Print Corp. Secure Connection SSL Active
        </p>
      </div>
    </div>
  );
}
