import Plain from '@/components/Plain';
import { contact } from '@/content/site';
export const metadata = { title: 'Impressum', alternates: { canonical: '/impressum' } };
export default function Impressum() {
  return (
    <Plain title="Impressum">
      <h2>Company</h2><p>Signal Zero<br />AI and data engineering, consulting and development</p>
      <h2>Founder and owner</h2><p>Eppa Sai Vardhan Reddy</p>
      <h2>Address</h2><p>{contact.address}<br />Telangana, India</p>
      <h2>Contact</h2><p><a href={`mailto:${contact.email}`}>{contact.email}</a><br /><a href={`tel:${contact.phone.replace(/ /g, '')}`}>{contact.phone}</a></p>
    </Plain>
  );
}
