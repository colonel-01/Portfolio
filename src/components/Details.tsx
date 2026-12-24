import { lazy, type ReactNode } from 'react'
import { ArrowUp, ArrowUpRight, GraduationCap, Users } from 'lucide-react'
import { profile, achievements, journey, projects } from '../profile'
import { useProjectFold } from '../hooks/useProjectFold'
import { useScrollMarker } from '../hooks/useScrollMarker'
import { NearArt } from './NearArt'
import { Glass } from './Glass'
import './details.css'
import { Technical } from './Technical'
import { portraitProps } from '../portrait'

const ProjectArt = lazy(() => import('./ProjectArt').then(m => ({ default: m.ProjectArt })))

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return <div className="reveal" style={{ transitionDelay: delay + 's' }}>{children}</div>
}

function Heading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Reveal>
      <p className="eyebrow">{label}</p>
      <h2>{children}</h2>
    </Reveal>
  )
}

function Journey() {
  const active = useScrollMarker('[data-milestone]', 0.48)
  return (
    <section className="chapter journey" data-nav id="journey">
      <div className="chapter-inner split">
        <div className="sticky-heading">
          <Heading label="04 / Journey">Education &amp; leadership</Heading>
          <div className="years" role="group" aria-label="Jump to milestone">
            {journey.map((item, i) => (
              <a key={item.title} href={'#milestone-' + i} aria-label={item.date + ': ' + item.title}
                aria-current={(active || 'milestone-0') === 'milestone-' + i ? 'step' : undefined}>
                {item.type === 'Leadership' ? 'Club' : item.date.match(/\d{4}/)?.[0]}
              </a>
            ))}
          </div>
        </div>
        <div className="milestones">
        <div className="timeline-fill" aria-hidden="true" />
        <ol className="timeline">
          {journey.map((item, i) => {
            const id = 'milestone-' + i
            return (
              <li key={id} id={id} data-milestone={item.type}
                data-current={active ? active === id : i === 0}>
                <Reveal>
                  <div className="milestone-meta">
                    {item.type === 'Leadership' ? <Users /> : <GraduationCap />}
                    {item.type}<span>{item.date}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="place">{item.place}</p>
                  {'detail' in item && <p>{item.detail}</p>}
                </Reveal>
              </li>
            )
          })}
        </ol>
        </div>
      </div>
    </section>
  )
}

function Work() {
  const stack = useProjectFold()
  return (
    <section className="chapter work" id="work" data-nav>
      <div className="chapter-inner">
        <Heading label="03 / Projects">Selected <em>work</em></Heading>
        <div className="projects" ref={stack}>
          {projects.map((project,index) => (
            <div className="project-sheet" key={project.id}>
              <article className={'project ' + project.id}>
                <div className="project-visual"><NearArt><ProjectArt project={project.id} /></NearArt></div>
                <div className="project-copy">
                  <p className="eyebrow">0{index+1} / {project.field}</p>
                  <h3><span>{project.name}</span></h3>
                  <p>{project.description}</p>
                  <p>{project.detail}</p>
                  <dl className="outcomes">
                    {project.outcomes.map(([value, label]) => (
                      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                    ))}
                  </dl>
                  <ul className="tech-list">{project.stack.map(item => <li key={item}>{item}</li>)}</ul>
                  <a className="text-link" href={project.source} target="_blank" rel="noopener noreferrer" aria-label={'View ' + project.name + ' on GitHub'}>
                    View on GitHub <ArrowUpRight />
                  </a>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" data-nav className="chapter contact">
      <div className="tide" aria-hidden="true">
        <Glass twist={5} />
      </div>
      <div className="chapter-inner">
        <Heading label="06 / Contact">Let’s build <em>something.</em></Heading>
        <a className="email" href={'mailto:' + profile.email}>{profile.email} <ArrowUpRight /></a>
        <div className="contact-links">
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight /></a>
          <a href={profile.linkedIn} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight /></a>
          <a href={profile.leetcode} target="_blank" rel="noopener noreferrer">LeetCode <ArrowUpRight /></a>
          <a href={profile.codeforces} target="_blank" rel="noopener noreferrer">Codeforces <ArrowUpRight /></a>
        </div>
        <footer>
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <a href="#home">Back to top <ArrowUp /></a>
        </footer>
      </div>
    </section>
  )
}

export function Details() {
  return (
    <>
      <div className="story-track" data-nav id="about">
      <section className="chapter about">
        <div className="chapter-inner story">
          <Reveal>
            <figure>
              <div className="exposure"><img {...portraitProps} loading="lazy" decoding="async" alt="" /></div>
              <figcaption>Shashwat Ranjan <span>Bengaluru, India</span></figcaption>
            </figure>
          </Reveal>
          <div>
          <Heading label="01 / About me">What I look for <em>in a problem</em></Heading>
          <Reveal delay={0.08}>
            <p className="lead">I like building tools that explain how they reached an answer.</p>
            <p>In my machine learning work, that means showing which skills match a job description and which are missing. In C++, it means tracing a network flow back to the packets that formed it.</p>
            <p>I study <strong>machine learning at BMS College of Engineering</strong> and work with the Gradient AI/ML Club. I also solve algorithm problems and compete in coding contests.</p>
            <a className="text-link" href={profile.resume} download>Download résumé <ArrowUpRight /></a>
          </Reveal>
          </div>
        </div>
      </section>
      </div>
      <Technical />
      <Work />
      <Journey />
      <section className="chapter achievements" id="achievements" data-nav>
        <div className="chapter-inner">
          <Heading label="05 / Achievements">Beyond the <em>code</em></Heading>
          <div className="honours">
            {achievements.map(([figure, title, detail]) => (
              <Reveal key={title}>
                <article>
                  <strong>{figure}</strong>
                  <div><h3>{title}</h3><p>{detail}</p></div>
                </article>
              </Reveal>
            ))}
          </div>
          <a className="text-link" href={profile.resume} target="_blank" rel="noopener noreferrer">View résumé <ArrowUpRight /></a>
        </div>
      </section>
      <Contact />
    </>
  )
}
