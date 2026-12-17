import React, { useState, useRef, useEffect } from 'react';
import { authApi } from '../../services/api';
import { ChevronLeft, ArrowRight } from '../common/Icons';

const STEP = { PHONE: 'phone', OTP: 'otp', PROFILE: 'profile' };

export default function PhoneFlow({ onBack, onSuccess }) {
  const [step,    setStep]    = useState(STEP.PHONE);
  const [phone,   setPhone]   = useState('');
  const [otp,     setOtp]     = useState(['', '', '', '', '', '']);
  const [name,    setName]    = useState('');
  const [timer,   setTimer]   = useState(30);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [resent,  setResent]  = useState(false);
  const [demo,    setDemo]    = useState(false); // true when Twilio not configured

  const otpRefs = useRef([...Array(6)].map(() => React.createRef()));

  /* OTP countdown */
  useEffect(() => {
    if (step !== STEP.OTP) return;
    setTimer(30);
    const t = setInterval(() =>
      setTimer(s => { if (s <= 1) { clearInterval(t); return 0; } return s - 1; }), 1000);
    return () => clearInterval(t);
  }, [step, resent]);

  /* STEP 1 — Send OTP via backend (Twilio or demo) */
  const sendOtp = async () => {
    if (phone.length !== 10) { setError('Enter a valid 10-digit mobile number'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await authApi.sendOtp({ phone });
      setDemo(!!res.demo);
      setStep(STEP.OTP);
    } catch (e) {
      setError(e.message || 'Failed to send OTP.');
    }
    setLoading(false);
  };

  /* OTP box helpers */
  const handleOtpChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp]; next[i] = val; setOtp(next); setError('');
    if (val && i < 5) otpRefs.current[i + 1].current?.focus();
  };
  const handleOtpKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1].current?.focus();
    if (e.key === 'ArrowLeft'  && i > 0) otpRefs.current[i - 1].current?.focus();
    if (e.key === 'ArrowRight' && i < 5) otpRefs.current[i + 1].current?.focus();
  };
  const handleOtpPaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text.length) return;
    setOtp([...text.split(''), ...Array(6).fill('')].slice(0, 6));
    otpRefs.current[Math.min(text.length, 5)].current?.focus();
  };

  /* STEP 2 — Verify OTP */
  const verifyOtp = async () => {
    const code = otp.join('');
    if (code.length < 6) { setError('Enter the complete 6-digit OTP'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await authApi.verifyOtp({ phone, code });
      if (res.isNew) {
        setStep(STEP.PROFILE);
      } else {
        onSuccess(res.user, res.token);
      }
    } catch (e) {
      setError(e.message || 'Verification failed. Please try again.');
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0].current?.focus();
    }
    setLoading(false);
  };

  /* Resend OTP */
  const resendOtp = async () => {
    setOtp(['', '', '', '', '', '']); setError('');
    setLoading(true);
    try {
      const res = await authApi.sendOtp({ phone });
      setDemo(!!res.demo);
      setResent(r => !r);
      otpRefs.current[0].current?.focus();
    } catch (e) {
      setError('Failed to resend OTP. Please try again.');
    }
    setLoading(false);
  };

  /* STEP 3 — Complete registration for new users */
  const completeRegistration = async () => {
    if (!name.trim()) { setError('Please enter your name'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await authApi.registerPhone({ phone, name: name.trim() });
      onSuccess(res.user, res.token);
    } catch (e) {
      setError(e.message || 'Registration failed. Please try again.');
    }
    setLoading(false);
  };

  const goBack = () => {
    if (step === STEP.PHONE)   return onBack();
    if (step === STEP.OTP)     { setOtp(['','','','','','']); return setStep(STEP.PHONE); }
    if (step === STEP.PROFILE) return setStep(STEP.OTP);
  };

  const otpComplete = otp.join('').length === 6;

  return (
    <div className="flex flex-col min-h-modal">

      {/* ── Header ── */}
      <div className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-gray-100">
        <button onClick={goBack} className="w-8 h-8 rounded-full hover:bg-surface-hover flex items-center justify-center text-ink-muted transition"><ChevronLeft className="w-4 h-4" /></button>
        <div>
          <h3 className="font-bold text-gray-900 leading-tight">
            {step === STEP.PHONE   && 'Enter mobile number'}
            {step === STEP.OTP     && 'Verify your number'}
            {step === STEP.PROFILE && 'Complete your profile'}
          </h3>
          {step === STEP.OTP && <p className="text-xs text-ink-subtle mt-0.5">OTP sent to +91 {phone}</p>}
        </div>
      </div>

      <div className="flex-1 px-6 pt-6">

        {/* ════ PHONE STEP ════ */}
        {step === STEP.PHONE && (
          <>
            <p className="text-ink-muted text-sm text-center mb-6">
              We'll send a one-time password to verify your number
            </p>
            <div>
              <label className="form-label">Mobile Number</label>
              <div className="flex border border-line rounded-xl overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition">
                <div className="flex items-center gap-1.5 px-3 bg-surface-page border-r border-line flex-shrink-0">
                  <span className="text-base">🇮🇳</span>
                  <span className="text-sm text-gray-600 font-semibold">+91</span>
                </div>
                <input
                  type="tel" maxLength={10} inputMode="numeric"
                  placeholder="10-digit mobile number"
                  className="flex-1 px-4 py-3.5 text-sm outline-none bg-white"
                  value={phone}
                  onChange={e => { setPhone(e.target.value.replace(/\D/g, '')); setError(''); }}
                  onKeyDown={e => e.key === 'Enter' && sendOtp()}
                  autoFocus
                />
                {phone.length === 10 && (
                  <div className="flex items-center pr-3">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                  </div>
                )}
              </div>
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
            </div>
          </>
        )}

        {/* ════ OTP STEP ════ */}
        {step === STEP.OTP && (
          <>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 bg-primary/5 rounded-xl px-4 py-2.5 flex-1">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                </svg>
                <span className="text-sm font-semibold text-primary">+91 {phone}</span>
              </div>
              <button
                onClick={() => { setStep(STEP.PHONE); setOtp(['','','','','','']); setError(''); }}
                className="ml-3 text-xs text-ink-muted hover:text-primary font-medium underline underline-offset-1 flex-shrink-0"
              >Change</button>
            </div>

            {/* 6-box OTP input */}
            <div className="flex justify-center gap-2 mb-5" onPaste={handleOtpPaste}>
              {otp.map((val, i) => (
                <input
                  key={i} ref={otpRefs.current[i]}
                  type="text" inputMode="numeric" maxLength={1} value={val}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(i, e)}
                  className={`w-11 h-12 text-center text-xl font-bold border-2 rounded-xl outline-none transition-all
                    ${val ? 'border-primary bg-primary/5 text-primary scale-105' : 'border-line text-gray-900'}
                    focus:border-primary focus:ring-2 focus:ring-primary/10`}
                  autoFocus={i === 0}
                />
              ))}
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5 mb-3">
                <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <p className="text-red-600 text-xs">{error}</p>
              </div>
            )}

            <div className="text-center">
              {timer > 0 ? (
                <p className="text-xs text-ink-subtle">
                  Resend OTP in <span className="font-bold text-primary tabular-nums">{timer}s</span>
                </p>
              ) : (
                <button onClick={resendOtp} disabled={loading}
                  className="text-xs text-primary font-semibold hover:underline disabled:opacity-50">
                  {loading ? 'Sending…' : 'Resend OTP'}
                </button>
              )}
            </div>

            {/* Demo mode hint */}
            {demo && (
              <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
                <p className="text-xs text-amber-700 font-semibold">Demo mode — Twilio not configured</p>
                <p className="text-xs text-amber-600 mt-0.5">
                  Use OTP: <strong className="tracking-[.2em]">1 2 3 4 5 6</strong>
                </p>
              </div>
            )}
          </>
        )}

        {/* ════ PROFILE STEP ════ */}
        {step === STEP.PROFILE && (
          <>
            <div className="flex justify-center mb-5">
              <div className="w-20 h-20 rounded-2xl bg-accent-yellow/20 flex items-center justify-center">
                <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 mb-4">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <p className="text-sm font-semibold text-green-700">+91 {phone} verified!</p>
            </div>
            <p className="text-ink-muted text-sm text-center mb-5">Just one last step to finish your account.</p>
            <div>
              <label className="form-label">Your Full Name <span className="text-red-400">*</span></label>
              <input
                type="text" className="form-input"
                placeholder="Enter your full name" value={name}
                onChange={e => { setName(e.target.value); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && completeRegistration()}
                autoFocus
              />
            </div>
            {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
          </>
        )}
      </div>

      {/* ── CTA ── */}
      <div className="px-6 pb-6 pt-4">
        <button
          onClick={step === STEP.PHONE ? sendOtp : step === STEP.OTP ? verifyOtp : completeRegistration}
          disabled={loading || (step === STEP.PHONE && phone.length !== 10) || (step === STEP.OTP && !otpComplete)}
          className="w-full bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-primary-light transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading
            ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <>
                {step === STEP.PHONE   && <><span>Send OTP</span><ArrowRight className="w-4 h-4" /></>}
                {step === STEP.OTP     && <><span>Verify & Continue</span><ArrowRight className="w-4 h-4" /></>}
                {step === STEP.PROFILE && <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
              </>
          }
        </button>
      </div>
    </div>
  );
}
