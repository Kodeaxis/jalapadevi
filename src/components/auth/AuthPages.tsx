import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Lock,
  Mail,
  ShieldCheck,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import { formatFirebaseAuthError, useAuth } from '../../context/AuthContext';

export type AuthViewMode = 'login' | 'signup' | 'forgot-password' | 'reset-password';

interface AuthPagesProps {
  mode: AuthViewMode;
  businessName: string;
  oobCode?: string;
  actionMode?: string;
  onChangeMode: (next: AuthViewMode) => void;
  onSuccessRedirect: (target: 'site' | 'profile' | 'admin') => void;
  onBackToSite: () => void;
}

export const AuthPages: React.FC<AuthPagesProps> = ({
  mode,
  businessName,
  oobCode = '',
  actionMode = '',
  onChangeMode,
  onSuccessRedirect,
  onBackToSite,
}) => {
  const {
    user,
    isVerifiedAdmin,
    pendingAdminVerification,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendResetEmail,
    verifyResetCode,
    confirmResetWithCode,
    applyEmailVerificationCode,
    changeOwnPassword,
    resendVerificationEmail,
    refreshAuthAndRole,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [manualCode, setManualCode] = useState(oobCode);
  const [verifiedResetEmail, setVerifiedResetEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setError('');
    setNotice('');
  }, [mode]);

  useEffect(() => {
    if (oobCode) {
      setManualCode(oobCode);
    }
  }, [oobCode]);

  // Verify email action link or password reset code when landed via Firebase link
  useEffect(() => {
    if (!oobCode) return;
    let active = true;
    (async () => {
      if (actionMode === 'verifyEmail') {
        try {
          await applyEmailVerificationCode(oobCode);
          if (active) {
            setNotice('Your email address has been verified successfully.');
          }
        } catch (err) {
          if (active) setError(formatFirebaseAuthError(err));
        }
      } else if (actionMode === 'resetPassword' || mode === 'reset-password') {
        try {
          const targetEmail = await verifyResetCode(oobCode);
          if (active) setVerifiedResetEmail(targetEmail);
        } catch (err) {
          if (active) setError(formatFirebaseAuthError(err));
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [oobCode, actionMode, mode, applyEmailVerificationCode, verifyResetCode]);

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await signInWithGoogle();
      const verifiedAdmin = await refreshAuthAndRole();
      onSuccessRedirect(verifiedAdmin ? 'admin' : 'profile');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await signInWithEmail(email, password);
      const verifiedAdmin = await refreshAuthAndRole();
      onSuccessRedirect(verifiedAdmin ? 'admin' : 'profile');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!displayName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const { verificationSent } = await signUpWithEmail(email, password, displayName, phone);
      setNotice(
        verificationSent
          ? 'Account created! A verification email has been sent to your inbox.'
          : 'Account created! Your customer profile is ready.'
      );
      setTimeout(() => {
        onSuccessRedirect('profile');
      }, 900);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Please enter your account email address.');
      return;
    }
    setBusy(true);
    try {
      await sendResetEmail(email);
      setNotice(
        `Password reset instructions have been sent to ${email.trim()}. Check your inbox (and spam folder) and follow the link to reset your password.`
      );
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (password.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      if (manualCode.trim()) {
        await confirmResetWithCode(manualCode.trim(), password);
        setNotice('Password reset successfully. You can now log in with your new password.');
        setPassword('');
        setConfirmPassword('');
      } else if (user) {
        if (!currentPassword) {
          setError('Please enter your current password.');
          setBusy(false);
          return;
        }
        await changeOwnPassword(currentPassword, password);
        setNotice('Your password has been updated.');
        setCurrentPassword('');
        setPassword('');
        setConfirmPassword('');
      } else {
        setError('A password reset code from your email link is required.');
      }
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshAdminVerification = async () => {
    setBusy(true);
    setError('');
    try {
      const ok = await refreshAuthAndRole();
      if (ok) {
        onSuccessRedirect('admin');
      } else {
        setNotice(
          'Your email is not verified yet. Please click the verification link in your inbox first.'
        );
      }
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col justify-between py-8 px-4">
      <div className="max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#113D2B] hover:underline mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to {businessName}
        </button>

        <div className="bg-white border border-[#DCE3DE] rounded-lg p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-[#EAEFEA] pb-4">
            <img
              src="/assets/aistudio/image_825bf85c.png"
              alt={businessName}
              className="h-16 sm:h-20 w-auto object-contain mb-3"
            />
            <h1 className="text-xl sm:text-2xl font-bold text-[#113D2B]">
              {mode === 'login' && 'Sign In to Your Account'}
              {mode === 'signup' && 'Create Customer Account'}
              {mode === 'forgot-password' && 'Forgot Password'}
              {mode === 'reset-password' && 'Reset Password'}
            </h1>
            <p className="text-xs text-[#525E57] mt-1 leading-relaxed">
              {mode === 'login' &&
                'Sign in as a customer to view inquiries, or sign in with an authorized administrator account.'}
              {mode === 'signup' &&
                'Optional customer account to save your contact details and track product inquiries.'}
              {mode === 'forgot-password' &&
                'Enter your registered email address to receive a Firebase password reset link.'}
              {mode === 'reset-password' &&
                (verifiedResetEmail
                  ? `Set a new password for ${verifiedResetEmail}`
                  : 'Complete your password reset or update your current account password.')}
            </p>
          </div>

          {pendingAdminVerification && (
            <div className="p-4 bg-[#FDF5EE] border border-[#F3D7BE] rounded-md space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-[#6E340B]">
                <ShieldCheck className="w-4 h-4 text-[#C85A10] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">Email Verification Required for Admin Access</p>
                  <p className="mt-1">
                    For security, admin privileges require a verified email address. Check{' '}
                    <strong>{user?.email}</strong> or sign in with Google directly.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await resendVerificationEmail();
                      setNotice('Verification email sent. Check your inbox.');
                    } catch (err) {
                      setError(formatFirebaseAuthError(err));
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#D96B1B] text-[#C85A10] rounded hover:bg-[#FFF9F4] cursor-pointer"
                >
                  Resend Verification Email
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleRefreshAdminVerification}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#113D2B] text-white rounded hover:bg-[#18513A] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  Refresh Status
                </button>
              </div>
            </div>
          )}

          {isVerifiedAdmin && user && (
            <div className="p-3.5 bg-[#F1F6F3] border border-[#DCE6E0] rounded-md flex items-center justify-between gap-3">
              <div className="text-xs text-[#113D2B]">
                <p className="font-bold">Verified Administrator Signed In</p>
                <p className="text-[#36423B]">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => onSuccessRedirect('admin')}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded cursor-pointer shrink-0"
              >
                Open Dashboard
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md flex items-start gap-2.5 text-xs text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="p-3.5 bg-[#F1F6F3] border border-[#C8DCD0] rounded-md flex items-start gap-2.5 text-xs text-[#113D2B]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{notice}</span>
            </div>
          )}

          {(mode === 'login' || mode === 'signup') && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 px-4 border border-[#CFD8D2] bg-white hover:bg-[#F8F9F7] text-sm font-semibold text-[#141A16] rounded-md flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                {mode === 'login' ? 'Continue with Google' : 'Sign Up with Google'}
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#E2E8E4]" />
                <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-[#6B7870]">
                  or with email
                </span>
                <div className="flex-grow border-t border-[#E2E8E4]" />
              </div>
            </>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="auth-login-email" className="block text-xs font-semibold text-[#36423B] mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B7870] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="auth-login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-login-password" className="text-xs font-semibold text-[#36423B]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => onChangeMode('forgot-password')}
                    className="text-xs font-medium text-[#D96B1B] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7870] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="auth-login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded-md transition-colors cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Signing In...' : 'Sign In'}
              </button>

              <p className="text-xs text-center text-[#525E57]">
                New customer?{' '}
                <button
                  type="button"
                  onClick={() => onChangeMode('signup')}
                  className="font-semibold text-[#113D2B] hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="auth-signup-name" className="block text-xs font-semibold text-[#36423B] mb-1">
                    Full Name *
                  </label>
                  <input
                    id="auth-signup-name"
                    type="text"
                    required
                    maxLength={120}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>
                <div>
                  <label htmlFor="auth-signup-phone" className="block text-xs font-semibold text-[#36423B] mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    id="auth-signup-phone"
                    type="tel"
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-signup-email" className="block text-xs font-semibold text-[#36423B] mb-1">
                  Email Address *
                </label>
                <input
                  id="auth-signup-email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="auth-signup-pass" className="block text-xs font-semibold text-[#36423B] mb-1">
                    Password *
                  </label>
                  <input
                    id="auth-signup-pass"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>
                <div>
                  <label htmlFor="auth-signup-confirm" className="block text-xs font-semibold text-[#36423B] mb-1">
                    Confirm Password *
                  </label>
                  <input
                    id="auth-signup-confirm"
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded-md transition-colors cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Creating Account...' : 'Create Customer Account'}
              </button>

              <p className="text-xs text-center text-[#525E57]">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => onChangeMode('login')}
                  className="font-semibold text-[#113D2B] hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}

          {mode === 'forgot-password' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label htmlFor="auth-forgot-email" className="block text-xs font-semibold text-[#36423B] mb-1">
                  Registered Email Address
                </label>
                <input
                  id="auth-forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2.5 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded-md transition-colors cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Sending Reset Link...' : 'Send Password Reset Link'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => onChangeMode('login')}
                  className="font-semibold text-[#113D2B] hover:underline cursor-pointer"
                >
                  Back to Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMode('reset-password')}
                  className="font-semibold text-[#525E57] hover:text-[#113D2B] hover:underline cursor-pointer"
                >
                  Enter Reset Code
                </button>
              </div>
            </form>
          )}

          {mode === 'reset-password' && (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              {!user && (
                <div>
                  <label htmlFor="auth-reset-code" className="block text-xs font-semibold text-[#36423B] mb-1">
                    Reset Code (from Firebase email link)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#6B7870] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="auth-reset-code"
                      type="text"
                      required={!user}
                      value={manualCode}
                      onChange={(e) => setManualCode(e.target.value)}
                      placeholder="Paste oobCode from password reset email"
                      className="w-full pl-9 pr-3 py-2 text-sm font-mono border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                    />
                  </div>
                </div>
              )}

              {user && !manualCode && (
                <div>
                  <label htmlFor="auth-current-pass" className="block text-xs font-semibold text-[#36423B] mb-1">
                    Current Password
                  </label>
                  <input
                    id="auth-current-pass"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-new-pass" className="block text-xs font-semibold text-[#36423B] mb-1">
                  New Password
                </label>
                <input
                  id="auth-new-pass"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                />
              </div>

              <div>
                <label htmlFor="auth-confirm-new-pass" className="block text-xs font-semibold text-[#36423B] mb-1">
                  Confirm New Password
                </label>
                <input
                  id="auth-confirm-new-pass"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded-md focus:outline-none focus:border-[#113D2B]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded-md transition-colors cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Updating Password...' : 'Confirm New Password'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => onChangeMode('login')}
                  className="font-semibold text-[#113D2B] hover:underline cursor-pointer"
                >
                  Back to Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMode('forgot-password')}
                  className="font-semibold text-[#D96B1B] hover:underline cursor-pointer"
                >
                  Request New Reset Email
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <p className="text-[11px] text-center text-[#6B7870] mt-6">
        Secured with Firebase Authentication &amp; Role-Based Firestore Security Rules.
      </p>
    </div>
  );
};
