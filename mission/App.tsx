import type { ReactNode } from 'react';
import { edition, localDate, localTime, MISSION_HOURS, orderedActivities, registrationLink, registrationStatus } from './event';
import { MissionClock } from './MissionClock';
import { MobileNav } from './MobileNav';
import { Intro } from './Intro';
import { ScrollFilm } from './ScrollFilm';
import { MissionVisual } from './MissionVisual';
import { ArchivePhoto } from './ArchivePhoto';
import { missionLinks } from './navigation';

const mark = '/mission/official-mark.png';
const wordmark = '/mission/wordmark.svg';

function Arrow({ down = false }: { readonly down?: boolean }) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" className={down ? 'down' : undefined}>
    <path d="M5 12h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
  </svg>;
}
export function Header() {
  return <header className="site-header">
    <div className="wrap header-inner">
      <a href="/" className="brand" aria-label="HackNSUT home"><img src={mark} alt="" width="40" height="40" /><span>HACKNSUT<strong>MISSION CONTROL</strong></span></a>
      <nav aria-label="Main navigation" className="desktop-nav">{missionLinks.map(([name, href]) => <a key={href} href={href}>{name}</a>)}</nav>
      <a className="button button-nav" href="/register">{registrationLink ? 'Register' : 'Registration'} <Arrow /></a>
      <MobileNav />
    </div>
  </header>;
}
export function Footer() {
  return <footer className="site-footer" id="footer"><div className="wrap footer-inner">
    <a className="footer-brand" href="/"><img src={mark} width="48" height="48" alt="" /> HackNSUT ’27</a>
    <p>Organized by IEEE NSUT<br />Part of TechWeek ’27</p>
    <nav aria-label="Footer"><a href="/rules">Rules</a><a href="/team">Organizers</a><a href="/privacy">Privacy</a></nav>
  </div></footer>;
}
function Hero() {
  return <section className="hero-flight" aria-labelledby="event-title">
    <div className="hero">
      <div className="hero-art" aria-hidden="true">
        <div className="hero-viewport">
          <picture>
            <source media="(max-width: 650px)" srcSet="/mission/aurora-orbit-mobile.webp" />
            <img className="hero-poster" src="/mission/aurora-orbit.webp" width="1440" height="810" alt="" fetchPriority="high" />
          </picture>
          <ScrollFilm src="/mission/aurora-orbit.mp4" placement="hero" />
        </div>
      </div>
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="organizer">IEEE NSUT presents</p>
          <h1 id="event-title"><img src={wordmark} alt="HackNSUT ’27" width="877" height="104" /></h1>
          <p className="hero-title">Mission<br />Control<span>.</span></p>
          <p className="hero-description">Build a working prototype with your team in {MISSION_HOURS} hours.</p>
          <div className="actions">
            {registrationLink ? <a className="button button-primary" href="/register">Apply to HackNSUT <Arrow /></a>
              : <a className="button button-primary" href="#schedule">Explore schedule <Arrow down /></a>}
            <a className="button button-text" href="/rules">Rules and eligibility <Arrow /></a>
          </div>
        </div>
        <dl className="hero-facts">
          <div><dt>TechWeek days 4 and 5</dt><dd>Aurora <Arrow /> Zenith</dd></div>
          <div><dt>Applications</dt><dd>{registrationStatus}</dd></div>
        </dl>
      </div>
    </div>
  </section>;
}
const journeySteps = [
  { id: 'assemble', title: 'Assemble your crew', description: 'Bring a team and an idea. Use the opening briefing to get oriented before the build window begins.' },
  { id: 'build', title: 'Build your prototype', description: 'Turn your idea into something that works. The 24-hour build window starts on Aurora and carries into Zenith.' },
  { id: 'test', title: 'Test and prepare to submit', description: 'Use the final build hours to test your project and prepare it for submission. Demo and judging details will be announced.' },
] as const;

function About() {
  return <section id="about" tabIndex={-1} className="section wrap about" aria-labelledby="about-title">
    <div className="about-copy">
      <h2 id="about-title">From idea<br />to prototype.</h2>
      <p>HackNSUT is IEEE NSUT’s flagship hackathon. Get a crew together, choose a problem you want to solve, and make a first version you can demo.</p>
      {edition.hackingWindow.status === 'confirmed' && <MissionClock />}
      <a className="button button-text section-link" href="#journey">Follow the mission journey <Arrow down /></a>
    </div>
    <figure className="about-photo">
      <img src="/mission/crew-at-work-1200.webp" srcSet="/mission/crew-at-work-640.webp 640w, /mission/crew-at-work-1200.webp 1200w"
        sizes="(max-width: 900px) 92vw, 47vw" width="1200" height="900" alt="Participants gathered around laptops during an earlier HackNSUT" loading="lazy" decoding="async" />
      <figcaption>HackNSUT 2.0 archive</figcaption>
    </figure>
  </section>;
}
function Journey() {
  return <section id="journey" tabIndex={-1} className="journey section" aria-labelledby="journey-title">
    <div className="wrap">
      <div className="section-head"><h2 id="journey-title">The mission journey.</h2><p>What a crew does during the 24-hour hackathon. The official format and rules will be announced.</p></div>
      <div className="journey-path">
        <MissionVisual scene="build-bay" />
        <ol className="trajectory">{journeySteps.map(step => <li key={step.id} data-step={step.id}>
          <h3>{step.title}</h3><p>{step.description}</p>
        </li>)}</ol>
      </div>
      <a className="button button-text section-link" href="#schedule">See the full mission timeline <Arrow down /></a>
    </div>
  </section>;
}
function Schedule() {
  const hasConfirmedTimes = edition.activities.some(activity => activity.timing.status === 'confirmed');
  return <section id="schedule" tabIndex={-1} className="section wrap schedule" aria-labelledby="schedule-title">
    <div className="section-head"><h2 id="schedule-title">Mission timeline.</h2><p>{hasConfirmedTimes
      ? 'All published times are in India Standard Time.'
      : 'Proposed agenda. Dates and exact times will be announced in India Standard Time.'}</p></div>
    <nav className="schedule-route" aria-label="Jump to a mission day">
        {edition.days.map(day => <a key={day.day} href={`#${day.world.toLowerCase()}`}>
          <span className="data">Day {day.day}</span><strong>{day.world}</strong>
        </a>)}
        <p className="schedule-route-window"><span className="data">{MISSION_HOURS}h<span className="schedule-route-label"> build window</span></span></p>
    </nav>
    <div className="timeline">{edition.days.map(day => {
      const activities = orderedActivities(day.day, edition.activities);
      return <article id={day.world.toLowerCase()} tabIndex={-1} className="timeline-day" data-day={day.day} key={day.day}>
        <div className="world">
          <img src={day.image} alt="" width="1280" height="800" loading="lazy" decoding="async" />
          <div className="world-title"><p>TechWeek Day {day.day}</p><h3>{day.world}</h3><p>{day.title}</p>
            {day.date.status === 'confirmed' && <time dateTime={day.date.value}>{localDate.format(new Date(day.date.value))}</time>}
          </div>
        </div>
        <ol aria-label={`${day.world} schedule`}>
          {activities.map(activity => <li key={activity.id} data-category={activity.category} data-has-time-column={hasConfirmedTimes || undefined}>
            {activity.timing.status === 'confirmed'
              ? <span className="data"><time dateTime={activity.timing.value.startsAt}>{localTime.format(new Date(activity.timing.value.startsAt))}</time>{activity.timing.value.endsAt && <> to <time dateTime={activity.timing.value.endsAt}>{localTime.format(new Date(activity.timing.value.endsAt))}</time></>}</span>
              : hasConfirmedTimes ? <span className="data">Time pending</span> : null}
            <div><h4>{activity.title}</h4><p>{activity.description}</p>{activity.location && <p>{activity.location}</p>}</div>
          </li>)}
        </ol>
      </article>;
    })}</div>
    <div className="schedule-flight"><MissionVisual scene="observation" /></div>
    <a className="button button-text section-link" href="#tracks">Explore tracks and prizes <Arrow down /></a>
  </section>;
}
function Announcements() {
  return <section className="section wrap announcements" id="tracks" tabIndex={-1} aria-labelledby="tracks-title">
    <div className="section-head"><h2 id="tracks-title">Tracks &amp; prizes.</h2></div>
    <div className="announcements-content">
    <div className="announcements-copy">
    <dl className="announcements-list">
      <div><dt>Challenge tracks</dt><dd>{edition.tracks.status === 'pending' ? <><span className="data announcement-status">To be announced</span><p>Problem statements and track eligibility will appear here once confirmed.</p></> : <ul>{edition.tracks.value.map(track => <li key={track.title}>
        <strong>{track.title}</strong><p>{track.description}</p>
        {track.eligibility && <p>{track.eligibility}</p>}{track.partner && <p>Partner: {track.partner}</p>}
        {track.problemStatements && <ul>{track.problemStatements.map(statement => <li key={statement}>{statement}</li>)}</ul>}
      </li>)}</ul>}</dd></div>
      <div id="prizes"><dt>Prizes and awards</dt><dd>{edition.prizes.status === 'pending' ? <><span className="data announcement-status">To be announced</span><p>Prize categories and award details will appear here once confirmed.</p></> : <ul>{edition.prizes.value.map(prize => <li key={prize}>{prize}</li>)}</ul>}</dd></div>
    </dl>
    <a className="button button-text section-link" href="/rules">Read rules and eligibility <Arrow /></a>
    </div>
    <MissionVisual scene="review-deck" />
    </div>
  </section>;
}
function Archive() {
  return <section className="archive section wrap" id="gallery">
    <div className="section-head"><h2>Previous editions.</h2><p>Photographs from the original HackNSUT 2.0 gallery.</p></div>
    <div className="archive-grid">
      <ArchivePhoto />
      <img src="/mission/gallery-2.webp" width="740" height="520" alt="A group at the previous HackNSUT venue" loading="lazy" decoding="async" />
    </div>
  </section>;
}
const questions = [
  ['What is HackNSUT?', 'HackNSUT is a 24-hour hackathon organized by IEEE NSUT as part of TechWeek ’27.'],
  ['When does the hackathon take place?', 'The build window spans TechWeek Days 4 and 5, Aurora and Zenith. Calendar dates and start and end times will be announced.'],
  ['Who can participate, and how large can teams be?', 'Eligibility and team size will be announced with the official rules.'],
  ['Is there a registration fee?', 'Fee details will be announced with the registration information.'],
  ['How do submission and judging work?', 'Submission instructions, judging criteria and demo requirements will be announced.'],
  ['Will equipment or accommodation be provided?', 'Equipment and accommodation information will be announced if applicable.'],
] as const;
function FAQ() {
  return <section id="faq" tabIndex={-1} className="section wrap faq"><h2>Before you launch.</h2>
    <div>{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
  </section>;
}
export function Home() {
  return <><Hero /><About /><Journey /><Schedule /><Announcements /><Archive /><FAQ />
    <section className="final-call section"><MissionVisual scene="corridor" /><div className="wrap">
      <div><h2>Ready for the mission?</h2><p>{registrationStatus}. Check application details and eligibility here.</p></div>
      <div className="actions">
        <a className="button button-primary" href="/register">Registration status <Arrow /></a>
        <a className="button button-text" href="/rules">Rules and eligibility <Arrow /></a>
      </div>
    </div></section>
    <Intro />
  </>;
}

function InfoPage({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return <section className="info-page wrap">
    <a className="back-link" href="/">Back to Mission Control</a>
    <h1>{title}</h1><div className="info-body">{children}</div>
  </section>;
}
function RegistrationPage() {
  return <InfoPage title="Registration">
    <div className="registration-layout">
      <div className="status-panel">
        <p className="status-label">HackNSUT ’27 applications</p><h2>{registrationStatus}.</h2>
        {registrationLink && edition.registration.status === 'open' ? <>
          <p>{edition.registration.rules}</p><div className="actions"><a href={registrationLink} className="button button-primary">Continue to application <Arrow /></a>
          <a href={edition.registration.privacyUrl} className="button button-text">Application privacy</a></div>
        </> : <p>{edition.registration.status === 'completed' ? 'The application window has ended.' : 'The opening date, eligibility and team requirements will be announced before applications open.'}</p>}
        <div className="actions"><a href="/rules" className="button button-primary">Rules and eligibility <Arrow /></a><a href="/#schedule" className="button button-text">Explore schedule</a></div>
      </div>
      <aside className="registration-summary" aria-label="Event summary">
        <img src="/mission/zenith.avif" alt="" width="1280" height="800" decoding="async"/>
        <p className="data">TechWeek Days 4 and 5</p><h2>24 hours.<br/>One mission.</h2><p>Aurora to Zenith</p>
      </aside>
    </div>
  </InfoPage>;
}
export function OtherPage({ path }: { readonly path: string }) {
  if (path === '/register') return <RegistrationPage />;
  if (path === '/rules') return <InfoPage title="Rules and eligibility">
    <p>Eligibility, team size, fees, conduct rules, submission requirements and judging criteria for HackNSUT ’27 will be announced before applications open.</p>
    {registrationLink && edition.registration.status === 'open' && <p>{edition.registration.rules}</p>}
    <a className="button button-primary" href="/register">Registration status <Arrow /></a>
  </InfoPage>;
  if (path === '/team') return <InfoPage title="The organizers">
    <p>HackNSUT is organized by IEEE NSUT as part of TechWeek ’27. The 2027 organizing roster and event contact channels will be announced.</p>
    <a className="button button-primary" href="/#gallery">See previous editions <Arrow /></a>
  </InfoPage>;
  if (path === '/privacy') return <InfoPage title="Privacy">
    <p>Mission Control is an informational website. It does not request participant details while registration is closed. A session preference prevents the opening animation from replaying on each visit.</p>
    <p>Application privacy details will be published alongside the application link before registration opens.</p>
  </InfoPage>;
  return <InfoPage title="Page not found"><p>This destination is unavailable.</p><a className="button button-primary" href="/">Return home <Arrow /></a></InfoPage>;
}
