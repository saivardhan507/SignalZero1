import Plain from '@/components/Plain';
import { contact } from '@/content/site';
export const metadata = { title: 'Privacy policy', alternates: { canonical: '/privacy' } };
export default function Privacy() {
  return (
    <Plain title="Privacy policy">
      <h2>What we collect</h2><p>If you send the enquiry form, we receive what you type: your name, email address, company, website and what you tell us about your project. If you use the assistant, we receive the questions you ask it.</p>
      <h2>What we use it for</h2><p>To answer you, and to prepare a proposal if you want one. We don’t sell it, and we don’t use it for advertising.</p>
      <h2>Who else handles it</h2><p>Vercel hosts this website. Supabase stores enquiries and assistant questions. Google sends our email (Gmail) and answers assistant questions (Gemini). Each works under its own privacy policy.</p>
      <h2>Cookies</h2><p>This site sets no cookies and uses no analytics or advertising trackers. While you fill in the form, your browser keeps your answers on your own device until you close the tab, so a refresh doesn’t lose them.</p>
      <h2>How long we keep it</h2><p>Only as long as we need it for the reasons above.</p>
      <h2>Your rights</h2><p>You can ask to see, correct, move, restrict or delete what we hold about you, including under the GDPR. Email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
      <h2>Who we are</h2><p>Signal Zero, {contact.address}, India. Our full details are in the <a href="/impressum">Impressum</a>.</p>
    </Plain>
  );
}
