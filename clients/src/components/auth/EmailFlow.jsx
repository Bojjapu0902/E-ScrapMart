import React, { useState } from 'react';
import { authApi } from '../../services/api';
import { ChevronLeft } from '../common/Icons';

const MODE = {
  LOGIN:          'login',
  LOGIN_OTP:      'login_otp',
  REGISTER:       'register',
  REGISTER_OTP:   'register_otp',
  FORGOT:         'forgot',
  OTP_SENT:       'otp_sent',
};

const isPhone = (val) => /^\d{10}$/.test(val.trim());
const isEmail = (val) => /\S+@\S+\.\S+/.test(val.trim());

const EyeIcon = ({ open }) => open
  ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
  : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>;

const ErrorBanner = ({ msg }) => msg ? (
  <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
    <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
    <p className="text-red-600 text-xs">{msg}</p>
  </div>
) : null;

const OtpSentBanner = ({ email }) => (
  <div className="bg-blue-50 rounded-xl px-4 py-3 flex items-start gap-3">
    <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
    <div>
      <p className="text-xs font-semibold text-blue-800">OTP sent!</p>
      <p className="text-xs text-blue-600 mt-0.5">
        We sent a 6-digit code to <span className="font-bold">{email}</span>.<br/>
        Valid for 10 minutes. Check your spam folder too.
      </p>
    </div>
  </div>
);

const OtpInput = ({ value, onChange, onEnter }) => (
  <input
    type="text"
    inputMode="numeric"
    maxLength={6}
    className="form-input text-center text-2xl font-bold tracking-[0.4em]"
    placeholder="——————"
    value={value}
    onChange={e => onChange(e.target.value.replace(/\D/g, ''))}
    onKeyDown={e => e.key === 'Enter' && onEnter?.()}
    autoFocus
  />
);

export default function EmailFlow({ onBack, onSuccess }) {
  const [mode, setMode] = useState(MODE.LOGIN);

  /* Login */
  const [identifier,  setIdentifier]  = useState('');
  const [password,    setPassword]    = useState('');
  const [showPwd,     setShowPwd]     = useState(false);
  const [loginOtp,    setLoginOtp]    = useState('');

  /* Register */
  const [regName,     setRegName]     = useState('');
  const [regEmail,    setRegEmail]    = useState('');
  const [regPhone,    setRegPhone]    = useState('');
  const [regPwd,      setRegPwd]      = useState('');
  const [regConfirm,  setRegConfirm]  = useState('');
  const [showRegPwd,  setShowRegPwd]  = useState(false);
  const [regOtp,      setRegOtp]      = useState('');

  /* Forgot / reset */
  const [forgotEmail,    setForgotEmail]    = useState('');
  const [otpCode,        setOtpCode]        = useState('');
  const [newPwd,         setNewPwd]         = useState('');
  const [newPwdConfirm,  setNewPwdConfirm]  = useState('');
  const [showNewPwd,     setShowNewPwd]     = useState(false);

  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const clearErrors = () => setError('');
  const identifierType = isPhone(identifier) ? 'phone' : isEmail(identifier) ? 'email' : null;

  const validate = () => {
    if (mode === MODE.LOGIN) {
      if (!identifier.trim()) return 'Enter your email or mobile number';
      if (!isPhone(identifier) && !isEmail(identifier))
        return 'Enter a valid email address or 10-digit mobile number';
      if (!password || password.length < 6) return 'Password must be at least 6 characters';
    }
    if (mode === MODE.LOGIN_OTP) {
      if (!loginOtp || loginOtp.length !== 6) return 'Enter the 6-digit OTP sent to your email';
    }
    if (mode === MODE.FORGOT) {
      if (!isEmail(forgotEmail)) return 'Enter a valid email address';
    }
    if (mode === MODE.OTP_SENT) {
      if (!otpCode || otpCode.length !== 6) return 'Enter the 6-digit OTP sent to your email';
      if (!newPwd || newPwd.length < 6)     return 'New password must be at least 6 characters';
      if (newPwd !== newPwdConfirm)         return 'Passwords do not match';
    }
    if (mode === MODE.REGISTER) {
      if (!regName.trim())        return 'Full name is required';
      if (!regEmail && !regPhone) return 'Email address or phone number is required';
      if (regEmail && !isEmail(regEmail)) return 'Enter a valid email address';
      if (regPhone && !isPhone(regPhone)) return 'Enter a valid 10-digit mobile number';
      if (!regPwd || regPwd.length < 6)   return 'Password must be at least 6 characters';
      if (regPwd !== regConfirm)          return 'Passwords do not match';
    }
    if (mode === MODE.REGISTER_OTP) {
      if (!regOtp || regOtp.length !== 6) return 'Enter the 6-digit OTP sent to your email';
    }
    return '';
  };

  const submit = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    clearErrors();
    setLoading(true);
    try {

      if (mode === MODE.FORGOT) {
        await authApi.sendEmailOtp({ email: forgotEmail });
        setMode(MODE.OTP_SENT);
        return;
      }

      if (mode === MODE.OTP_SENT) {
        const res = await authApi.resetPasswordOtp({ email: forgotEmail, otp: otpCode, password: newPwd });
        onSuccess(res.user, res.token, false, 'reset');
        return;
      }

      if (mode === MODE.LOGIN) {
        if (isPhone(identifier)) {
          /* Phone login: no email OTP, log in directly */
          const res = await authApi.login({ phone: identifier.trim(), password });
          onSuccess(res.user, res.token, false);
        } else {
          /* Email login: validate creds + send OTP */
          await authApi.sendLoginOtp({ email: identifier.trim().toLowerCase(), password });
          setLoginOtp('');
          setMode(MODE.LOGIN_OTP);
        }
        return;
      }

      if (mode === MODE.LOGIN_OTP) {
        const res = await authApi.verifyLoginOtp({ email: identifier.trim().toLowerCase(), otp: loginOtp });
        onSuccess(res.user, res.token, false);
        return;
      }

      if (mode === MODE.REGISTER) {
        if (regEmail) {
          /* Email provided: send OTP first */
          await authApi.sendRegisterOtp({ email: regEmail.trim().toLowerCase() });
          setRegOtp('');
          setMode(MODE.REGISTER_OTP);
        } else {
          /* Phone-only: register immediately */
          const res = await authApi.register({ name: regName.trim(), phone: regPhone.trim(), password: regPwd });
          onSuccess(res.user, res.token, true);
        }
        return;
      }

      if (mode === MODE.REGISTER_OTP) {
        const payload = {
          name:     regName.trim(),
          email:    regEmail.trim().toLowerCase(),
          password: regPwd,
          emailOtp: regOtp,
        };
        if (regPhone) payload.phone = regPhone.trim();
        const res = await authApi.register(payload);
        onSuccess(res.user, res.token, true);
        return;
      }

    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (m) => { setMode(m); clearErrors(); };

  const resendOtp = async (sendFn, args) => {
    clearErrors();
    setLoading(true);
    try { await sendFn(args); }
    catch (e) { setError(e.message || 'Failed to resend OTP.'); }
    finally { setLoading(false); }
  };

  /* ── Back button target per mode ── */
  const backTarget = {
    [MODE.LOGIN]:        onBack,
    [MODE.LOGIN_OTP]:    () => switchMode(MODE.LOGIN),
    [MODE.REGISTER]:     () => switchMode(MODE.LOGIN),
    [MODE.REGISTER_OTP]: () => switchMode(MODE.REGISTER),
    [MODE.FORGOT]:       () => switchMode(MODE.LOGIN),
    [MODE.OTP_SENT]:     () => switchMode(MODE.FORGOT),
  };

  const headerTitle = {
    [MODE.LOGIN]:        'Login to - ScrapConnect',
    [MODE.LOGIN_OTP]:    'Verify Your Identity',
    [MODE.REGISTER]:     'Create Account',
    [MODE.REGISTER_OTP]: 'Verify Your Email',
    [MODE.FORGOT]:       'Forgot Password',
    [MODE.OTP_SENT]:     'Reset Password',
  };

  const headerSub = {
    [MODE.LOGIN]:        'Welcome back!',
    [MODE.LOGIN_OTP]:    `Code sent to ${identifier}`,
    [MODE.REGISTER]:     'Join 1M+ scrap traders',
    [MODE.REGISTER_OTP]: `Code sent to ${regEmail}`,
    [MODE.FORGOT]:       "We'll send you a 6-digit OTP",
    [MODE.OTP_SENT]:     `Code sent to ${forgotEmail}`,
  };

  const btnLabel = {
    [MODE.LOGIN]:        'Login',
    [MODE.LOGIN_OTP]:    'Verify & Login',
    [MODE.REGISTER]:     regEmail ? 'Send Verification OTP' : 'Create Account',
    [MODE.REGISTER_OTP]: 'Verify & Create Account',
    [MODE.FORGOT]:       'Send OTP',
    [MODE.OTP_SENT]:     'Reset Password',
  };

  return (
    <div className="flex flex-col min-h-modal">

      {/* Header */}
      <div className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-gray-100">
        <button
          onClick={backTarget[mode]}
          className="w-8 h-8 rounded-full hover:bg-surface-hover flex items-center justify-center text-ink-muted transition flex-shrink-0"
          aria-label="Back"
        ><ChevronLeft className="w-4 h-4" /></button>
        <div>
          <h3 className="font-bold text-gray-900 leading-tight">{headerTitle[mode]}</h3>
          <p className="text-xs text-ink-subtle mt-0.5">{headerSub[mode]}</p>
        </div>
      </div>

      <div className="flex-1 px-6 pt-5 overflow-y-auto">

        {/* ── LOGIN ── */}
        {mode === MODE.LOGIN && (
          <div className="space-y-4">
            <div>
              <label className="form-label">Email or Mobile Number</label>
              <div className="relative">
                {identifierType === 'phone' && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink-muted pointer-events-none select-none">+91</span>
                )}
                <input
                  type="text"
                  inputMode={identifierType === 'phone' ? 'numeric' : 'email'}
                  className={`form-input transition-all ${identifierType === 'phone' ? 'pl-10' : ''}`}
                  placeholder="Email address or 10-digit number"
                  value={identifier}
                  onChange={e => { setIdentifier(e.target.value); clearErrors(); }}
                  autoFocus
                />
                {identifierType && (
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    identifierType === 'phone' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                  }`}>
                    {identifierType === 'phone' ? '📱 Mobile' : '✉️ Email'}
                  </span>
                )}
              </div>
              {identifierType === 'email' && (
                <p className="text-[11px] text-ink-subtle mt-1 pl-0.5">A one-time code will be sent to your email to verify your identity.</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="form-label mb-0">Password</label>
                <button onClick={() => switchMode(MODE.FORGOT)} className="text-xs text-primary hover:underline font-medium">Forgot?</button>
              </div>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="form-input pr-10"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={e => { setPassword(e.target.value); clearErrors(); }}
                  onKeyDown={e => e.key === 'Enter' && submit()}
                />
                <button onClick={() => setShowPwd(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-gray-600 transition">
                  <EyeIcon open={showPwd} />
                </button>
              </div>
            </div>

            <ErrorBanner msg={error} />

            <p className="text-xs text-ink-muted text-center pt-1">
              Don't have an account?{' '}
              <button onClick={() => switchMode(MODE.REGISTER)} className="text-primary font-bold hover:underline">Register here</button>
            </p>
          </div>
        )}

        {/* ── LOGIN OTP ── */}
        {mode === MODE.LOGIN_OTP && (
          <div className="space-y-4">
            <OtpSentBanner email={identifier} />
            <div>
              <label className="form-label">6-Digit OTP</label>
              <OtpInput value={loginOtp} onChange={setLoginOtp} onEnter={submit} />
              <button
                onClick={() => resendOtp(authApi.sendLoginOtp, { email: identifier.trim().toLowerCase(), password })}
                disabled={loading}
                className="text-xs text-primary hover:underline font-medium mt-1.5 block"
              >
                Didn't receive it? Resend OTP
              </button>
            </div>
            <ErrorBanner msg={error} />
          </div>
        )}

        {/* ── REGISTER ── */}
        {mode === MODE.REGISTER && (
          <div className="space-y-3.5">
            <div>
              <label className="form-label">Full Name <span className="text-red-400">*</span></label>
              <input type="text" className="form-input" placeholder="Your full name"
                value={regName} onChange={e => { setRegName(e.target.value); clearErrors(); }} autoFocus />
            </div>

            <div>
              <label className="form-label">
                Email Address
                <span className="text-ink-subtle font-normal text-[11px] ml-1">(required if no phone)</span>
              </label>
              <input type="email" className="form-input" placeholder="you@example.com"
                value={regEmail} onChange={e => { setRegEmail(e.target.value); clearErrors(); }} />
              {regEmail && isEmail(regEmail) && (
                <p className="text-[11px] text-ink-subtle mt-1 pl-0.5">A verification OTP will be sent to this email.</p>
              )}
            </div>

            <div>
              <label className="form-label">
                Mobile Number
                <span className="text-ink-subtle font-normal text-[11px] ml-1">(required if no email)</span>
              </label>
              <div className="flex border border-line rounded-xl overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition">
                <div className="flex items-center gap-1 px-3 bg-surface-page border-r border-line flex-shrink-0">
                  <span className="text-sm">🇮🇳</span>
                  <span className="text-xs text-gray-600 font-semibold">+91</span>
                </div>
                <input type="tel" inputMode="numeric" maxLength={10}
                  className="flex-1 px-3 py-3 text-sm outline-none bg-white"
                  placeholder="10-digit mobile number"
                  value={regPhone}
                  onChange={e => { setRegPhone(e.target.value.replace(/\D/g, '')); clearErrors(); }} />
                {regPhone.length === 10 && (
                  <div className="flex items-center pr-3">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                  </div>
                )}
              </div>
            </div>

            <div className="relative">
              <label className="form-label">Password <span className="text-red-400">*</span></label>
              <input type={showRegPwd ? 'text' : 'password'} className="form-input pr-10"
                placeholder="Min. 6 characters"
                value={regPwd} onChange={e => { setRegPwd(e.target.value); clearErrors(); }} />
              <button onClick={() => setShowRegPwd(s => !s)} className="absolute right-3 bottom-3 text-ink-subtle hover:text-gray-600">
                <EyeIcon open={showRegPwd} />
              </button>
            </div>

            {regPwd && (
              <div>
                <div className="flex gap-1">
                  {[1,2,3,4].map(i => (
                    <div key={i} className={`flex-1 h-1 rounded-full transition-colors ${
                      regPwd.length >= i * 3
                        ? i < 2 ? 'bg-red-400' : i < 3 ? 'bg-yellow-400' : 'bg-green-400'
                        : 'bg-gray-200'
                    }`} />
                  ))}
                </div>
                <p className="text-xs text-ink-subtle mt-1">
                  {regPwd.length < 6 ? 'Too short' : regPwd.length < 9 ? 'Moderate' : 'Strong'} password
                </p>
              </div>
            )}

            <div>
              <label className="form-label">Confirm Password <span className="text-red-400">*</span></label>
              <div className="relative">
                <input type="password"
                  className={`form-input pr-8 ${regConfirm && regPwd === regConfirm ? 'border-green-400' : ''}`}
                  placeholder="Re-enter password"
                  value={regConfirm}
                  onChange={e => { setRegConfirm(e.target.value); clearErrors(); }}
                  onKeyDown={e => e.key === 'Enter' && submit()} />
                {regConfirm && regPwd === regConfirm && (
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                )}
              </div>
            </div>

            <ErrorBanner msg={error} />

            <p className="text-xs text-ink-muted text-center pb-1">
              Already have an account?{' '}
              <button onClick={() => switchMode(MODE.LOGIN)} className="text-primary font-bold hover:underline">Sign in</button>
            </p>
          </div>
        )}

        {/* ── REGISTER OTP ── */}
        {mode === MODE.REGISTER_OTP && (
          <div className="space-y-4">
            <OtpSentBanner email={regEmail} />
            <div>
              <label className="form-label">6-Digit Verification Code</label>
              <OtpInput value={regOtp} onChange={setRegOtp} onEnter={submit} />
              <button
                onClick={() => resendOtp(authApi.sendRegisterOtp, { email: regEmail.trim().toLowerCase() })}
                disabled={loading}
                className="text-xs text-primary hover:underline font-medium mt-1.5 block"
              >
                Didn't receive it? Resend OTP
              </button>
            </div>
            <ErrorBanner msg={error} />
          </div>
        )}

        {/* ── FORGOT ── */}
        {mode === MODE.FORGOT && (
          <div className="space-y-4">
            <div className="flex justify-center mb-2">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <p className="text-ink-muted text-sm text-center">Enter your registered email and we'll send you a 6-digit OTP.</p>
            <div>
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="you@example.com"
                value={forgotEmail} onChange={e => { setForgotEmail(e.target.value); clearErrors(); }}
                autoFocus onKeyDown={e => e.key === 'Enter' && submit()} />
            </div>
            <ErrorBanner msg={error} />
          </div>
        )}

        {/* ── OTP SENT (password reset) ── */}
        {mode === MODE.OTP_SENT && (
          <div className="space-y-4">
            <OtpSentBanner email={forgotEmail} />

            <div>
              <label className="form-label">6-Digit OTP</label>
              <OtpInput value={otpCode} onChange={setOtpCode} />
              <button onClick={() => resendOtp(authApi.sendEmailOtp, { email: forgotEmail })}
                disabled={loading} className="text-xs text-primary hover:underline font-medium mt-1.5 block">
                Didn't receive it? Resend OTP
              </button>
            </div>

            <div className="relative">
              <label className="form-label">New Password <span className="text-red-400">*</span></label>
              <input type={showNewPwd ? 'text' : 'password'} className="form-input pr-10"
                placeholder="Min. 6 characters"
                value={newPwd} onChange={e => { setNewPwd(e.target.value); clearErrors(); }} />
              <button onClick={() => setShowNewPwd(s => !s)} className="absolute right-3 bottom-3 text-ink-subtle hover:text-gray-600">
                <EyeIcon open={showNewPwd} />
              </button>
            </div>

            <div>
              <label className="form-label">Confirm New Password <span className="text-red-400">*</span></label>
              <div className="relative">
                <input type="password"
                  className={`form-input pr-8 ${newPwdConfirm && newPwd === newPwdConfirm ? 'border-green-400' : ''}`}
                  placeholder="Re-enter new password"
                  value={newPwdConfirm}
                  onChange={e => { setNewPwdConfirm(e.target.value); clearErrors(); }}
                  onKeyDown={e => e.key === 'Enter' && submit()} />
                {newPwdConfirm && newPwd === newPwdConfirm && (
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                )}
              </div>
            </div>

            <ErrorBanner msg={error} />
          </div>
        )}

      </div>

      {/* CTA Button */}
      <div className="px-6 pb-6 pt-4 border-t border-gray-100">
        <button
          onClick={submit}
          disabled={loading}
          className="w-full bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-primary-light active:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
        >
          {loading
            ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <>
                {btnLabel[mode]}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                </svg>
              </>
          }
        </button>

        {mode === MODE.LOGIN && (
          <p className="text-center text-[11px] text-ink-subtle mt-3 leading-relaxed">
            By continuing you agree to our{' '}
            <a href="#" className="text-primary underline underline-offset-1 hover:no-underline">Terms</a> and{' '}
            <a href="#" className="text-primary underline underline-offset-1 hover:no-underline">Privacy Policy</a>
          </p>
        )}
      </div>

    </div>
  );
}
