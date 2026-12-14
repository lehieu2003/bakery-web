import { BadgeCheck, Package, RotateCcw, Sparkles } from 'lucide-react';

export default function HomeTrustBadges() {
  return (
    <>
        {/* ── Trust badges ── */}
        <section data-home-reveal className='bg-background px-4 py-12 lg:px-8'>
          <div className='max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6'>
            {[
              {
                icon: Sparkles,
                title: 'Làm tươi mỗi ngày',
                desc: 'Bánh thủ công theo đơn, không chất bảo quản.',
              },
              {
                icon: Package,
                title: 'Đóng gói giữ lạnh',
                desc: 'Hộp chuyên dụng, giữ lạnh trọn vẹn khi vận chuyển.',
              },
              {
                icon: BadgeCheck,
                title: 'Kiểm tra trước khi nhận',
                desc: 'Vui lòng kiểm tra bánh cùng shipper ngay tại chỗ.',
              },
              {
                icon: RotateCcw,
                title: 'Hỗ trợ đổi trả',
                desc: 'Sự cố chất lượng được đổi trả trong 2 tiếng đầu.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                data-home-card
                className='flex flex-col items-start gap-3 rounded-2xl border border-border/50 bg-card p-5'
              >
                <span className='flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary'>
                  <Icon size={18} />
                </span>
                <div>
                  <p className='text-sm font-semibold text-foreground'>{title}</p>
                  <p className='mt-1 text-xs leading-relaxed text-muted-foreground'>
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
    </>
  );
}
