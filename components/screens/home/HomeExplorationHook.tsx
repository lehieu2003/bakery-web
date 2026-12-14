import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { visitMoods, homeHighlights } from './constants';

export default function HomeExplorationHook() {
  return (
    <>
        {/* ── Exploration Hook ── */}
        <section
          data-home-reveal
          className='relative overflow-hidden bg-background px-4 py-14 lg:px-8 lg:py-18'
        >
          <div className='mx-auto max-w-7xl'>
            <div className='grid gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-end'>
              <div>
                <p className='text-xs font-semibold uppercase tracking-[0.28em] text-primary/70'>
                  Chọn trải nghiệm trước
                </p>
                <h2 className='mt-3 font-serif text-3xl font-semibold leading-tight text-primary text-balance md:text-5xl'>
                  Hôm nay bạn ghé Phương Loan Bakery vì điều gì?
                </h2>
                <p className='mt-5 max-w-xl text-sm leading-7 text-foreground/70 md:text-base'>
                  Đưa khách vào đúng nhu cầu ngay từ đầu: đặt bánh, ngồi lại thư
                  giãn, hay mua một món ngọt mang về. Mỗi lối vào đều dẫn đến
                  nội dung có thể mua hoặc khám phá tiếp.
                </p>
              </div>

              <div className='grid gap-3 sm:grid-cols-3'>
                {homeHighlights.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className='flex items-center gap-3 border-l border-primary/20 bg-white/70 px-4 py-3 shadow-sm shadow-primary/5'
                  >
                    <span className='flex size-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary'>
                      <Icon size={18} />
                    </span>
                    <span>
                      <span className='block text-sm font-semibold text-primary'>
                        {value}
                      </span>
                      <span className='block text-xs text-muted-foreground'>
                        {label}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className='mt-10 grid gap-4 lg:grid-cols-3'>
              {visitMoods.map((mood, index) => (
                <Link
                  key={mood.title}
                  href={mood.href}
                  className='group relative isolate min-h-[340px] overflow-hidden rounded-lg bg-primary text-white shadow-xl shadow-primary/10'
                  data-home-card
                >
                  <Image
                    src={mood.image}
                    alt={mood.title}
                    fill
                    className='object-cover transition duration-700 group-hover:scale-105'
                    sizes='(max-width: 1024px) 100vw, 33vw'
                  />
                  <div className='absolute inset-0 bg-[linear-gradient(180deg,rgba(42,22,15,0.08),rgba(42,22,15,0.88))]' />
                  <div className='relative z-10 flex h-full min-h-[340px] flex-col justify-end p-6'>
                    <span className='mb-4 inline-flex w-fit items-center rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white backdrop-blur'>
                      0{index + 1}
                    </span>
                    <h3 className='font-serif text-2xl font-semibold leading-tight text-balance'>
                      {mood.title}
                    </h3>
                    <p className='mt-3 text-sm leading-6 text-white/78'>
                      {mood.description}
                    </p>
                    <span className='mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold'>
                      {mood.cta}
                      <ArrowRight
                        size={16}
                        className='transition-transform group-hover:translate-x-1'
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
    </>
  );
}
