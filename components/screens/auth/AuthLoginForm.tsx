'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useLogin } from '@/hooks/use-auth';
import type { LoginRequest } from '@/types/api.types';
import GoogleLoginButton from '@/components/auth/GoogleLoginButton';
import type { Dispatch, SetStateAction } from 'react';
import type { FieldErrors, UseFormHandleSubmit, UseFormRegister } from 'react-hook-form';

export default function AuthLoginForm({
  loginMutation,
  loginRegister,
  handleLoginSubmit,
  loginErrors,
  loginShowPw,
  setLoginShowPw,
  setForgotMode,
  onLoginSubmit,
}: {
  loginMutation: ReturnType<typeof useLogin>;
  loginRegister: UseFormRegister<LoginRequest>;
  handleLoginSubmit: UseFormHandleSubmit<LoginRequest>;
  loginErrors: FieldErrors<LoginRequest>;
  loginShowPw: boolean;
  setLoginShowPw: Dispatch<SetStateAction<boolean>>;
  setForgotMode: Dispatch<SetStateAction<boolean>>;
  onLoginSubmit: (data: LoginRequest) => void;
}) {
  return (
                  <form
                    onSubmit={handleLoginSubmit(onLoginSubmit)}
                    noValidate
                    className='space-y-5'
                  >
                    {/* Email */}
                    <div className='space-y-1.5'>
                      <label
                        htmlFor='login-email'
                        className='text-sm font-medium text-foreground'
                      >
                        Email
                      </label>
                      <input
                        id='login-email'
                        type='email'
                        {...loginRegister('email', {
                          required: 'Vui lòng nhập email',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Địa chỉ email không hợp lệ',
                          },
                        })}
                        placeholder='hello@example.com'
                        className={`w-full h-11 px-4 rounded-xl border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${loginErrors.email ? 'border-destructive' : 'border-input'}`}
                        autoComplete='email'
                      />
                      {loginErrors.email && (
                        <p className='text-xs text-destructive'>
                          {loginErrors.email.message}
                        </p>
                      )}
                    </div>

                    {/* Password */}
                    <div className='space-y-1.5'>
                      <div className='flex items-center justify-between'>
                        <label
                          htmlFor='login-password'
                          className='text-sm font-medium text-foreground'
                        >
                          Mật khẩu
                        </label>
                        <button
                          type='button'
                          onClick={() => setForgotMode(true)}
                          className='text-xs text-primary hover:underline'
                        >
                          Quên mật khẩu?
                        </button>
                      </div>
                      <div className='relative'>
                        <input
                          id='login-password'
                          type={loginShowPw ? 'text' : 'password'}
                          {...loginRegister('password', {
                            required: 'Vui lòng nhập mật khẩu',
                            minLength: {
                              value: 6,
                              message: 'Mật khẩu phải có ít nhất 6 ký tự',
                            },
                          })}
                          placeholder='Nhập mật khẩu'
                          className={`w-full h-11 px-4 pr-11 rounded-xl border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${loginErrors.password ? 'border-destructive' : 'border-input'}`}

                          autoComplete='current-password'
                        />
                        <button
                          type='button'
                          onClick={() => setLoginShowPw(!loginShowPw)}
                          className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                          aria-label={
                            loginShowPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                          }
                        >
                          {loginShowPw ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                      </div>
                      {loginErrors.password && (
                        <p className='text-xs text-destructive'>
                          {loginErrors.password.message}
                        </p>
                      )}
                    </div>

                    {loginMutation.isError && (
                      <div className='bg-destructive/10 border border-destructive/50 rounded-xl p-3'>
                        <p className='text-xs text-destructive font-medium'>
                          {loginMutation.error?.message ||
                            'Đăng nhập thất bại. Vui lòng kiểm tra email và mật khẩu.'}
                        </p>
                      </div>
                    )}

                    <button
                      type='submit'
                      disabled={loginMutation.isPending}
                      className='w-full h-11 rounded-full bg-primary text-white text-sm font-semibold tracking-wide shadow-sm hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      {loginMutation.isPending ? 'Đang đăng nhập…' : 'Đăng nhập'}
                    </button>

                    <div className='flex items-center gap-3 pt-2'>
                      <span className='flex-1 h-px bg-border/60' />
                      <span className='text-xs text-muted-foreground'>hoặc tiếp tục với</span>
                      <span className='flex-1 h-px bg-border/60' />
                    </div>

                    <GoogleLoginButton />
                  </form>
  );
}
