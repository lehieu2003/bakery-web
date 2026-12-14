'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { ArrowLeft } from 'lucide-react';
import { useLogin, useRegister, useRegisterVerify, useResetPassword, useResetPasswordVerify } from '@/hooks/use-auth';
import type { LoginRequest, LoginVerification, RegisterVerifyRequest, ResetPasswordVerifyRequest, User } from '@/types/api.types';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/providers/auth-provider';
import LoginVerificationForm from '@/components/auth/LoginVerificationForm';

import AuthLoginForm from './auth/AuthLoginForm';
import AuthForgotPasswordForm from './auth/AuthForgotPasswordForm';
import AuthPerksTeaser from './auth/AuthPerksTeaser';
import AuthRegisterForm from './auth/AuthRegisterForm';

type Tab = 'login' | 'register';

export default function AuthScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get('error');
  // An admin on a new device: password or Google sign-in emailed a code.
  const [verification, setVerification] = useState<LoginVerification | null>(
    () => {
      const challengeId = searchParams.get('verify');
      return challengeId
        ? { challengeId, email: searchParams.get('email') ?? 'email quản trị' }
        : null;
    },
  );
  const { setUser } = useAuth();
  const [tab, setTab] = useState<Tab>('login');
  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const registerVerifyMutation = useRegisterVerify();
  const resetPasswordMutation = useResetPassword();
  const resetPasswordVerifyMutation = useResetPasswordVerify();

  // Login form
  const {
    register: loginRegister,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<LoginRequest>();

  // Forgot password form
  const {
    register: forgotRegister,
    handleSubmit: handleForgotSubmit,
    formState: { errors: forgotErrors },
    reset: resetForgotForm,
  } = useForm<ResetPasswordVerifyRequest>();

  // Register form
  const {
    register: registerRegister,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors },
    control: registerControl,
  } = useForm<RegisterVerifyRequest>();

  // Login state
  const [loginShowPw, setLoginShowPw] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotOtpSent, setForgotOtpSent] = useState(false);
  const [forgotShowPw, setForgotShowPw] = useState(false);

  // Register state
  const [regShowPw, setRegShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const regPassword =
    useWatch({ control: registerControl, name: 'password' }) || '';

  const signedIn = (user: User) => {
    // Update auth provider with user data
    setUser(user);

    // Navigate based on user role
    if (user.role === 'ADMIN') {
      router.push('/admin/dashboard');
    } else {
      router.push('/');
    }
  };

  const onLoginSubmit = (data: LoginRequest) => {
    loginMutation.mutate(data, {
      onSuccess: (result) => {
        if (result.kind === 'verify') {
          setVerification(result);
          return;
        }
        signedIn(result.user);
      },
    });
  };

  const onSendOtp = (email: string) => {
    if (!agreed) return;
    registerMutation.mutate(
      { email },
      {
        onSuccess: () => {
          setOtpSent(true);
        },
      },
    );
  };

  const onRegisterSubmit = (data: RegisterVerifyRequest) => {
    if (!agreed) return;
    registerVerifyMutation.mutate(data, {
      onSuccess: (user) => {
        // Update auth provider with user data
        setUser(user);

        // Navigate based on user role
        if (user.role === 'ADMIN') {
          router.push('/admin/dashboard');
        } else {
          router.push('/');
        }
      },
    });
  };

  const onForgotSendOtp = (email: string) => {
    resetPasswordMutation.mutate(
      { email },
      {
        onSuccess: () => {
          setForgotOtpSent(true);
        },
      },
    );
  };

  const onForgotVerify = (data: ResetPasswordVerifyRequest) => {
    resetPasswordVerifyMutation.mutate(data, {
      onSuccess: () => {
        setForgotMode(false);
        setForgotOtpSent(false);
        setForgotShowPw(false);
        resetForgotForm();
      },
    });
  };

  const passwordStrength = (pw: string) => {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  };
  const strength = passwordStrength(regPassword);
  const strengthLabel = ['', 'Yếu', 'Trung bình', 'Tốt', 'Mạnh'][strength];
  const strengthColor = [
    '',
    'bg-red-400',
    'bg-amber-400',
    'bg-emerald-400',
    'bg-emerald-500',
  ][strength];

  return (
    <div className='min-h-[calc(100vh-64px)] bg-background flex items-center justify-center px-4 py-16'>
      <div className='w-full max-w-md'>
        {/* Back */}
        <Link
          href='/'
          className='flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-8 transition-colors'
        >
          <ArrowLeft size={16} />
          Về trang chủ
        </Link>

        {/* Card */}
        <div className='bg-card rounded-2xl border border-border/60 shadow-sm overflow-hidden'>
          {/* Tab switcher */}
          <div className='grid grid-cols-2 border-b border-border/60'>
            {(['login', 'register'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`py-4 text-sm font-semibold tracking-wide capitalize transition-colors ${
                  tab === t
                    ? 'text-foreground border-b-2 border-primary -mb-px bg-background'
                    : 'text-muted-foreground hover:text-foreground bg-secondary/50'
                }`}
              >
                {t === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
              </button>
            ))}
          </div>

          <div className='p-8'>
            {tab === 'login' ? (
              <>
                {/* Header */}
                <div className='mb-7'>
                  <h1 className='font-serif text-2xl font-semibold text-foreground text-balance'>
                    Chào mừng trở lại
                  </h1>
                  <p className='text-sm text-muted-foreground mt-1'>
                    Đăng nhập vào tài khoản Phương Loan Bakery của bạn
                  </p>
                </div>

                {oauthError && (
                  <div className='mb-5 bg-destructive/10 border border-destructive/50 rounded-xl p-3'>
                    <p className='text-xs text-destructive font-medium'>
                      Đăng nhập Google không thành công: {decodeURIComponent(oauthError)}
                    </p>
                  </div>
                )}

                {verification ? (
                  <LoginVerificationForm
                    verification={verification}
                    onVerified={signedIn}
                    onCancel={() => {
                      setVerification(null);
                      router.replace('/auth');
                    }}
                  />
                ) : !forgotMode ? (
                  <AuthLoginForm
                    loginMutation={loginMutation}
                    loginRegister={loginRegister}
                    handleLoginSubmit={handleLoginSubmit}
                    loginErrors={loginErrors}
                    loginShowPw={loginShowPw}
                    setLoginShowPw={setLoginShowPw}
                    setForgotMode={setForgotMode}
                    onLoginSubmit={onLoginSubmit}
                  />
                ) : (
                  <AuthForgotPasswordForm
                    resetPasswordMutation={resetPasswordMutation}
                    resetPasswordVerifyMutation={resetPasswordVerifyMutation}
                    forgotRegister={forgotRegister}
                    handleForgotSubmit={handleForgotSubmit}
                    forgotErrors={forgotErrors}
                    resetForgotForm={resetForgotForm}
                    setForgotMode={setForgotMode}
                    forgotOtpSent={forgotOtpSent}
                    setForgotOtpSent={setForgotOtpSent}
                    forgotShowPw={forgotShowPw}
                    setForgotShowPw={setForgotShowPw}
                    onForgotSendOtp={onForgotSendOtp}
                    onForgotVerify={onForgotVerify}
                  />
                )}

                {/* Divider */}
                <div className='flex items-center gap-3 my-6'>
                  <span className='flex-1 h-px bg-border/60' />
                  <span className='text-xs text-muted-foreground'>hoặc</span>
                  <span className='flex-1 h-px bg-border/60' />
                </div>

                <p className='text-center text-sm text-muted-foreground'>
                  {'Chưa có tài khoản? '}
                  <button
                    onClick={() => setTab('register')}
                    className='text-primary font-medium hover:underline'
                  >
                    Tạo tài khoản
                  </button>
                </p>
              </>
            ) : (
              <>
                {/* Header */}
                <div className='mb-7'>
                  <h1 className='font-serif text-2xl font-semibold text-foreground text-balance'>
                    Tham gia Phương Loan Bakery
                  </h1>
                  <p className='text-sm text-muted-foreground mt-1'>
                    Tạo tài khoản để tích điểm và nhận ưu đãi thành viên
                  </p>
                </div>

                {/* Membership perks teaser */}
                <AuthPerksTeaser />

                <AuthRegisterForm
                  registerMutation={registerMutation}
                  registerVerifyMutation={registerVerifyMutation}
                  registerRegister={registerRegister}
                  handleRegisterSubmit={handleRegisterSubmit}
                  registerErrors={registerErrors}
                  regShowPw={regShowPw}
                  setRegShowPw={setRegShowPw}
                  agreed={agreed}
                  setAgreed={setAgreed}
                  otpSent={otpSent}
                  setOtpSent={setOtpSent}
                  regPassword={regPassword}
                  onSendOtp={onSendOtp}
                  onRegisterSubmit={onRegisterSubmit}
                  strength={strength}
                  strengthLabel={strengthLabel}
                  strengthColor={strengthColor}
                />

                <p className='text-center text-sm text-muted-foreground mt-5'>
                  Đã có tài khoản?{' '}
                  <button
                    onClick={() => setTab('login')}
                    className='text-primary font-medium hover:underline'
                  >
                    Đăng nhập
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
