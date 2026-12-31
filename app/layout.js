import localFont from 'next/font/local';
import { contact, questions } from '@/content/site';
import './globals.css';

// Anek, by Ek Type in Mumbai. One family draws both the Latin letters and the Telugu name (SIL Open Font License, see app/fonts/OFL.txt).
const anek = localFont({ src: './fonts/anek-latin.woff2', weight: '400 800', declarations: [{ prop: 'font-stretch', value: '75% 100%' }], variable: '--font-anek', display: 'swap' });
const rupee = localFont({ src: './fonts/anek-rupee.woff2', weight: '100 800', variable: '--font-rupee', display: 'swap', preload: false, adjustFontFallback: false, declarations: [{ prop: 'unicode-range', value: 'U+20B9' }] });
const telugu = localFont({ src: './fonts/anek-telugu-name.woff2', weight: '800', variable: '--font-telugu', display: 'swap', preload: false, adjustFontFallback: false });

const site = 'https://wearesignalzero.tech', name = 'Signal Zero | Integrated AI & Systems Engineering Agency';
const description = 'Signal Zero is an integrated AI & systems engineering agency. We architect custom AI agents, enterprise RAG pipelines, real-time data, and fintech platforms.';
const share = { url: '/share.png', width: 1200, height: 630, alt: 'Signal Zero. AI, data and web software, built from zero.' };

export const metadata = {
  metadataBase: new URL(site), title: { default: name, template: '%s | Signal Zero' }, description,
  authors: [{ name: 'Eppa Sai Vardhan Reddy', url: contact.linkedin }], creator: 'Signal Zero', publisher: 'Signal Zero',
  formatDetection: { email: false, address: false, telephone: false }, alternates: { canonical: '/' },
  openGraph: { title: name, description, url: site, siteName: 'Signal Zero', images: [share], locale: 'en_US', type: 'website' },
  twitter: { card: 'summary_large_image', title: name, description, images: [share.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 } },
  verification: { google: 'wTTahPudOh-Z405wtC4NuMnGLQgMoXni9z2cY9f0dgo' },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b0e28', colorScheme: 'dark' };

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${site}/#website`, url: site, name: 'Signal Zero', description: 'Integrated AI & Systems Engineering Agency', publisher: { '@id': `${site}/#organization` }, inLanguage: 'en' },
    { '@type': ['Organization', 'ProfessionalService'], '@id': `${site}/#organization`, name: 'Signal Zero', alternateName: 'Signal Zero Technologies', url: site, logo: `${site}/icon-512.png`, image: `${site}/share.png`, description,
      email: contact.email, telephone: contact.phone, priceRange: '$$', currenciesAccepted: 'USD, INR, EUR', founder: { '@id': `${site}/#founder` },
      address: { '@type': 'PostalAddress', streetAddress: 'HITEC City, Madhapur', addressLocality: 'Hyderabad', addressRegion: 'Telangana', postalCode: '500081', addressCountry: 'IN' }, sameAs: [contact.linkedin],
      knowsAbout: ['Artificial Intelligence', 'Generative AI', 'Custom AI Agents', 'Retrieval-Augmented Generation (RAG)', 'Enterprise Data Engineering', 'ETL Automation', 'Apache Kafka', 'Apache Spark', 'FinTech Analytics', 'Machine Learning', 'Predictive Modeling', 'WebGL and 3D Visualizations'] },
    { '@type': 'Person', '@id': `${site}/#founder`, name: 'Eppa Sai Vardhan Reddy', jobTitle: 'Founder & Chief Architect', worksFor: { '@id': `${site}/#organization` }, url: contact.portfolio, image: `${site}/photos/founder.webp`, award: 'NASA Space Settlement Design Contest (World 2nd Prize, 2018)', sameAs: [contact.linkedin, contact.portfolio] },
    { '@type': 'WebPage', '@id': `${site}/#webpage`, url: site, name, description, isPartOf: { '@id': `${site}/#website` }, about: { '@id': `${site}/#organization` }, inLanguage: 'en' },
    { '@type': 'FAQPage', '@id': `${site}/#faq`, mainEntity: questions.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
};

// Rooms start dark and light up when the lift arrives. Only where scripts run, and only for people who have not asked for less motion.
const LIGHTS = "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('lights')";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${anek.variable} ${rupee.variable} ${telugu.variable}`} suppressHydrationWarning>
      <body><script dangerouslySetInnerHTML={{ __html: LIGHTS }} />{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} /></body>
    </html>
  );
}
