import HomeScreen from '@/components/screens/HomeScreen';
import { safeJsonLdString } from '@/lib/json-ld';
import { SHOP_PHONE } from '@/lib/shop-contact';

const siteUrl = (
  process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
).replace(/\/$/, '');

const homeJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    '@id': `${siteUrl}/#bakery`,
    name: 'Phương Loan Bakery',
    url: siteUrl,
    image: `${siteUrl}/opengraph-image`,
    telephone: SHOP_PHONE.tel,
    servesCuisine: 'Bánh kem, bánh ngọt',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'ĐT624, TT. Chợ Chùa, Nghĩa Hành',
      addressRegion: 'Quảng Ngãi',
      addressCountry: 'VN',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: 'Phương Loan Bakery',
    url: siteUrl,
    inLanguage: 'vi-VN',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  },
];

export default function HomePage() {
  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: safeJsonLdString(homeJsonLd) }}
      />
      <HomeScreen />
    </>
  );
}
