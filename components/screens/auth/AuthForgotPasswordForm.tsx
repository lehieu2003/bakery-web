'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useResetPassword, useResetPasswordVerify } from '@/hooks/use-auth';
import type { ResetPasswordVerifyRequest } from '@/types/api.types';
import type { Dispatch, SetStateAction } from 'react';
import type { FieldErrors, UseFormHandleSubmit, UseFormRegister, UseFormReset } from 'react-hook-form';

export default function AuthForgotPasswordForm({
  resetPasswordMutation,
  resetPasswordVerifyMutation,
  forgotRegister,
  handleForgotSubmit,
  forgotErrors,
  resetForgotForm,
  setForgotMode,
  forgotOtpSent,
  setForgotOtpSent,
  forgotShowPw,
  setForgotShowPw,
  onForgotSendOtp,
  onForgotVerify,
}: {
  resetPasswordMutation: ReturnType<typeof useResetPassword>;
  resetPasswordVerifyMutation: ReturnType<typeof useResetPasswordVerify>;
  forgotRegister: UseFormRegister<ResetPasswordVerifyRequest>;
  handleForgotSubmit: UseFormHandleSubmit<ResetPasswordVerifyRequest>;
  forgotErrors: FieldErrors<ResetPasswordVerifyRequest>;
  resetForgotForm: UseFormReset<ResetPasswordVerifyRequest>;
  setForgotMode: Dispatch<SetStateAction<boolean>>;
  forgotOtpSent: boolean;
  setForgotOtpSent: Dispatch<SetStateAction<boolean>>;
  forgotShowPw: boolean;
  setForgotShowPw: Dispatch<SetStateAction<boolean>>;
  onForgotSendOtp: (email: string) => void;
  onForgotVerify: (data: ResetPasswordVerifyRequest) => void;
}) {
  return (
                  <form
                    onSubmit={
                      forgotOtpSent
                        ? handleForgotSubmit(onForgotVerify)
                        : handleForgotSubmit((data) =>
                            onForgotSendOtp(data.email),
                          )
                    }
                    noValidate
                    className='space-y-4'
                  >
                    <div className='space-y-1.5'>
                      <label
                        htmlFor='forgot-email'
                        className='text-sm font-medium text-foreground'
                      >
                        Email
                      </label>
                      <input
                        id='forgot-email'
                        type='email'
                        {...forgotRegister('email', {
                          required: 'Vui lòng nhập email',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Địa chỉ email không hợp lệ',
                          },
                        })}
                        placeholder='hello@example.com'
                        className={`w-full h-11 px-4 rounded-xl border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${forgotErrors.email ? 'border-destructive' : 'border-input'}`}
                        autoComplete='email'
                      />
                      {forgotErrors.email && (
                        <p className='text-xs text-destructive'>
                          {forgotErrors.email.message}
                        </p>
                      )}
                    </div>

                    {forgotOtpSent && (
                      <>
                        <div className='space-y-1.5'>
                          <label
                            htmlFor='forgot-otp'
                            className='text-sm font-medium text-foreground'
                          >
                            Mã OTP
                          </label>
                          <input
                            id='forgot-otp'
                            type='text'
                            {...forgotRegister('otp', {
                              required: 'Vui lòng nhập mã OTP',
                              pattern: {
                                value: /^[0-9]{6}$/,
                                message: 'Mã OTP phải có 6 chữ số',
                              },
                            })}
                            placeholder='Nhập mã OTP 6 chữ số'
                            className={`w-full h-11 px-4 rounded-xl border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${forgotErrors.otp ? 'border-destructive' : 'border-input'}`}

                            maxLength={6}
                          />
                          {forgotErrors.otp && (
                            <p className='text-xs text-destructive'>
                              {forgotErrors.otp.message}
                            </p>
                          )}
                        </div>

                        <div className='space-y-1.5'>
                          <label
                            htmlFor='forgot-password'
                            className='text-sm font-medium text-foreground'
                          >
                            Mật khẩu mới
                          </label>
                          <div className='relative'>
                            <input
                              id='forgot-password'
                              type={forgotShowPw ? 'text' : 'password'}
                              {...forgotRegister('newPassword', {
                                required: 'Vui lòng nhập mật khẩu mới',
                                minLength: {
                                  value: 8,
                                  message:
                                    'Mật khẩu mới phải có ít nhất 8 ký tự',
                                },
                              })}
                              placeholder='Nhập mật khẩu mới'
                              className={`w-full h-11 px-4 pr-11 rounded-xl border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${forgotErrors.newPassword ? 'border-destructive' : 'border-input'}`}

                              autoComplete='new-password'
                            />
                            <button
                              type='button'
                              onClick={() => setForgotShowPw(!forgotShowPw)}
                              className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                              aria-label={
                                forgotShowPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                              }
                            >
                              {forgotShowPw ? (
                                <EyeOff size={16} />
                              ) : (
                                <Eye size={16} />
                              )}
                            </button>
                          </div>
                          {forgotErrors.newPassword && (
                            <p className='text-xs text-destructive'>
                              {forgotErrors.newPassword.message}
                            </p>
                          )}
                        </div>
                      </>
                    )}

                    {(resetPasswordMutation.isError ||
                      resetPasswordVerifyMutation.isError) && (
                      <div className='bg-destructive/10 border border-destructive/50 rounded-xl p-3'>
                        <p className='text-xs text-destructive font-medium'>
                          {resetPasswordMutation.error?.message ||
                            resetPasswordVerifyMutation.error?.message ||
                            'Khôi phục mật khẩu thất bại. Vui lòng thử lại.'}
                        </p>
                      </div>
                    )}

                    <div className='flex gap-2'>
                      <button
                        type='button'
                        onClick={() => {
                          setForgotMode(false);
                          setForgotOtpSent(false);
                          setForgotShowPw(false);
                          resetForgotForm();
                        }}
                        className='flex-1 h-11 rounded-full border border-input text-foreground text-sm font-semibold tracking-wide hover:bg-muted transition-all'
                      >
                        Về đăng nhập
                      </button>
                      <button
                        type='submit'
                        disabled={
                          resetPasswordMutation.isPending ||
                          resetPasswordVerifyMutation.isPending
                        }
                        className='flex-1 h-11 rounded-full bg-primary text-white text-sm font-semibold tracking-wide shadow-sm hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed'
                      >
                        {forgotOtpSent
                          ? resetPasswordVerifyMutation.isPending
                            ? 'Đang đặt lại…'
                            : 'Đặt lại mật khẩu'
                          : resetPasswordMutation.isPending
                            ? 'Đang gửi…'
                            : 'Gửi mã OTP'}
                      </button>
                    </div>
                  </form>
  );
}
