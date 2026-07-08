/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Phone, User, CheckCircle2, AlertTriangle, 
  RefreshCw, Loader2, CreditCard, ShieldCheck, 
  HelpCircle, Sparkles, Send, ArrowRight
} from 'lucide-react';
import { Service, Subscription, User as UserType } from '../types';

interface MpesaPaymentModalProps {
  service: Service;
  onClose: () => void;
  onSuccess: (sub: Subscription) => void;
  currentUser?: UserType | null;
}

export default function MpesaPaymentModal({ service, onClose, onSuccess, currentUser }: MpesaPaymentModalProps) {
  // Inputs
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [name, setName] = useState(currentUser?.name || '');
  const [phoneError, setPhoneError] = useState('');
  const [nameError, setNameError] = useState('');

  // Account registration states for post-subscription setup
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [isRegisteringAccount, setIsRegisteringAccount] = useState(false);
  const [regError, setRegError] = useState('');

  // Request & Polling State
  const [step, setStep] = useState<'form' | 'pushing' | 'polling' | 'completed' | 'failed'>('form');
  const [checkoutRequestId, setCheckoutRequestId] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [secondsRemaining, setSecondsRemaining] = useState(30);
  const [pollIntervalId, setPollIntervalId] = useState<NodeJS.Timeout | null>(null);
  
  // Auto-Retry state for recoverable failures
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryCountdown, setRetryCountdown] = useState(0);
  
  // Final Subscription data
  const [completedSubscription, setCompletedSubscription] = useState<Subscription | null>(null);
  const [failedSubscription, setFailedSubscription] = useState<Subscription | null>(null);

  // Timeouts references
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const retryTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (pollIntervalId) clearInterval(pollIntervalId);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
  }, [pollIntervalId]);

  // Handle STK Push Initiation
  const handleInitiateSTK = async (currentRetryCount = 0) => {
    // Validate inputs if this is the first attempt
    if (currentRetryCount === 0) {
      let hasError = false;
      if (!name.trim()) {
        setNameError('Name is required');
        hasError = true;
      } else {
        setNameError('');
      }

      const formattedPhone = phone.trim().replace(/[\s\+\-]/g, '');
      if (!formattedPhone) {
        setPhoneError('Phone number is required');
        hasError = true;
      } else if (!/^(07|01|2547|2541|\+2547|\+2541)[0-9]{8}$/.test(formattedPhone)) {
        setPhoneError('Enter a valid Safaricom number (e.g. 07XXXXXXXX)');
        hasError = true;
      } else {
        setPhoneError('');
      }

      if (hasError) return;
    }

    setStep('pushing');
    setIsRetrying(currentRetryCount > 0);
    setStatusMessage(currentRetryCount > 0 ? `Auto-retrying push (Attempt ${currentRetryCount}/${maxRetries})...` : 'Initiating secure Daraja API link...');

    try {
      const response = await fetch('/api/mpesa/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: service.id,
          phone,
          name,
          retryCount: currentRetryCount,
          userId: currentUser?.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || 'Server connection dropped');
      }

      // STK Push request accepted! Begin polling
      setCheckoutRequestId(data.checkoutRequestId);
      setStep('polling');
      setSecondsRemaining(30);
      setRetryCountdown(0);
      setIsRetrying(false);
      setStatusMessage('STK Prompt sent to phone. Awaiting M-Pesa PIN...');

      // Start the 30 seconds countdown timer
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = setInterval(() => {
        setSecondsRemaining(prev => {
          if (prev <= 1) {
            if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
            handleTimeoutFailure();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // Start Polling
      startPolling(data.checkoutRequestId, currentRetryCount);

    } catch (error: any) {
      console.error('STK Push failure:', error);
      handleRecoverableOrTerminalFailure({
        id: `err_${Date.now()}`,
        serviceId: service.id,
        serviceTitle: service.title,
        price: service.price,
        customerName: name,
        customerPhone: phone,
        status: 'Failed',
        checkoutRequestId: '',
        errorCode: 'GATEWAY_ERROR',
        errorMessage: error.message || 'M-Pesa Gateway Connection drop.',
        timestamp: new Date().toISOString(),
        retryCount: currentRetryCount,
        mode: 'sandbox'
      }, currentRetryCount);
    }
  };

  // Status Polling Loop
  const startPolling = (checkoutId: string, currentRetryCount: number) => {
    if (pollIntervalId) clearInterval(pollIntervalId);

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/mpesa/status/${checkoutId}`);
        if (!res.ok) {
          // Keep polling on temporary server glitches
          return;
        }

        const sub = (await res.json()) as Subscription;

        if (sub.status === 'Completed') {
          // Success!
          clearInterval(interval);
          if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
          setCompletedSubscription(sub);
          setStep('completed');
          onSuccess(sub);
        } else if (sub.status === 'Failed') {
          // Transaction failed
          clearInterval(interval);
          if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
          handleRecoverableOrTerminalFailure(sub, currentRetryCount);
        } else {
          // Still pending, update helper simulated state if available
          if ((sub as any).simulatedState) {
            setStatusMessage((sub as any).simulatedState);
          }
        }
      } catch (err) {
        console.warn('Polling status error, retrying loop...', err);
      }
    }, 2000);

    setPollIntervalId(interval);
  };

  // Handle Timeout when user takes too long to enter PIN (> 30 seconds)
  const handleTimeoutFailure = () => {
    if (pollIntervalId) clearInterval(pollIntervalId);
    
    const timeoutSub: Subscription = {
      id: checkoutRequestId || `sub_${Date.now()}`,
      serviceId: service.id,
      serviceTitle: service.title,
      price: service.price,
      customerName: name,
      customerPhone: phone,
      status: 'Failed',
      checkoutRequestId: checkoutRequestId,
      errorCode: '1037',
      errorMessage: 'PIN request timed out. You did not enter your PIN within the 30 second Safaricom threshold.',
      timestamp: new Date().toISOString(),
      retryCount: retryCount,
      mode: 'sandbox'
    };

    handleRecoverableOrTerminalFailure(timeoutSub, retryCount);
  };

  // Failure Routing (Triggers Auto-Retry for recoverable errors like 999 or connection loss)
  const handleRecoverableOrTerminalFailure = (sub: Subscription, currentRetryCount: number) => {
    if (pollIntervalId) clearInterval(pollIntervalId);
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);

    // List of recoverable/transient errors that we want to trigger automated retries for!
    // Code "999" (simulated connection drop) or "GATEWAY_ERROR" are ideal for auto-retry demonstrations!
    const isRecoverable = sub.errorCode === '999' || sub.errorCode === 'GATEWAY_ERROR' || sub.errorCode === '1019';

    if (isRecoverable && currentRetryCount < maxRetries) {
      const nextRetry = currentRetryCount + 1;
      setRetryCount(nextRetry);
      setStep('failed');
      setFailedSubscription(sub);
      setIsRetrying(true);
      
      // Begin a 3-seconds auto-retry countdown delay before automatically pushing STK again
      setRetryCountdown(3);
      if (retryTimerRef.current) clearInterval(retryTimerRef.current);
      
      const retryCDInterval = setInterval(() => {
        setRetryCountdown(prev => {
          if (prev <= 1) {
            clearInterval(retryCDInterval);
            handleInitiateSTK(nextRetry);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      // Terminal failure
      setFailedSubscription(sub);
      setStep('failed');
      setIsRetrying(false);
    }
  };

  // User initiated manual clean retry (resets counters)
  const handleManualResetAndRetry = () => {
    setRetryCount(0);
    setIsRetrying(false);
    setStep('form');
    setFailedSubscription(null);
  };

  // Generate client account after successful payment
  const handleRegisterSubscribedAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail.trim() || !regPassword.trim()) {
      setRegError('Please enter both a valid Email and Password.');
      return;
    }
    setIsRegisteringAccount(true);
    setRegError('');
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          email: regEmail,
          phone: phone,
          password: regPassword
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create account.');
      }
      
      // Auto login the newly registered user
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrPhone: regEmail,
          password: regPassword
        })
      });
      const loginData = await loginRes.json();
      if (loginRes.ok && loginData.user) {
        localStorage.setItem('currentUser', JSON.stringify(loginData.user));
        // Success callback transitions main view
        onSuccess(completedSubscription);
        onClose();
      } else {
        throw new Error('Profile generated successfully, but automatic terminal logon failed. Please log in manually on the homepage.');
      }
    } catch (err: any) {
      setRegError(err.message || 'An error occurred during profile registration.');
    } finally {
      setIsRegisteringAccount(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        id="mpesa-payment-modal"
        className="w-full max-w-md overflow-hidden bg-slate-900 border border-slate-800 rounded-none shadow-2xl text-slate-100 font-sans"
      >
        {/* Header */}
        <div className="relative px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-none bg-indigo-500 animate-pulse" />
            <span className="font-mono text-xs text-indigo-400 font-bold uppercase tracking-wider">Lipa Na M-Pesa Online</span>
          </div>
          <button 
            id="close-modal-btn"
            onClick={onClose} 
            className="text-slate-400 hover:text-white transition-colors p-1 rounded-none hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: FORM ENTRY */}
            {step === 'form' && (
              <motion.div
                key="form-step"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-5"
              >
                {/* Billing Summary */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-none flex items-start gap-3">
                  <div className="p-2 bg-indigo-950/50 border border-indigo-800/50 rounded-none text-indigo-400">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Subscribing to:</h4>
                    <p className="font-sans font-bold text-white text-base uppercase tracking-tight">{service.title}</p>
                    <p className="text-sm font-bold text-indigo-400 mt-1 font-mono">
                      KES {service.price.toLocaleString()} 
                      <span className="text-xs font-normal text-slate-500 ml-1 font-sans">
                        / {service.billing === 'monthly' ? 'month' : 'one-time'}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Your Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <input 
                        id="customer-name-input"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. John Doe"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none transition-colors"
                      />
                    </div>
                    {nameError && (
                      <p className="text-xs text-rose-500 mt-1 flex items-center gap-1 font-mono">
                        <AlertTriangle className="w-3 h-3" /> {nameError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Safaricom Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <input 
                        id="customer-phone-input"
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 0712345678 or 254712345678"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none transition-colors"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                      Make sure your phone is unlocked and active to receive the instantaneous Safaricom SIM-PIN input prompt.
                    </p>
                    {phoneError && (
                      <p className="text-xs text-rose-500 mt-1 flex items-center gap-1 font-mono">
                        <AlertTriangle className="w-3 h-3" /> {phoneError}
                      </p>
                    )}
                  </div>
                </div>

                {/* Submit Action */}
                <button
                  id="pay-now-btn"
                  onClick={() => handleInitiateSTK(0)}
                  className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-none transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/15 text-xs uppercase tracking-widest"
                >
                  Confirm & Initiate Push
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {/* STEP 2: STK PUSH SENT / INITIATING */}
            {step === 'pushing' && (
              <motion.div
                key="pushing-step"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="py-8 flex flex-col items-center text-center space-y-4"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-none border-2 border-indigo-500/20 border-t-indigo-400 animate-spin flex items-center justify-center" />
                  <Loader2 className="w-6 h-6 text-indigo-400 animate-pulse absolute top-5 left-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Sending STK Push...</h3>
                  <p className="text-xs text-slate-400 font-mono max-w-xs">{statusMessage}</p>
                </div>
              </motion.div>
            )}

            {/* STEP 3: POLLING & AWAITING PIN */}
            {step === 'polling' && (
              <motion.div
                key="polling-step"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-4 space-y-6 flex flex-col items-center text-center"
              >
                {/* Visual Phone Simulation Prompt */}
                <div className="w-full max-w-[280px] bg-slate-950 border border-slate-800 rounded-none p-4 shadow-inner relative flex flex-col items-center">
                  <div className="w-12 h-1 bg-slate-800 rounded-none mb-3" />
                  
                  {/* Phone Screen Mock */}
                  <div className="w-full bg-slate-900 border border-slate-800 rounded-none p-4 text-center space-y-3 relative overflow-hidden">
                    <div className="w-8 h-8 rounded-none bg-indigo-950 flex items-center justify-center mx-auto text-indigo-400 border border-indigo-800/40">
                      <Phone className="w-4 h-4 animate-bounce" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-xs text-slate-200">Lipa Na M-PESA</p>
                      <p className="text-[10px] text-slate-400">Pay KES {service.price.toLocaleString()} to {service.title}?</p>
                    </div>
                    {/* Simulated Input field */}
                    <div className="bg-slate-950 py-1 px-3 rounded-none border border-slate-800 flex justify-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-none bg-indigo-500/30 animate-pulse" />
                      <span className="w-2.5 h-2.5 rounded-none bg-indigo-500/30" />
                      <span className="w-2.5 h-2.5 rounded-none bg-indigo-500/30" />
                      <span className="w-2.5 h-2.5 rounded-none bg-indigo-500/30" />
                    </div>
                    <span className="text-[9px] text-indigo-400 font-medium">Please enter M-Pesa PIN on handset</span>
                  </div>
                </div>

                {/* Status description */}
                <div className="space-y-2">
                  <p className="text-xs text-slate-300 font-bold uppercase tracking-wider">{statusMessage}</p>
                  
                  {/* Countdown Timer Bar */}
                  <div className="w-full max-w-[240px] bg-slate-800 h-1.5 rounded-none mx-auto overflow-hidden">
                    <motion.div 
                      initial={{ width: '100%' }}
                      animate={{ width: `${(secondsRemaining / 30) * 100}%` }}
                      transition={{ duration: 1, ease: 'linear' }}
                      className="bg-indigo-400 h-full"
                    />
                  </div>
                  
                  <p className="text-xs text-slate-400">
                    Prompt expires in <span className="font-mono text-indigo-400 font-semibold">{secondsRemaining}s</span>
                  </p>
                </div>

                {/* Subtext info */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950/80 rounded-none border border-slate-800/40 text-[11px] text-slate-500 font-mono">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" /> Secure 256-Bit SSL Safaricom Tunnel
                </div>
              </motion.div>
            )}

            {/* STEP 4: COMPLETED STATE */}
            {step === 'completed' && completedSubscription && (
              <motion.div
                key="completed-step"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-4 text-center space-y-5 text-left"
              >
                <div className="text-center">
                  <div className="inline-flex p-3 bg-indigo-950/40 border border-indigo-800/40 rounded-none text-indigo-400 mb-3">
                    <CheckCircle2 className="w-12 h-12" />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Payment Completed!</h3>
                    <p className="text-xs text-slate-400">
                      Your subscription is now active. Welcome to TechNovate Hub.
                    </p>
                  </div>
                </div>

                {/* Receipt Card */}
                <div className="bg-slate-950 border border-slate-800 rounded-none p-4 text-left text-[10px] font-mono space-y-2 text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Service:</span>
                    <span className="text-slate-200 font-sans">{completedSubscription.serviceTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Receipt No:</span>
                    <span className="text-indigo-400 font-bold">{completedSubscription.id.substring(6, 16).toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount Paid:</span>
                    <span className="text-indigo-400">KES {completedSubscription.price.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Customer:</span>
                    <span className="text-slate-200 font-sans">{completedSubscription.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Phone:</span>
                    <span className="text-slate-200">{completedSubscription.customerPhone}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-900">
                    <span className="text-slate-500">Status:</span>
                    <span className="text-indigo-400 font-bold font-sans">Active</span>
                  </div>
                </div>

                {currentUser ? (
                  <button
                    id="finish-btn"
                    onClick={() => {
                      onSuccess(completedSubscription);
                      onClose();
                    }}
                    className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-none transition-colors text-xs uppercase tracking-widest cursor-pointer text-center"
                  >
                    Access Dashboard
                  </button>
                ) : (
                  <form onSubmit={handleRegisterSubscribedAccount} className="space-y-4 border-t border-slate-800 pt-4 text-left">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Set Up Your Secure Logins</h4>
                      <p className="text-[10px] text-slate-500 leading-relaxed">
                        Create an email login and password to instantly generate your secure client workspace terminal.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-wider mb-1">Assigned Email</label>
                        <input
                          id="subscribed-reg-email"
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="e.g. yourname@example.com"
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2 px-3 text-xs text-white placeholder-slate-700 focus:outline-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-mono text-slate-400 uppercase tracking-wider mb-1">Secure Password</label>
                        <input
                          id="subscribed-reg-password"
                          type="password"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Create access password"
                          className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-none py-2 px-3 text-xs text-white placeholder-slate-700 focus:outline-none font-mono"
                          required
                        />
                      </div>
                    </div>

                    {regError && (
                      <div className="p-2.5 bg-rose-950/40 border border-rose-900/40 text-rose-400 text-[10px] font-mono rounded-none">
                        {regError}
                      </div>
                    )}

                    <button
                      id="create-subscribed-account-btn"
                      type="submit"
                      disabled={isRegisteringAccount}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {isRegisteringAccount ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Generating Profile...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Generate Profile & Launch</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </motion.div>
            )}

            {/* STEP 5: FAILED STATE (WITH RECOVERY RETRY DISPLAY) */}
            {step === 'failed' && failedSubscription && (
              <motion.div
                key="failed-step"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-4 text-center space-y-5"
              >
                {/* Visual Feedback icon */}
                <div className={`inline-flex p-3 ${isRetrying ? 'bg-amber-950/40 border border-amber-800/40 text-amber-400' : 'bg-rose-950/40 border border-rose-800/40 text-rose-400'} rounded-none`}>
                  {isRetrying ? (
                    <RefreshCw className="w-12 h-12 animate-spin" />
                  ) : (
                    <AlertTriangle className="w-12 h-12" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    {isRetrying ? 'Recovering Connection...' : 'Transaction Unsuccessful'}
                  </h3>
                  <p className="text-xs text-rose-400 bg-rose-950/30 border border-rose-900/30 rounded-none py-2 px-3 mx-auto max-w-sm font-mono">
                    {failedSubscription.errorMessage || 'M-Pesa transaction failed to process.'}
                  </p>
                </div>

                {/* Technical Error Details */}
                <div className="bg-slate-950 border border-slate-800 rounded-none p-4 text-left text-[10px] font-mono space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Error Code:</span>
                    <span className="text-rose-400 font-bold">{failedSubscription.errorCode || 'UNKNOWN'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Attempt:</span>
                    <span className="text-slate-300 font-bold">Attempt {failedSubscription.retryCount + 1} of {maxRetries + 1}</span>
                  </div>
                  {isRetrying && (
                    <div className="flex justify-between">
                      <span className="text-amber-400 font-medium">Auto-Recovery:</span>
                      <span className="text-amber-400 animate-pulse font-bold">Retrying in {retryCountdown}s...</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                {!isRetrying ? (
                  <div className="space-y-2 pt-2">
                    <button
                      id="manual-retry-btn"
                      onClick={handleManualResetAndRetry}
                      className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-none transition-colors flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-widest"
                    >
                      <RefreshCw className="w-4 h-4" /> Try with different details
                    </button>
                    <button
                      id="abort-payment-btn"
                      onClick={onClose}
                      className="w-full py-2 px-4 bg-transparent hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-bold transition-colors uppercase tracking-widest cursor-pointer"
                    >
                      Cancel Payment
                    </button>
                  </div>
                ) : (
                  <div className="pt-2">
                    <p className="text-[10px] text-slate-500 italic font-mono leading-relaxed">
                      Please wait. Our system detects a temporary failure and is executing the next automated push retry to ensure seamless connection.
                    </p>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
