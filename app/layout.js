import localFont from 'next/font/local';
import { contact, questions } from '@/content/site';
import './globals.css';

const hubot = localFont({
  src: '../node_modules/@fontsource-variable/hubot-sans/files/hubot-sans-latin-wdth-normal.woff2',
  weight: '200 900', declarations: [{ prop: 'font-stretch', value: '75% 125%' }], variable: '--font-hubot', display: 'swap',
});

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
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#f1f4f3', colorScheme: 'only light' };

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${site}/#website`, url: site, name: 'Signal Zero', description: 'Integrated AI & Systems Engineering Agency', publisher: { '@id': `${site}/#organization` }, inLanguage: 'en' },
    { '@type': ['Organization', 'ProfessionalService'], '@id': `${site}/#organization`, name: 'Signal Zero', alternateName: 'Signal Zero Technologies', url: site, logo: `${site}/icon-512.png`, image: `${site}/share.png`, description,
      email: contact.email, telephone: contact.phone, priceRange: '$$', currenciesAccepted: 'USD, INR, EUR', founder: { '@id': `${site}/#founder` },
      address: { '@type': 'PostalAddress', streetAddress: 'HITEC City, Madhapur', addressLocality: 'Hyderabad', addressRegion: 'Telangana', postalCode: '500081', addressCountry: 'IN' }, sameAs: [contact.linkedin],
      knowsAbout: ['Artificial Intelligence', 'Generative AI', 'Custom AI Agents', 'Retrieval-Augmented Generation (RAG)', 'Enterprise Data Engineering', 'ETL Automation', 'Apache Kafka', 'Apache Spark', 'FinTech Analytics', 'Machine Learning', 'Predictive Modeling', 'WebGL and 3D Visualizations'] },
    { '@type': 'Person', '@id': `${site}/#founder`, name: 'Eppa Sai Vardhan Reddy', jobTitle: 'Founder & Chief Architect', worksFor: { '@id': `${site}/#organization` }, url: contact.portfolio, image: `${site}/founder.webp`, award: 'NASA Space Settlement Design Contest (World 2nd Prize, 2018)', sameAs: [contact.linkedin, contact.portfolio] },
    { '@type': 'WebPage', '@id': `${site}/#webpage`, url: site, name, description, isPartOf: { '@id': `${site}/#website` }, about: { '@id': `${site}/#organization` }, inLanguage: 'en' },
    { '@type': 'FAQPage', '@id': `${site}/#faq`, mainEntity: questions.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={hubot.variable}>
      <body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} /></body>
    </html>
  );
}
