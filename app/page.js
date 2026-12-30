import ZeroField from '@/components/ZeroField';
import NoiseLine from '@/components/NoiseLine';
import Logo from '@/components/Logo';
import ModelStage from '@/components/ModelStage';
import AskBox from '@/components/AskBox';
import EnquiryForm from '@/components/EnquiryForm';
import { about, contact, founder, hero, nav, process, questions, services, start, work } from '@/content/site';

export default function Home() {
  return (
    <>
      <a className="skip" href="#services">Skip to services</a>
      <ZeroField />
      <main>
        <section className="hero" id="top" data-field="zero">
          <header className="top">
            <a className="brand wide" href="#top"><Logo />Signal Zero</a>
            <nav aria-label="Sections">{nav.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav>
            <a className="button" href="#discovery">Start a project</a>
          </header>
          <div data-words><h1>{hero.title}</h1><div><p>{hero.text}</p><a className="link" href="#case-studies">See the work</a></div></div>
        </section>

        <section className="solid about" id="about" data-field="agents"><h2>{about.title}</h2><p>{about.text}</p></section>

        <section id="services" aria-label="Services">
          {services.map(s => <article key={s.id} id={s.id} className="service" data-field={s.id}><div className="sheet"><h3>{s.title}</h3><p>{s.text}</p><p className="tools">Built with {s.tools}.</p></div></article>)}
          <ul className="names">{services.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.short}</a></li>)}</ul>
        </section>

        <section className="solid work" id="case-studies">
          <h2>{work.title}</h2>
          <article className="feature"><ModelStage models={work.feature.models} /><div><h3>{work.feature.title}</h3><p>{work.feature.text}</p></div></article>
          {work.live.length > 0 && <div className="live">{work.live.map(s => <a key={s.url} href={s.url} target="_blank" rel="noopener"><img src={s.image} alt={`The ${s.name} website`} width="1400" height="875" loading="lazy" /><h3>{s.name}</h3><p>{s.text}</p></a>)}</div>}
          {work.projects.map(p => <details key={p.title} className="row"><summary><h3>{p.title}</h3><p>{p.text}</p><strong><b className="wide">{p.number}</b> {p.means}</strong></summary><div><p>{p.problem}</p><p>{p.answer}</p><p className="tools">Built with {p.tools}.</p></div></details>)}
        </section>

        <section className="solid process" id="process"><h2>{process.title}</h2><NoiseLine /><ol>{process.steps.map(([name, text], i) => <li key={name}><b className="wide">{i + 1} {name}</b>{text}</li>)}</ol></section>

        <section className="solid founder" id="founder"><figure><img src={founder.photo} alt="Eppa Sai Vardhan Reddy" width="1200" height="1200" loading="lazy" /></figure><div><h2>{founder.title}</h2><p>{founder.text}</p><p><a className="link" href={contact.portfolio}>See his portfolio</a> <a className="link" href={contact.linkedin}>LinkedIn</a></p></div></section>

        <section className="solid questions" id="faq" data-field="calm"><h2>Questions</h2><div>{questions.map(([q, a], i) => <details key={q} name="faq" open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}<AskBox /></div></section>

        <section className="start" id="discovery" data-field="calm">
          <div className="sheet"><h2>{start.title}</h2><p>{start.text}</p>
            <EnquiryForm />
          </div>
          <div className="window" />
        </section>
      </main>
      <footer data-field="calm"><div><span><a href={`mailto:${contact.email}`}>{contact.email}</a><br /><a href={`tel:${contact.phone.replace(/ /g, '')}`}>{contact.phone}</a></span><span>{contact.address}</span><span><a href={contact.linkedin}>LinkedIn</a><br /><a href="/privacy">Privacy policy</a><br /><a href="/impressum">Impressum</a></span></div><p className="wide" aria-hidden="true">Signal Zero</p></footer>
    </>
  );
}
