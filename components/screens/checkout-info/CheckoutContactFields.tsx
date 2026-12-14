'use client';

import type { CheckoutInfoState } from './useCheckoutInfoState';

export default function CheckoutContactFields({
  ctx,
}: {
  ctx: CheckoutInfoState;
}) {
  const {
    phone,
    setPhone,
    email,
    setEmail,
    address,
    phoneError,
    emailError,
    addressError,
    method,
    setMethod,
    validatePhone,
    validateEmail,
    validateAddress,
  } = ctx;
  return (
    <>
          <div>
            <label className='text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-2.5'>
              Số điện thoại
            </label>
            <input
              type='tel'
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (phoneError) validatePhone(e.target.value);
              }}
              onBlur={() => validatePhone(phone)}
              placeholder='0909 xxx xxx'
              className={`w-full px-5 py-3.5 rounded-2xl border bg-card text-sm text-foreground placeholder:text-muted-foreground transition-colors ${
                phoneError
                  ? 'border-destructive focus:border-destructive'
                  : 'border-border focus:border-primary'
              }`}
            />
            {phoneError && (
              <p className='text-xs text-destructive mt-1.5'>{phoneError}</p>
            )}
          </div>

          <div>
            <label className='text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-2.5'>
              Email (không bắt buộc)
            </label>
            <input
              type='email'
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) validateEmail(e.target.value);
              }}
              onBlur={() => validateEmail(email)}
              placeholder='you@example.com'
              className={`w-full px-5 py-3.5 rounded-2xl border bg-card text-sm text-foreground placeholder:text-muted-foreground transition-colors ${
                emailError
                  ? 'border-destructive focus:border-destructive'
                  : 'border-border focus:border-primary'
              }`}
            />
            {emailError && (
              <p className='text-xs text-destructive mt-1.5'>{emailError}</p>
            )}
          </div>

          <div>
            <label className='text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-2.5'>
              Hình thức nhận bánh
            </label>
            <div className='grid grid-cols-2 gap-3'>
              {(['pickup', 'delivery'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMethod(m);
                    if (addressError) {
                      validateAddress(address, m);
                    }
                  }}
                  className={`py-3.5 rounded-2xl border text-sm font-medium transition-colors ${
                    method === m
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'border-border text-muted-foreground bg-card hover:border-primary/50'
                  }`}
                >
                  {m === 'pickup' ? 'Nhận tại cửa hàng' : 'Giao tận nơi'}
                </button>
              ))}
            </div>
          </div>
    </>
  );
}
