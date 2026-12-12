import { useRef, useState } from 'react'
import { Postcard } from '../components/Postcard'
import { mediaUrl, PLACES } from '../data'
import { lessons, type Stop } from '../data/lessons'
import { recordAnswer, type Progress } from '../lib/progress'
import { pronounce, sfx } from '../lib/sound'
import './learn.css'

type Course = NonNullable<Progress['course']>

function start(lesson: number, completed: number[]): Course {
  return { lesson, completed, stop: 0, visited: [0] }
}

function shuffled(length: number) {
  const order = Array.from({ length }, (_, i) => i)
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

function Speaker({ muted = false }) {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9h4l5-4v14l-5-4H3z"/>
    <path d={muted ? 'M16 10l5 5m0-5-5 5' : 'M16 9q3 3 0 6m3-9q6 6 0 12'}/>
  </svg>
}

function Voice({ stop }: { stop: Stop }) {
  return <button className="voice" aria-label={`Hear ${stop.name} in Korean`}
    onClick={() => pronounce(stop.place.id)}><Speaker /></button>
}

function Locator({ stop, hidden }: { stop: Stop; hidden: boolean }) {
  const [origin, setOrigin] = useState<string>()
  return <button className="locator-button" aria-pressed={!!origin}
    aria-label={origin ? 'Zoom out' : 'Zoom in on the map'}
    onClick={event => {
      const box = event.currentTarget.getBoundingClientRect()
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      const onMap = event.detail && event.target instanceof HTMLImageElement
      setOrigin(origin ? undefined : onMap ? `${x}px ${y}px` : 'center')
    }}>
    <img className="locator" src={mediaUrl(stop.place.image)}
      style={origin ? { transformOrigin: origin, transform: 'scale(2.5)' } : undefined}
      alt={hidden ? 'Identify the highlighted location' : stop.name}/>
    <span aria-hidden="true">{origin ? '−' : '+'}</span>
  </button>
}

const terrain = PLACES.find(p => p.english === 'Han River')!

function TripMap({ active, hidden, pick, locked }: {
  active: number | null
  hidden: boolean
  pick: (i: number) => void
  locked: boolean
}) {
  return <div className="trip">
    <img className="terrain" src={mediaUrl(terrain.image)}
      alt="South Korea with the Han River marked in blue"/>
    <span className="ocean west">Yellow Sea</span>
    <span className="ocean east">East Sea</span>
    <svg className="route" viewBox="0 0 640 598" aria-hidden="true">
      <path d="M250 139Q430 186 465 376Q407 537 207 560" fill="none"
        stroke="#234b59" strokeWidth="3" strokeDasharray="5 8" strokeLinecap="round"/>
    </svg>
    {lessons[0].stops.map((stop, i) =>
      <button key={stop.name} disabled={locked}
        className={`pin pin${i} ${active === i ? 'current' : ''}`}
        aria-label={hidden ? `Map point ${i+1}` : stop.name}
        onClick={() => pick(i)}>
        <b>{hidden ? i + 1 : ''}</b>
        {!hidden && <span>{stop.name}</span>}
      </button>
    )}
  </div>
}

export function Learn({ progress, update, onPractice, onAtlas, onCredits }: {
  progress: Progress
  update: (fn: (p: Progress) => void) => void
  onPractice: () => void
  onAtlas: () => void
  onCredits: () => void
}) {
  const catalog = useRef<HTMLDialogElement>(null)
  const course = progress.course ?? start(0, [])
  const { lesson, visited, queue, completed } = course
  const { title, stops } = lessons[lesson]
  const [answer, setAnswer] = useState<number>()
  const [compare, setCompare] = useState<number>()
  const [hint, setHint] = useState(false)
  const done = queue?.length === 0
  const recall = !!queue && !done
  const index = queue?.[0] ?? course.stop
  const stop = stops[index]
  const mapped = stops[compare ?? index]
  const trip = lesson === 0
  const answered = answer !== undefined
  const correct = answer === index
  const next = stops.findIndex((_, i) => !visited.includes(i))
  const nextLesson = lessons.findIndex((_, i) => i > lesson && !completed.includes(i))
  const destination = nextLesson < 0 ? lessons.findIndex((_, i) => !completed.includes(i)) : nextLesson

  function move(state: Course, credit?: number) {
    update(p => {
      p.course = state
      if (credit !== undefined) recordAnswer(p, credit, true, 10, 'lesson')
    })
    if (window.scrollY > 0) window.scrollTo(0, 0)
    setCompare(undefined)
    setAnswer(undefined)
    setHint(false)
    if (state.queue?.length === 0) sfx.finish()
    else sfx.click()
  }

  function visit(i: number) {
    move({ ...course, stop: i, visited: visited.includes(i) ? visited : [...visited, i] })
  }

  function choose(i: number) {
    if (!recall) return visit(i)
    if (answered) return
    setAnswer(i)
    if (i === index) sfx.correct()
    else sfx.click()
  }

  function advance() {
    if (!queue) {
      if (next >= 0) visit(next)
      else move({ ...course, queue: shuffled(stops.length) })
      return
    }
    // A hint or a mix-up sends this place to the end for unaided recall.
    const remaining = queue.slice(1)
    const learned = correct && !hint
    if (!learned) remaining.push(index)
    const finished = !remaining.length && !completed.includes(lesson)
    move({ ...course, queue: remaining, completed: finished ? [...completed, lesson] : completed },
      learned ? stop.place.id : undefined)
  }

  function openLesson(i: number) {
    catalog.current?.close()
    move(start(i, completed))
  }

  return <main className="guide">
    <header className="guide-head">
      <div className="guide-brand">
        <svg width="43" height="40" viewBox="0 0 50 44" aria-hidden="true">
          <circle cx="32" cy="13" r="10" fill="#e5613f"/>
          <path fill="#235652" d="M0 36 18 6l12 20 5-8 15 18z"/>
          <path fill="#fff8e9" d="m12 20 6-10 6 10-6-4z"/>
          <path stroke="#255268" strokeWidth="3" d="M6 40h38"/>
        </svg>
        Korea Field Guide
      </div>
      <nav aria-label="Game modes">
        <button aria-current="page" onClick={() => catalog.current?.showModal()}>Learn</button>
        <button onClick={onPractice}>Practice</button>
        <button onClick={onAtlas}>Atlas</button>
      </nav>
      <button className="guide-sound" aria-label="Sound effects" aria-pressed={progress.settings.sound}
        onClick={() => update(p => { p.settings.sound = !p.settings.sound })}>
        <Speaker muted={!progress.settings.sound}/>
      </button>
    </header>

    <div className="lesson-heading">
      <div>
        <div className="kicker">Lesson {String(lesson+1).padStart(2,'0')} / {lessons.length}</div>
        <h1>{title}</h1>
      </div>
      <button className="catalog-button" onClick={() => catalog.current?.showModal()}>
        <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M1 4h2m3 0h11M1 9h2m3 0h11M1 14h2m3 0h11"/>
        </svg>
        All lessons
      </button>
    </div>

    <section className="spread">
      <div className="guide-map">
        {trip ? <TripMap active={done || (recall && !answered) ? null : index}
          hidden={recall && !answered} pick={choose} locked={answered || done}/> :
          <Locator key={mapped.place.id} stop={mapped} hidden={recall && !answered}/>}
        {!trip && (!recall || answered) && <span className="map-caption">
          {mapped.name} · {mapped.place.category === 'Seoul Capital Area' ? 'Seoul' :
            mapped.place.category === 'Gyeonggi Districts' ? 'Gyeonggi' :
            mapped.place.category === 'Historical Provinces' ? 'Historical Korea' : 'South Korea'}
        </span>}
        <span className="north" aria-hidden="true">N<svg width="20" height="29" viewBox="0 0 20 29">
          <path fill="currentColor" d="M10 0 0 28l10-6z"/>
          <path fill="#fff" stroke="currentColor" d="M10 2v20l9 6z"/>
        </svg></span>
      </div>
      <div className="guide-page" aria-live="polite">
        {done ? <>
          <div className="kicker">Lesson complete · {completed.length} of {lessons.length}</div>
          <h2>{destination < 0 ? 'You mapped Korea!' : 'You found them all!'}</h2>
          <p>Revisit any place or keep exploring.</p>
          <div className="answers">{stops.map((item,i) =>
            <button key={item.name} onClick={() => move({ ...start(lesson, completed), stop: i, visited: [i] })}>
              {item.name} · {item.place.korean} ↗
            </button>)}</div>
          <button className="primary" onClick={() => destination < 0 ? onPractice() : openLesson(destination)}>
            {destination < 0 ? 'Try practice' : 'Next lesson'} <span>→</span>
          </button>
        </> : !recall ? <>
          {trip && <Postcard stop={index}/>}
          <div className="stop-head">
            <span className="kicker">Explore · {index+1} of {stops.length}</span>
            <div className="stop-dots">{stops.map((item,i) =>
              <button key={item.name} aria-label={`Study ${item.name}`} aria-current={index === i ? 'step' : undefined}
                className={visited.includes(i) ? 'seen' : ''} onClick={() => visit(i)}/>)}</div>
          </div>
          <h2>{stop.name}</h2>
          <div className="hangul"><span lang="ko">{stop.place.korean}</span><Voice stop={stop}/></div>
          <p>{stop.cue}</p>
          {!trip && <div className="compare">
            <small>Compare locations</small>
            {stops.map((item,i) => <button key={item.name} aria-pressed={i === index}
              onClick={() => visit(i)}>{item.name}</button>)}
          </div>}
          <button className="primary" onClick={advance}>
            {next < 0 ? 'Try from memory' : 'Next · ' + stops[next].name}<span>→</span>
          </button>
        </> : <>
          <div className="kicker">From memory · {queue.length} left</div>
          <h2>{trip ? 'Find ' + stop.name : 'Which place is marked?'}</h2>
          {!answered ? <>
            {trip ? <p>Choose a numbered point on the map.</p> :
              <div className="answers">{stops.map((item,i) =>
                <button key={item.name} onClick={() => choose(i)}>{item.name}</button>)}</div>}
            {hint ? <p className="cue">{stop.cue}</p> :
              <button className="hint" onClick={() => setHint(true)}>Show a hint</button>}
            <button className="study-again" onClick={() => move(start(lesson, completed))}>Study these places again</button>
          </> : <>
            <strong>{correct ? 'That’s right!' : trip ? `You picked ${stops[answer].name}.` : `That’s ${stop.name}.`}</strong>
            <div className="hangul">{stop.name} · {stop.place.korean}<Voice stop={stop}/></div>
            <p>{stop.cue}</p>
            {!correct && <p className="cue">{stops[answer].name} · {stops[answer].cue}</p>}
            {!correct && !trip && <div className="compare">
              <small>Compare on the map</small>
              {[index, answer].map(i => <button key={i} aria-pressed={mapped === stops[i]}
                onClick={() => { setCompare(i); window.scrollTo(0, 0) }}>{stops[i].name}</button>)}
            </div>}
            {(!correct || hint) && <small>You’ll see this place again for another try.</small>}
            <button className="primary" onClick={advance}>{correct && !hint && queue.length === 1 ? 'Finish lesson' : 'Continue'} <span>→</span></button>
          </>}
        </>}
      </div>
    </section>
    <footer><span>{completed.length} of {lessons.length} lessons complete</span>
      <button onClick={onCredits}>Credits &amp; licenses</button></footer>

    <dialog ref={catalog} className="lesson-list" aria-label="All lessons">
      <div><h2>All lessons</h2><button aria-label="Close" onClick={() => catalog.current?.close()}>×</button></div>
      {lessons.map((item,i) => <button key={item.title} aria-current={lesson === i ? 'step' : undefined}
        onClick={() => lesson === i && !done ? catalog.current?.close() : openLesson(i)}>
        <span>{completed.includes(i) ? '✓' : String(i+1).padStart(2,'0')}</span>
        <div>{item.title}<small>{item.stops.map(s => s.name).join(' · ')}</small></div>
      </button>)}
    </dialog>
  </main>
}
