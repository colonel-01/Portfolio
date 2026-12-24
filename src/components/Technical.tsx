import { lazy, useState } from 'react'
import {
  Braces,
  CodeXml,
  Network,
  Cpu,
  Database,
  Wrench,
  GitBranch,
  FileText,
  Terminal,
  Layers,
  Code,
  Workflow,
  Atom,
  Binary,
  Monitor,
  PenTool,
  Server,
} from 'lucide-react'
import { useSkillLayout } from '../hooks/useSkillLayout'
import { skills } from '../profile'
import { NearArt } from './NearArt'
import { search, walls, route } from '../effects/algorithms'
import { AlgorithmStream } from './AlgorithmStream'
import Dashboard from './Dashboard'
import './technical.css'

const Laptop = lazy(() => import('./Laptop').then((m) => ({ default: m.Laptop })))
const examples = [
  'int square(int x) {\n  return x * x;\n}',
  'auto square(int x) {\n  return x * x;\n}',
  'def square(x):\n    return x * x',
  'const square = x => x * x;',
  'SELECT x * x AS square\nFROM numbers;',
]
function Languages() {
  const [selected, choose] = useState(1)
  return (
    <div className="syntax">
      <div className="syntax-picker" role="group" aria-label="Language examples">
        {skills[0][1].map((name, i) => (
          <button key={name} aria-pressed={selected === i} onClick={() => choose(i)}>
            {name}
          </button>
        ))}
      </div>
      <div key={selected} className="syntax-example" aria-live="polite">
        <pre>
          {examples[selected].split('\n').map((line, i) => (
            <span key={i}>
              <code style={{ animationDelay: i * 80 + 'ms' }}>{line}</code>
            </span>
          ))}
        </pre>
        <div className="evaluate">
          7 <span>×</span> 7 <span>=</span> <strong>49</strong>
        </div>
      </div>
    </div>
  )
}

function Pathfinder() {
  const [step, seek] = useState(search.length + route.length)
  const path = route.slice(0, Math.max(0, step - search.length))
  return (
    <div className="pathfinder">
      <div className="maze" aria-hidden="true">
        {Array.from({ length: 60 }, (_, i) => (
          <span
            key={i}
            className={
              walls.has(i)
                ? 'wall'
                : path.includes(i)
                  ? 'path'
                  : search.slice(0, step).includes(i)
                    ? 'seen'
                    : ''
            }
            style={{ transitionDelay: (search.indexOf(i) + 1) * 0.012 + 's' }}
          >
            {i === 0 ? 'A' : i === 59 ? 'B' : walls.has(i) ? '×' : ''}
          </span>
        ))}
      </div>
      <label>
        Explore the grid{' '}
        <output>
          {path.length === route.length
            ? route.length - 1 + ' steps from A to B'
            : Math.min(search.length, step) + ' cells discovered'}
        </output>
        <input
          type="range"
          min="1"
          max={search.length + route.length}
          value={step}
          onChange={(e) => seek(+e.target.value)}
        />
      </label>
    </div>
  )
}

const icons = [Braces, CodeXml, Network, Database, Cpu, Wrench]
const marks: Record<string, typeof Braces> = {
  React: Atom,
  Git: GitBranch,
  GitHub: GitBranch,
  SQL: Database,
  HTML: Code,
  Linux: Terminal,
  Flask: Server,
  PyMuPDF: FileText,
  LangGraph: Workflow,
  Embeddings: Binary,
  Figma: PenTool,
  'VS Code': Monitor,
  'Operating systems': Layers,
}
const labels = skills
  .flatMap(([category, names], group) => names.map((name, i) => ({ category, group, name, i })))
  .sort((a, b) => a.i - b.i || a.group - b.group)
const lead = new Set(['C++', 'Python', 'React', 'SQL', 'Git', 'JavaScript', 'RAG', 'Linux', 'FastAPI'])
function SkillCanvas() {
  const { field, reset } = useSkillLayout()

  return (
    <article id="toolkit">
      <div className="canvas-heading chapter-inner">
        <p className="eyebrow">Inside the toolkit</p>
        <h3>Technical skills</h3>
        <div className="canvas-controls">
          <span className="instructions">Drag a skill or focus it and use the arrow keys.</span>
          <span className="compact-hint">Select a skill to see its category.</span>
          <button onClick={() => reset.current()}>Reset layout</button>
        </div>
        <div className="skill-key">
          {skills.map(([category], i) => (
            <span key={category} data-group={i}>
              {category}
            </span>
          ))}
        </div>
      </div>
      <div className="skill-field" ref={field}>
        {labels.map(({ name, group, category }, i) => {
          const Icon = marks[name] ?? icons[group]
          return (
            <button
              key={name}
              className="skill-piece"
              data-group={group}
              data-lead={lead.has(name)}
              aria-label={name + ', ' + category}
              data-category={category}
              onClick={(e) => e.currentTarget.focus({ preventScroll: true })}
            >
              <span className="skill-flight">
                <span
                  className="skill-face"
                  style={{ rotate: [-1.4, 1.8, -0.6, 1, 0.3, -1.9, 1.2][i % 7] + 'deg' }}
                >
                  <Icon aria-hidden="true" />
                  <span>{name}</span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </article>
  )
}

export function Technical() {
  return (
    <section className="chapter skills" id="skills" data-nav>
      <div className="tech-intro chapter-inner">
        <p className="eyebrow">02 / Skills</p>
        <h2>Technical toolkit</h2>
      </div>
      <AlgorithmStream />
      <nav className="chapter-links chapter-inner" aria-label="Jump to a technical chapter">
        <a href="#toolkit">Explore skills ↓</a>
        <a href="#leetcode">LeetCode ↓</a>
        <a href="#codeforces">Codeforces ↓</a>
      </nav>
      <div className="machine-track">
        <div className="machine-theatre">
          <p className="machine-caption">
            Inside the toolkit<span>Scroll to open ↓</span>
          </p>
          <NearArt laptop>
            <Laptop />
          </NearArt>
        </div>
      </div>
      <SkillCanvas />
      <div className="labs chapter-inner">
        <details>
          <summary>One operation, five languages</summary>
          <Languages />
        </details>
        <details>
          <summary>Explore breadth first search</summary>
          <Pathfinder />
        </details>
      </div>
      <Dashboard platform="leetcode" />
      <Dashboard platform="codeforces" />
    </section>
  )
}
