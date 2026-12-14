import { Clock, MapPin, Sparkles } from 'lucide-react';

export const visitMoods = [
  {
    title: 'Bánh kem cho ngày đặc biệt',
    description:
      'Chọn mẫu bánh nhanh cho sinh nhật, kỷ niệm, tiệc gia đình và những lời chúc cần đẹp mắt.',
    href: '/store',
    image: '/images/cake-detail.jpg',
    cta: 'Đặt bánh tiệc',
  },
  {
    title: 'Ngồi lại cuối tuần',
    description:
      'Không gian ấm, bánh nướng thơm và đồ uống dùng tại chỗ cho một buổi hẹn nhẹ nhàng.',
    href: '/store',
    image: '/images/bakery-kitchen.jpg',
    cta: 'Xem cửa hàng',
  },
  {
    title: 'Món ngọt mang về',
    description:
      'Cookies, bánh lạnh và set quà nhỏ gọn cho văn phòng, bạn bè hoặc bữa trà chiều.',
    href: '/search',
    image: '/images/cake-2.jpg',
    cta: 'Tìm món phù hợp',
  },
];

export const homeHighlights = [
  {
    icon: Sparkles,
    label: 'Bánh mới mỗi ngày',
    value: 'Làm trong ngày',
  },
  {
    icon: MapPin,
    label: 'Ghé cửa hàng tại Quảng Ngãi',
    value: 'Mở cửa mỗi ngày',
  },
  {
    icon: Clock,
    label: 'Nhanh cho dịp gấp',
    value: 'Đặt và lấy gọn',
  },
];

export const storyChapters = [
  {
    kicker: '01 / Buổi sáng',
    title: 'Mẻ bánh đầu tiên bắt đầu trước khi phố thức dậy',
    description:
      'Bơ, phô mai và lớp vỏ nướng được chuẩn bị theo từng mẻ nhỏ để bánh lên kệ vẫn còn hương thơm mới.',
    image: '/images/bakery-kitchen.jpg',
    stat: '06:30',
    statLabel: 'bếp bắt đầu nóng',
  },
  {
    kicker: '02 / Quầy bánh',
    title: 'Mỗi vị bánh là một lý do để dừng lại lâu hơn',
    description:
      'Từ bánh nướng phô mai tan chảy đến cookies bơ giòn, từng nhóm sản phẩm được sắp như một hành trình chọn món.',
    image: '/images/cake-1.jpg',
    stat: '120+',
    statLabel: 'lựa chọn mỗi ngày',
  },
  {
    kicker: '03 / Khoảnh khắc',
    title: 'Mang về một hộp bánh, hoặc ở lại cho một cuộc hẹn',
    description:
      'Phương Loan Bakery không chỉ để mua nhanh. Không gian ngồi lại giúp khách biến một món ngọt thành một buổi gặp đáng nhớ.',
    image: '/images/hero-cake.jpg',
    stat: '1.000+',
    statLabel: 'khách ghé thăm mỗi ngày',
  },
];
