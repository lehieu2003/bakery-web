

export default function HomeStatsBanner() {
  return (
    <>
        {/* ── Parallax Stats Banner ── */}
        <section
          data-home-reveal
          className='relative w-full py-20 overflow-hidden'
          style={{
            backgroundImage: "url('/images/stats-bg.jpg')",
            backgroundAttachment: 'fixed',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Dark overlay */}
          <div className='absolute inset-0 bg-roast/70' />
          <div className='relative z-10 max-w-4xl mx-auto px-4 lg:px-8'>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-10 text-center text-white'>
              {/* Stat 1 */}
              <div data-home-card className='flex flex-col items-center gap-3'>
                <svg
                  width='56'
                  height='56'
                  viewBox='0 0 56 56'
                  fill='none'
                  xmlns='http://www.w3.org/2000/svg'
                  className='opacity-90'
                  aria-hidden='true'
                >
                  <rect
                    x='8'
                    y='12'
                    width='40'
                    height='32'
                    rx='2'
                    stroke='white'
                    strokeWidth='2'
                  />
                  <path
                    d='M8 20h40M18 12v8M38 12v8'
                    stroke='white'
                    strokeWidth='2'
                  />
                  <path
                    d='M16 28h8M16 34h16'
                    stroke='white'
                    strokeWidth='2'
                    strokeLinecap='round'
                  />
                </svg>
                <div>
                  <p className='text-4xl font-bold text-gold'>+ 120</p>
                  <p className='text-xs tracking-[0.2em] uppercase mt-1 text-white/80'>
                    Loại bánh
                  </p>
                </div>
              </div>
              {/* Stat 2 */}
              <div data-home-card className='flex flex-col items-center gap-3'>
                <svg
                  width='56'
                  height='56'
                  viewBox='0 0 56 56'
                  fill='none'
                  xmlns='http://www.w3.org/2000/svg'
                  className='opacity-90'
                  aria-hidden='true'
                >
                  <circle
                    cx='28'
                    cy='16'
                    r='8'
                    stroke='white'
                    strokeWidth='2'
                  />
                  <path
                    d='M14 44c0-7.732 6.268-14 14-14s14 6.268 14 14'
                    stroke='white'
                    strokeWidth='2'
                    strokeLinecap='round'
                  />
                  <path
                    d='M28 30v6M24 36h8'
                    stroke='white'
                    strokeWidth='2'
                    strokeLinecap='round'
                  />
                </svg>
                <div>
                  <p className='text-4xl font-bold text-gold'>+ 1000</p>
                  <p className='text-xs tracking-[0.2em] uppercase mt-1 text-white/80'>
                    Khách hàng mỗi ngày
                  </p>
                </div>
              </div>
              {/* Stat 3 */}
              <div data-home-card className='flex flex-col items-center gap-3'>
                <svg
                  width='56'
                  height='56'
                  viewBox='0 0 56 56'
                  fill='none'
                  xmlns='http://www.w3.org/2000/svg'
                  className='opacity-90'
                  aria-hidden='true'
                >
                  <path
                    d='M28 10c-8 0-14 5-14 12 0 5 3 9 8 11v5h12v-5c5-2 8-6 8-11 0-7-6-12-14-12z'
                    stroke='white'
                    strokeWidth='2'
                  />
                  <path
                    d='M22 38h12M24 43h8'
                    stroke='white'
                    strokeWidth='2'
                    strokeLinecap='round'
                  />
                  <path
                    d='M22 24l4 4 8-8'
                    stroke='white'
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                </svg>
                <div>
                  <p className='text-4xl font-bold text-gold'>+ 10</p>
                  <p className='text-xs tracking-[0.2em] uppercase mt-1 text-white/80'>
                    Năm kinh nghiệm
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
    </>
  );
}
