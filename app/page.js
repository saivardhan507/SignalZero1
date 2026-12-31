import Lift from '@/components/Lift';
import Signals from '@/components/Signals';
import View from '@/components/View';
import Logo from '@/components/Logo';
import ModelStage from '@/components/ModelStage';
import AskBox from '@/components/AskBox';
import EnquiryForm from '@/components/EnquiryForm';
import { about, contact, credits, founder, hero, nav, process, questions, services, start, work } from '@/content/site';

// The page is a building at night. You start on the roof and take the lift down: nine floors, then the street door at zero.
const Sign = ({ n }) => <span className="sign" aria-hidden="true">{n}</span>;

export default function Home() {
  return (
    <>
      <a className="skip" href="#services">Skip to services</a>
      <header className="bar">
        <a className="brand" href="#top"><Logo />Signal Zero</a>
        <nav aria-label="Sections">{nav.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav>
        <a className="button" href="#discovery">Start a project</a>
        <Lift />
      </header>
      <main>
        <section className="hero" id="top" data-floor="R">
          <picture className="sky"><source media="(max-width: 699px)" srcSet="/photos/city-tall.webp" /><img src="/photos/city.webp" alt="Hyderabad at night: a metro train passes over a busy crossing" width="1860" height="1240" fetchPriority="high" /></picture>
          <div className="words"><h1>{hero.title}</h1><div><p>{hero.text}</p><p className="buttons"><a className="button" href="#discovery">Start a project</a><a className="button quiet" href="#case-studies">See the work</a></p></div></div>
          <div className="roof"><img src="/photos/roof-1600.webp" srcSet="/photos/roof-1600.webp 1600w, /photos/roof-2400.webp 2400w" sizes="(max-width: 699px) 155vw, 100vw" alt="The roof of the studio. Two people drink tea under a big lit sign: Signal Zero, in English and in Telugu." width="2400" height="1379" /><Signals /></div>
        </section>

        <section id="services" aria-label="Services">
          {services.map(s => <article key={s.id} id={s.id} className="room" data-floor={s.floor} style={{ '--wall': s.wall, '--ink': s.ink, '--shade': s.ink === '#fff' ? .26 : 0 }}><View name={s.id} alt={s.alt} /><div className="words"><h2>{s.title}</h2><p>{s.text}</p><p className="tools">Built with {s.tools}.</p></div></article>)}
        </section>

        <section className="work" id="case-studies" data-floor="3">
          <Sign n="3" /><h2>{work.title}</h2>
          <article className="feature"><ModelStage models={work.feature.models} /><div><h3>{work.feature.title}</h3><p>{work.feature.text}</p></div></article>
          {work.live.length > 0 && <div className="live">{work.live.map(s => <a key={s.url} href={s.url} target="_blank" rel="noopener"><img src={s.image} alt={`The ${s.name} website`} width="1400" height="875" loading="lazy" /><h3>{s.name}</h3><p>{s.text}</p></a>)}</div>}
          <div className="projects">{work.projects.map(p => <article key={p.title}><img src={`/photos/${p.photo}.webp`} alt={p.alt} width="1000" height="1000" loading="lazy" /><p className="result"><b>{p.number}</b> {p.means}</p><h3>{p.title}</h3><p>{p.text}</p><details><summary>How we did it</summary><p>{p.problem}</p><p>{p.answer}</p><p className="tools">Built with {p.tools}.</p></details></article>)}</div>
        </section>

        <section className="studio" id="about" data-floor="2"><View name="window" alt="Dusk over the towers of HITEC City in Hyderabad, seen from a dark room" /><Sign n="2" /><div className="words"><h2>{about.title}</h2><p>{about.text}</p></div></section>
        <section className="founder" id="founder" data-floor="2"><img src={founder.photo} alt="Eppa Sai Vardhan Reddy" width="1114" height="1128" loading="lazy" /><div><h2>{founder.title}</h2><p>{founder.text}</p><p className="buttons"><a className="button" href={contact.portfolio}>See his portfolio</a><a className="button quiet" href={contact.linkedin}>LinkedIn</a></p></div></section>

        <section className="process" id="process" data-floor="1"><View name="tunnel" alt="A motorcyclist rides out of a dark underpass into the light, on a wet road in Hyderabad" /><Sign n="1" /><h2>{process.title}</h2><ol>{process.steps.map(([name, text], i) => <li key={name}><b>{i + 1}</b><h3>{name}</h3><p>{text}</p></li>)}</ol></section>
        <section className="questions" id="faq" data-floor="1"><h2>Questions</h2><div>{questions.map(([q, a], i) => <details key={q} name="faq" open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}<AskBox /></div></section>

        <section className="start" id="discovery" data-floor="0">
          <div className="street"><View name="street" alt="The street door of the studio, open and lit, under a glowing zero. A client walks in, next to a tea stall and a parked scooter." /><div className="words"><h2>{start.title}</h2><p>{start.text}</p></div></div>
          <div className="desk"><EnquiryForm /><aside><h3>Rather write or call?</h3><p><a href={`mailto:${contact.email}`}>{contact.email}</a><br /><a href={`tel:${contact.phone.replace(/ /g, '')}`}>{contact.phone}</a></p></aside></div>
        </section>
      </main>
      <footer>
        <p className="name" aria-hidden="true">Signal Zero <span lang="te">సిగ్నల్ జీరో</span></p>
        <div><span><a href={`mailto:${contact.email}`}>{contact.email}</a><br /><a href={`tel:${contact.phone.replace(/ /g, '')}`}>{contact.phone}</a></span><span>{contact.address}</span><span><a href={contact.linkedin}>LinkedIn</a><br /><a href="/privacy">Privacy policy</a><br /><a href="/impressum">Impressum</a></span></div>
        <p className="credits">Photos by {credits}, on Pexels. The people in them are not clients.</p>
      </footer>
    </>
  );
}
