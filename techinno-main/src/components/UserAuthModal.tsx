/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Mail, Phone, Lock, User, KeyRound, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { User as UserType } from '../types';

interface UserAuthModalProps {
  onClose: () => void;
  onSuccess: (user: UserType) => void;
  initialTab?: 'login' | 'register';
}

export default function UserAuthModal({ onClose, onSuccess, initialTab = 'login' }: UserAuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  
  // Login Form
  const [loginEmailOrPhone, setLoginEmailOrPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register Form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmailOrPhone.trim() || !loginPassword.trim()) {
      setErrorMsg('Email/Phone and Password are required');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrPhone: loginEmailOrPhone,
          password: loginPassword
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to authenticate');
      }

      setSuccessMsg('Logged in successfully!');
      setTimeout(() => {
        onSuccess(data.user);
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Incorrect credentials');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword.trim()) {
      setErrorMsg('All fields are required to secure your account');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          phone: regPhone,
          password: regPassword
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to register account');
      }

      setSuccessMsg('Account secured! Access granted.');
      setTimeout(() => {
        onSuccess(data.user);
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-slate-900 border border-slate-800 p-6 md:p-8 space-y-6 relative rounded-none shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-2">
          <h2 className="text-xl font-display font-bold text-white uppercase tracking-wider">
            {tab === 'login' ? 'Access Client Account' : 'Secure Client Profile'}
          </h2>
          <p className="text-xs text-slate-400">
            {tab === 'login' 
              ? 'Sign in to review subscription catalogs and manage active nodes' 
              : 'Create your developer profile to initiate automated M-Pesa channels'}
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex border border-slate-800 p-1 bg-slate-950 rounded-none">
          <button
            onClick={() => { setTab('login'); setErrorMsg(''); }}
            className={`flex-1 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${tab === 'login' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('register'); setErrorMsg(''); }}
            className={`flex-1 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${tab === 'register' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Create Profile
          </button>
        </div>

        {/* Error/Success Feedbacks */}
        {errorMsg && (
          <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-400 text-xs font-mono flex items-center gap-2 rounded-none">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 bg-emerald-950/40 border border-emerald-900 text-emerald-400 text-xs font-mono flex items-center gap-2 rounded-none">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Forms */}
        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest">Email Address / Phone Number</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-600" />
                <input
                  type="text"
                  value={loginEmailOrPhone}
                  onChange={(e) => setLoginEmailOrPhone(e.target.value)}
                  placeholder="e.g. contact@technovate.io or 07XXXXXXXX"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest">Access Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-600" />
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-700 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Sign In To Profile</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest">Full Customer Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-slate-600" />
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. David Kiprop"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-600" />
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="david@example.com"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest">Safaricom Mobile Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-600" />
                  <input
                    type="text"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="e.g. 0712345678"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-700 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest">Create Access Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-600" />
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Min 6 characters recommended"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-700 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering Node...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Secure Account</span>
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
