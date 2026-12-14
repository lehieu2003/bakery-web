'use client';

import { Eye, EyeOff, Check } from 'lucide-react';
import { useRegister, useRegisterVerify } from '@/hooks/use-auth';
import type { RegisterVerifyRequest } from '@/types/api.types';
import GoogleLoginButton from '@/components/auth/GoogleLoginButton';
import type { Dispatch, SetStateAction } from 'react';
import type { FieldErrors, UseFormHandleSubmit, UseFormRegister } from 'react-hook-form';

export default function AuthRegisterForm({
  registerMutation,
  registerVerifyMutation,
  registerRegister,
  handleRegisterSubmit,
  registerErrors,
  regShowPw,
  setRegShowPw,
  agreed,
  setAgreed,
  otpSent,
  setOtpSent,
  regPassword,
  onSendOtp,
  onRegisterSubmit,
  strength,
  strengthLabel,
  strengthColor,
}: {
  registerMutation: ReturnType<typeof useRegister>;
  registerVerifyMutation: ReturnType<typeof useRegisterVerify>;
  registerRegister: UseFormRegister<RegisterVerifyRequest>;
  handleRegisterSubmit: UseFormHandleSubmit<RegisterVerifyRequest>;
  registerErrors: FieldErrors<RegisterVerifyRequest>;
  regShowPw: boolean;
  setRegShowPw: Dispatch<SetStateAction<boolean>>;
  agreed: boolean;
  setAgreed: Dispatch<SetStateAction<boolean>>;
  otpSent: boolean;
  setOtpSent: Dispatch<SetStateAction<boolean>>;
  regPassword: string;
  onSendOtp: (email: string) => void;
  onRegisterSubmit: (data: RegisterVerifyRequest) => void;
  strength: number;
  strengthLabel: string;
  strengthColor: string;
}) {
  return (
                <form
                  onSubmit={
                    otpSent
                      ? handleRegisterSubmit(onRegisterSubmit)
                      : handleRegisterSubmit((data) => onSendOtp(data.email))
                  }
                  noValidate
                  className='space-y-4'
                >
                  {!otpSent ? (
                    <>
                      {/* Email */}
                      <div className='space-y-1.5'>
                        <label
                          htmlFor='reg-email'
                          className='text-sm font-medium text-foreground'
                        >
                          Email
                        </label>
                        <input
                          id='reg-email'
                          type='email'
                          {...registerRegister('email', {
                            required: 'Vui lòng nhập email',
                            pattern: {
                              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                              message: 'Địa chỉ email không hợp lệ',
                            },
                          })}
                          placeholder='hello@example.com'
                          className={`w-full h-11 px-4 rounded-xl border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${registerErrors.email ? 'border-destructive' : 'border-input'}`}
                          autoComplete='email'
                        />
                        {registerErrors.email && (
                          <p className='text-xs text-destructive'>
                            {registerErrors.email.message}
                          </p>
                        )}
                      </div>

                      {/* Terms */}
                      <div className='space-y-1'>
                        <label className='flex items-start gap-3 cursor-pointer'>
                          <button
                            type='button'
                            role='checkbox'
                            aria-checked={agreed}
                            onClick={() => setAgreed(!agreed)}
                            className={`mt-0.5 w-4 h-4 rounded shrink-0 border flex items-center justify-center transition-colors ${agreed ? 'bg-primary border-primary' : 'border-input'}`}
                          >
                            {agreed && (
                              <Check
                                size={10}
                                className='text-white'
                                strokeWidth={3}
                              />
                            )}
                          </button>
                          <span className='text-xs text-muted-foreground leading-relaxed'>
                            Tôi đồng ý với{' '}
                            <span className='text-primary'>
                              Điều khoản sử dụng
                            </span>{' '}
                            và{' '}
                            <span className='text-primary'>Chính sách bảo mật</span>
                          </span>
                        </label>
                        {!agreed && registerMutation.isError && (
                          <p className='text-xs text-destructive pl-7'>
                            Bạn cần đồng ý với điều khoản
                          </p>
                        )}
                      </div>

                      {registerMutation.isError && (
                        <div className='bg-destructive/10 border border-destructive/50 rounded-xl p-3'>
                          <p className='text-xs text-destructive font-medium'>
                            {registerMutation.error?.message ||
                              'Đăng ký thất bại. Vui lòng thử lại.'}
                          </p>
                        </div>
                      )}

                      <button
                        type='submit'
                        disabled={registerMutation.isPending || !agreed}
                        className='w-full h-11 rounded-full bg-primary text-white text-sm font-semibold tracking-wide shadow-sm hover:opacity-90 active:scale-[0.98] transition-all mt-2 disabled:opacity-50 disabled:cursor-not-allowed'
                      >
                        {registerMutation.isPending
                          ? 'Đang gửi…'
                          : 'Gửi mã OTP'}
                      </button>

                      <div className='flex items-center gap-3 pt-2'>
                        <span className='flex-1 h-px bg-border/60' />
                        <span className='text-xs text-muted-foreground'>hoặc tiếp tục với</span>
                        <span className='flex-1 h-px bg-border/60' />
                      </div>

                      <GoogleLoginButton />
                    </>
                  ) : (
                    <>
                      {/* OTP */}
                      <div className='space-y-1.5'>
                        <label
                          htmlFor='reg-otp'
                          className='text-sm font-medium text-foreground'
                        >
                          Mã OTP
                        </label>
                        <input
                          id='reg-otp'
                          type='text'
                          {...registerRegister('otp', {
                            required: 'Vui lòng nhập mã OTP',
                            pattern: {
                              value: /^[0-9]{6}$/,
                              message: 'Mã OTP phải có 6 chữ số',
                            },
                          })}
                          placeholder='Nhập mã OTP 6 chữ số'
                          className={`w-full h-11 px-4 rounded-xl border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${registerErrors.otp ? 'border-destructive' : 'border-input'}`}

                          maxLength={6}
                        />
                        {registerErrors.otp && (
                          <p className='text-xs text-destructive'>
                            {registerErrors.otp.message}
                          </p>
                        )}
                        <p className='text-xs text-muted-foreground'>
                          Vui lòng kiểm tra email để nhận mã OTP
                        </p>
                      </div>

                      {/* Full name */}
                      <div className='space-y-1.5'>
                        <label
                          htmlFor='reg-name'
                          className='text-sm font-medium text-foreground'
                        >
                          Họ tên (không bắt buộc)
                        </label>
                        <input
                          id='reg-name'
                          type='text'
                          {...registerRegister('name')}
                          placeholder='Nguyễn Thị Linh'
                          className='w-full h-11 px-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all'

                          autoComplete='name'
                        />
                      </div>

                      {/* Password */}
                      <div className='space-y-1.5'>
                        <label
                          htmlFor='reg-password'
                          className='text-sm font-medium text-foreground'
                        >
                          Mật khẩu
                        </label>
                        <div className='relative'>
                          <input
                            id='reg-password'
                            type={regShowPw ? 'text' : 'password'}
                            {...registerRegister('password', {
                              required: 'Vui lòng nhập mật khẩu',
                              minLength: {
                                value: 8,
                                message:
                                  'Mật khẩu phải có ít nhất 8 ký tự',
                              },
                            })}
                            placeholder='Tối thiểu 8 ký tự'
                            className={`w-full h-11 px-4 pr-11 rounded-xl border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${registerErrors.password ? 'border-destructive' : 'border-input'}`}

                            autoComplete='new-password'
                          />
                          <button
                            type='button'
                            onClick={() => setRegShowPw(!regShowPw)}
                            className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors'
                            aria-label={
                              regShowPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                            }
                          >
                            {regShowPw ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>
                        </div>
                        {/* Strength bar */}
                        {regPassword && (
                          <div className='flex items-center gap-2 mt-1.5'>
                            <div className='flex gap-1 flex-1'>
                              {[1, 2, 3, 4].map((n) => (
                                <span
                                  key={n}
                                  className={`h-1 flex-1 rounded-full transition-colors ${n <= strength ? strengthColor : 'bg-border'}`}
                                />
                              ))}
                            </div>
                            <span className='text-xs text-muted-foreground w-10 text-right'>
                              {strengthLabel}
                            </span>
                          </div>
                        )}
                        {registerErrors.password && (
                          <p className='text-xs text-destructive'>
                            {registerErrors.password.message}
                          </p>
                        )}
                      </div>

                      {registerVerifyMutation.isError && (
                        <div className='bg-destructive/10 border border-destructive/50 rounded-xl p-3'>
                          <p className='text-xs text-destructive font-medium'>
                            {registerVerifyMutation.error?.message ||
                              'Xác thực thất bại. Vui lòng kiểm tra OTP.'}
                          </p>
                        </div>
                      )}

                      <div className='flex gap-2'>
                        <button
                          type='button'
                          onClick={() => setOtpSent(false)}
                          className='flex-1 h-11 rounded-full border border-input text-foreground text-sm font-semibold tracking-wide hover:bg-muted transition-all'
                        >
                          Quay lại
                        </button>
                        <button
                          type='submit'
                          disabled={registerVerifyMutation.isPending}
                          className='flex-1 h-11 rounded-full bg-primary text-white text-sm font-semibold tracking-wide shadow-sm hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed'
                        >
                          {registerVerifyMutation.isPending
                            ? 'Đang tạo…'
                            : 'Tạo tài khoản'}
                        </button>
                      </div>
                    </>
                  )}
                </form>
  );
}
