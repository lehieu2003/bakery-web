import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { storyChapters } from './constants';

export default function HomeScrollStory() {
  return (
    <>
        {/* ── Scroll Story ── */}
        <section data-scroll-story className='relative bg-roast text-white'>
          <div className='mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[0.92fr_1.08fr] lg:px-8 lg:py-20'>
            <div className='lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]'>
              <div className='relative h-[460px] overflow-hidden rounded-lg bg-roast-deep shadow-2xl shadow-black/30 lg:h-full'>
                {storyChapters.map((chapter, index) => (
                  <div
                    key={chapter.title}
                    data-story-visual={`${index}`}
                    className='absolute inset-0 opacity-0 transition duration-700 data-[active=true]:opacity-100'
                  >
                    <Image
                      src={chapter.image}
                      alt={chapter.title}
                      fill
                      className='object-cover'
                      sizes='(max-width: 1024px) 100vw, 50vw'
                    />
                    <div className='absolute inset-0 bg-[linear-gradient(180deg,rgba(20,9,6,0.12),rgba(20,9,6,0.78))]' />
                  </div>
                ))}

                <div className='absolute left-6 top-6 z-10 rounded-full border border-white/20 bg-white/12 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold backdrop-blur'>
                  Phương Loan Bakery story
                </div>

                <div className='absolute bottom-6 left-6 right-6 z-10 grid gap-3 sm:grid-cols-3'>
                  {storyChapters.map((chapter, index) => (
                    <div
                      key={chapter.statLabel}
                      data-story-visual={`${index}`}
                      className='border-t border-white/20 pt-3 opacity-45 transition duration-500 data-[active=true]:opacity-100'
                    >
                      <p className='font-serif text-3xl font-semibold text-gold'>
                        {chapter.stat}
                      </p>
                      <p className='mt-1 text-xs uppercase tracking-[0.16em] text-white/70'>
                        {chapter.statLabel}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className='space-y-6 lg:py-[10vh]'>
              <div className='mb-6 max-w-2xl lg:mb-16'>
                <h2 className='mt-4 font-serif text-4xl font-semibold leading-tight text-balance md:text-6xl'>
                  Đi theo một ngày trong tiệm bánh
                </h2>
              </div>

              {storyChapters.map((chapter, index) => (
                <article
                  key={chapter.title}
                  data-story-step={`${index}`}
                  className='min-h-[42vh] border-l border-white/15 pl-6 opacity-45 transition duration-500 data-[active=true]:border-gold data-[active=true]:opacity-100 lg:pl-8'
                >
                  <p className='text-xs font-semibold uppercase tracking-[0.26em] text-gold'>
                    {chapter.kicker}
                  </p>
                  <h3 className='mt-4 max-w-2xl font-serif text-3xl font-semibold leading-tight text-balance md:text-5xl'>
                    {chapter.title}
                  </h3>
                  <p className='mt-5 max-w-xl text-base leading-8 text-white/72'>
                    {chapter.description}
                  </p>
                  <Link
                    href={index === 2 ? '/store' : '/search'}
                    className='mt-7 inline-flex items-center gap-2 text-sm font-semibold text-gold transition hover:text-white'
                  >
                    Khám phá tiếp
                    <ArrowRight size={16} />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
    </>
  );
}
