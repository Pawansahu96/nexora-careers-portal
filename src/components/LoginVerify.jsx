import React, { useEffect, useRef, useState } from 'react';
import { generateOtpCode, maskEmail, verifyCredentials } from '../utils/storage';
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  EyeIcon,
  LockIcon,
  MailIcon,
  ShieldCheckIcon,
} from './Icons';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 20;

export default function LoginVerify({ initialEmail = '', onVerified, onBackToForm }) {
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  // OTP state
  const [pendingUser, setPendingUser] = useState(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [otpDigits, setOtpDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [cooldown, setCooldown] = useState(0);
  const [otpNotice, setOtpNotice] = useState('');
  const otpRefs = useRef([]);

  useEffect(() => {
    setEmail(initialEmail || '');
  }, [initialEmail]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step === 'otp') {
      setTimeout(() => otpRefs.current[0]?.focus(), 80);
    }
  }, [step]);

  const triggerShake = () => setShakeKey((k) => k + 1);

  const issueNewOtp = (message = '') => {
    setGeneratedCode(generateOtpCode());
    setOtpDigits(Array(OTP_LENGTH).fill(''));
    setCooldown(RESEND_COOLDOWN);
    setError('');
    setOtpNotice(message);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your registered email and password.');
      triggerShake();
      return;
    }

    setIsChecking(true);
    try {
      const result = await verifyCredentials(email, password);
      if (!result.ok) {
        setError(result.message);
        triggerShake();
        return;
      }
      setPendingUser(result.user);
      issueNewOtp('');
      setStep('otp');
    } finally {
      setIsChecking(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setError('');
    setOtpNotice('');
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setOtpDigits(next);
    setError('');
    otpRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleAutoFill = () => {
    if (!generatedCode) return;
    setOtpDigits(generatedCode.split(''));
    setError('');
    setOtpNotice('Code filled — click Verify to unlock your profile.');
  };

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    if (entered.length < OTP_LENGTH) {
      setError('Please enter all 6 digits of your verification code.');
      triggerShake();
      return;
    }
    if (entered !== generatedCode) {
      setError('Incorrect verification code. Please check and try again.');
      triggerShake();
      return;
    }
    onVerified(pendingUser);
  };

  const handleResend = () => {
    if (cooldown > 0) return;
    issueNewOtp('A fresh 6-digit verification code has been generated.');
    setTimeout(() => otpRefs.current[0]?.focus(), 60);
  };

  const handleChangeAccount = () => {
    setStep('credentials');
    setPendingUser(null);
    setPassword('');
    setGeneratedCode('');
    setOtpDigits(Array(OTP_LENGTH).fill(''));
    setError('');
    setOtpNotice('');
  };

  return (
    <div className="portal-shell portal-shell-auth">
      {/* Left Brand Security Panel */}
      <aside className="portal-sidebar">
        <div className="sidebar-glow" aria-hidden="true" />
        <div className="sidebar-glow sidebar-glow-2" aria-hidden="true" />
        <div className="sidebar-grid-overlay" aria-hidden="true" />

        <div className="sidebar-eyebrow">
          <ShieldCheckIcon size={13} />
          <span>Protected Candidate Vault</span>
        </div>

        <h1 className="sidebar-headline">
          {step === 'credentials'
            ? 'Welcome back to Nexora.'
            : 'One quick security check.'}
        </h1>
        <p className="sidebar-copy">
          {step === 'credentials'
            ? 'Sign in with your candidate credentials to view, edit, or export your submitted profile.'
            : 'We generated a one-time 6-digit verification code to confirm it’s really you before unlocking your details.'}
        </p>

        <div className="sidebar-trust-list">
          <div className="trust-item">
            <span className="trust-dot" aria-hidden="true" />
            <span>Step 1: Password verified against salted SHA-256 hash</span>
          </div>
          <div className="trust-item">
            <span className="trust-dot" aria-hidden="true" />
            <span>Step 2: 6-digit one-time verification code</span>
          </div>
          <div className="trust-item">
            <span className="trust-dot" aria-hidden="true" />
            <span>Full control to edit or delete your record anytime</span>
          </div>
        </div>

        <button type="button" className="sidebar-footer-link" onClick={onBackToForm}>
          <span>New candidate? Apply now</span>
          <ArrowRightIcon size={15} />
        </button>
      </aside>

      {/* Right Interactive Auth Card */}
      <div
        key={`auth-shake-${shakeKey}`}
        className={`portal-card ${shakeKey > 0 ? 'shake-error' : ''}`}
      >
        <div className="auth-stepper" aria-label="Authentication steps">
          <div className={`auth-step-chip ${step === 'credentials' ? 'is-current' : 'is-done'}`}>
            <span className="auth-step-num">{step === 'otp' ? <CheckIcon size={12} /> : '1'}</span>
            <span>Login</span>
          </div>
          <div className={`auth-step-chip ${step === 'otp' ? 'is-current' : ''}`}>
            <span className="auth-step-num">2</span>
            <span>Verify Code</span>
          </div>
        </div>

        <div
          key={step}
          className={step === 'credentials' ? 'step-panel-back' : 'step-panel-forward'}
        >
          <div className="step-header">
            <h2 className="step-title">
              {step === 'credentials' ? 'Candidate Sign In' : 'Verify Your Identity'}
            </h2>
            <p className="step-subtitle">
              {step === 'credentials'
                ? 'Enter the email and password created during your application.'
                : `Enter the 6-digit code sent to ${maskEmail(pendingUser?.email || email)}.`}
            </p>
          </div>

          {step === 'credentials' ? (
            <form className="auth-form-stack" onSubmit={handleLoginSubmit} noValidate>
              <div className="field-group">
                <label htmlFor="login-email" className="field-label">
                  <span>
                    Email Address <span className="req-star">*</span>
                  </span>
                </label>
                <div className="input-icon-wrap">
                  <span className="input-icon-left">
                    <MailIcon size={16} />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    className="modern-input"
                    placeholder="alex@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    autoComplete="email"
                    autoFocus={!initialEmail}
                  />
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="login-password" className="field-label">
                  <span>
                    Password <span className="req-star">*</span>
                  </span>
                </label>
                <div className="password-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="modern-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    autoComplete="current-password"
                    autoFocus={Boolean(initialEmail)}
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    <EyeIcon size={17} off={showPassword} />
                  </button>
                </div>
              </div>

              {error && (
                <div className="banner-alert" style={{ marginBottom: 0 }} role="alert">
                  <AlertIcon size={17} />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-block" disabled={isChecking}>
                {isChecking ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    <span>Verifying credentials...</span>
                  </>
                ) : (
                  <>
                    <LockIcon size={15} />
                    <span>Continue to Verification</span>
                  </>
                )}
              </button>

              <button type="button" className="btn btn-ghost btn-sm" onClick={onBackToForm}>
                Don&apos;t have a profile yet? Apply now
              </button>
            </form>
          ) : (
            <form className="auth-form-stack" onSubmit={handleVerifySubmit} noValidate>
              <div className="otp-demo-card">
                <div className="otp-demo-top">
                  <span className="otp-demo-label">Simulated One-Time Code</span>
                  <button type="button" className="inline-link-btn" onClick={handleAutoFill}>
                    Auto-fill code
                  </button>
                </div>
                <div className="otp-demo-code" aria-label={`Verification code ${generatedCode}`}>
                  {generatedCode}
                </div>
                <p className="otp-demo-hint">
                  Displayed here because this demo runs locally without a live email/SMS server.
                </p>
              </div>

              <div className="field-group">
                <div className="field-label">
                  <span>Enter 6-digit code</span>
                  <button
                    type="button"
                    className="inline-link-btn"
                    onClick={handleResend}
                    disabled={cooldown > 0}
                  >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                  </button>
                </div>

                <div className="otp-inputs-grid" onPaste={handleOtpPaste}>
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      aria-label={`Digit ${idx + 1}`}
                      className={`otp-box ${digit ? 'has-value' : ''} ${error ? 'otp-box-error' : ''}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    />
                  ))}
                </div>
              </div>

              {otpNotice && <div className="otp-notice">{otpNotice}</div>}

              {error && (
                <div className="banner-alert" style={{ marginBottom: 0 }} role="alert">
                  <AlertIcon size={17} />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-block">
                <ShieldCheckIcon size={16} />
                <span>Verify &amp; Unlock Profile</span>
              </button>

              <button type="button" className="btn btn-ghost btn-sm" onClick={handleChangeAccount}>
                Use a different candidate account
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
