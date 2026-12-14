import Image from 'next/image';

export default function HomeAboutSection() {
  return (
    <>
        {/* ── Phương Loan Bakery – About section ── */}
        <section data-home-reveal className='px-4 lg:px-8 py-16 bg-background'>
          <div className='max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
            {/* Text side */}
            <div className='order-2 lg:order-1'>
              <p className='text-xs tracking-[0.25em] uppercase text-muted-foreground font-sans font-light mb-3'>
                Tiệm bánh kết hợp không gian F&B tại Quảng Ngãi
              </p>
              <h2 className='font-serif text-2xl lg:text-3xl font-semibold text-primary leading-snug mb-6 text-balance'>
                Nơi dừng chân ngọt ngào giữa lòng Quảng Ngãi
              </h2>
              <div className='space-y-4 text-sm text-foreground leading-relaxed'>
                <p>
                  Phương Loan Bakery là{' '}
                  <strong>tiệm bánh thủ công tại Quảng Ngãi</strong> được nhiều
                  khách hàng lựa chọn nhờ sự kết hợp hài hòa giữa bánh chất
                  lượng, nước uống đa dạng và{' '}
                  <strong>không gian ngồi lại thoải mái</strong>. Không chỉ là
                  nơi mua bánh mang đi, Phương Loan Bakery còn là điểm hẹn quen
                  thuộc cho gia đình, nhóm bạn hay những buổi gặp gỡ cuối tuần.
                </p>
                <p>
                  Các dòng bánh nổi bật tại Phương Loan Bakery gồm{' '}
                  <strong>bánh nướng phô mai tan chảy – best seller</strong>,
                  bánh cookies đa dạng và bánh lạnh nhẹ nhàng như su kem,
                  tiramisu, panna cotta. Bên cạnh đó, menu{' '}
                  <strong>nước uống dùng tại chỗ</strong> giúp trải nghiệm
                  thưởng thức bánh trở nên trọn vẹn và thư giãn hơn.
                </p>
                <p>
                  Nhờ không gian hiện đại, dễ chịu cùng menu phong phú, Phương
                  Loan Bakery dần trở thành{' '}
                  <strong>địa chỉ bánh ngọt đáng ghé tại Quảng Ngãi</strong> phù hợp cho nhiều
                  nhu cầu: ăn nhẹ, trò chuyện, hẹn hò hay đưa trẻ nhỏ đi chơi
                  cuối tuần.
                </p>
              </div>
            </div>
            {/* Image side */}
            <div
              data-home-float
              className='order-1 lg:order-2 relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-2xl shadow-primary/10 ring-1 ring-primary/10'
            >
              <Image
                src='/images/bakery-kitchen.jpg'
                alt='Đội ngũ thợ làm bánh Phương Loan Bakery đang làm việc trong bếp bánh chuyên nghiệp'
                fill
                className='object-cover'
                sizes='(max-width: 1024px) 100vw, 50vw'
              />
            </div>
          </div>
        </section>
    </>
  );
}
