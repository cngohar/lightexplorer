import { useMemo, useState } from 'react'
import { BookOpen, Check, ExternalLink, Focus, Hand } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { DAVY_INTERPRETATION, DAVY_REFERENCES, INSPECTIONS, SPECIMENS, SPECIMEN_IDS, type Inspection } from '@/data/davy-era'
import { SOURCE_MAP } from '@/data/sources'
import { useUnlockedAchievements } from '@/lib/achievements'
import { recordLabMilestone, useLabMilestones } from '@/lib/lab-milestones'
import { AISLES, DESTINATIONS, GALLERY_INNER, LEVEL_NAMES, nearestLevel, R, ROOMS, STAIRCASES, STATIONS, STREET_FRONT, STREET_PLAN, THEATRE, type Destination, type Level, type Position, type StationId } from './davy-layout'
import { CLAMPS, LINKS, TROUGHS, batteryReady, chargedCount, currentAmps, luminousFlux, trialResult, type DavyControls, type DavyRun } from './davy-simulation'
import { HOUSE_ROUTES, type HouseRoutes, type WalkTarget } from './davy-route'
import styles from './DavyCampus.module.css'
import { WorkControls } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'
import { ChargePanel } from '../voltaic/ChargePanel'
import { canPour } from '../voltaic/battery-charge'

const inspectionNotes: Record<Inspection, string> = {
  Assembly: 'The specimen bridges two brass contact posts. Four boxes supply the circuit.',
  Cutaway: 'The open troughs expose the plates and liquid level. Gold arrows trace conventional current while the specimen conducts.',
  Disassemble: 'The box ends move aside to expose the cemented plates. The posts, jaws, insulator and specimen separate at the desk.',
  'Thermal view': 'Cool regions appear blue or violet. Hot areas turn red, orange and ivory. Assembly shows the green light Davy saw at the edges of copper leaf.',
}
function BatteryPanel({ run, controls }: { run: DavyRun; controls: DavyControls }) {
  const count = chargedCount(run)
  return <>
    <ChargePanel run={run} design="wood" prepare={controls.prepare} />
    <p className={styles.instruction}><Hand size={14} />{count < 4 ? 'Select a fitted box to pour. Pause pour sets the jug down.' : 'Lower each copper link onto the next terminal to join all 200 plate pairs.'}</p>
    <fieldset><legend role="status">{count} of 4 troughs full</legend><div className={styles.boxControls}>{TROUGHS.map((id) => {
      const level = run.levels[id], full = level >= 1, pouring = run.pouring === id
      const action = full ? 'Trough ' + id + ' full' : (pouring ? 'Pause' : level > 0 ? 'Resume' : 'Fill') + ' trough ' + id
      return <button key={id} aria-label={action} title={action} aria-pressed={pouring} disabled={!canPour(run,'wood',id)} onClick={() => controls.pour(id)}>
        <span>{pouring ? 'Pause' : full ? <Check size={12} /> : level > 0 ? 'Resume' : 'Fill'} {id}</span>
        <small>{full ? 'Full' : Math.floor(level * 100) + '%'}</small><i aria-hidden="true" style={{ width: level * 100 + '%' }} />
      </button>
    })}</div></fieldset>
    <fieldset><legend role="status">{run.links.length} of 3 links joined</legend><div className={styles.choices}>{LINKS.map((id) => {
      const joined = run.links.includes(id)
      return <button key={id} aria-pressed={joined} onClick={() => controls.link(id)}>{joined ? 'Lift ' : 'Join '}{id}</button>
    })}</div></fieldset>
    {batteryReady(run) && <button className={styles.textButton} onClick={controls.examineJar}>Examine the coated jar</button>}
  </>
}
export function CoatedJarNote({ close }: { close: () => void }) {
  return <Dialog open onOpenChange={open => { if (!open) close() }}><DialogContent className={styles.dialog}>
    <DialogTitle>The coated jar</DialogTitle><DialogDescription>Royal Institution theatre report, 1802</DialogDescription>
    <blockquote>“Charges were readily communicated by means of them to coated jars”</blockquote>
    <p>Davy tried transferring charge from the battery to coated jars. He found the effects less distinct than when he applied the battery directly. This glass jar with a metal coating represents the vessel he mentioned.</p>
    <a href={SOURCE_MAP['davy-specimens-1802'].url} target="_blank" rel="noreferrer">Read Davy’s account on page 166 <ExternalLink size={12} /></a>
  </DialogContent></Dialog>
}
type StationProps = {
  work: VisitorWork
  station: StationId | null; run: DavyRun; inspect: Inspection; onInspect: (mode: Inspection) => void
  controls: DavyControls; face: () => void; openArchive: () => void
  missedPosts: boolean; slowMotion: boolean; changeSpeed: () => void
}
function BenchPanel({ run, controls, missedPosts, slowMotion, changeSpeed }: StationProps) {
  const charged = batteryReady(run), secured = run.clamps.length === CLAMPS.length
  const result = trialResult(run), specimen = run.specimen && SPECIMENS[run.specimen]
  const flux = luminousFlux(run)
  return <>
    {specimen && <div className={styles.specimenName}>{specimen.name}</div>}
    {run.spent ? <>
      <p className={styles.result} role="status"><Check size={15} />{result}</p>
      <p>{specimen?.observation}</p>
    </> : <>
      {!charged && <p>The bench draws its current from the four troughs in the apparatus room.</p>}
      {!specimen ? <p>Bring a specimen from the tray through the door beside the fireplace.</p>
        : !run.seated ? <>
          <p className={styles.instruction} role="status"><Hand size={14} />{missedPosts ? 'The tongs returned to their rest. Release the specimen between the two brass jaws.' : 'Drag the tongs from the green rest to the gap between the brass posts. You can also tap the jaws.'}</p>
          <button className={styles.primary} onClick={controls.place}>Place specimen in jaws</button>
        </> : <>
          {!secured && <p className={styles.instruction}><Hand size={14} />Turn the screw on each brass post to grip the specimen.</p>}
          <fieldset className={styles.clampControls}><legend className={styles.srOnly}>Specimen clamps</legend><div className={styles.choices}>{CLAMPS.map((side) => {
            const tight = run.clamps.includes(side)
            return <button key={side} aria-pressed={tight} onClick={() => controls.clamp(side)}>{(tight ? 'Loosen ' : 'Fasten ') + side.toLowerCase() + ' clamp'}</button>
          })}</div></fieldset>
          <p role="status" className={styles.benchStatus}>{result}</p>
          {secured && charged && <>
            <p className={styles.instruction}><Hand size={14} />{run.closed ? 'Open the lever to interrupt heating and watch the specimen cool.' : 'Close the brass lever. ' + specimen.lookFor}</p>
            <button className={styles.primary} onClick={controls.contact}>{run.closed ? 'Open contact' : 'Close contact'}</button>
          </>}
        </>}
    </>}
    {run.seated && (secured || run.peakTemperature > 293) && <>
      <div className={styles.readoutHeading}><span className={styles.eyebrow}>Simulated readings</span>
        <button className={styles.speed} aria-label="Slow motion" aria-pressed={slowMotion} onClick={changeSpeed}>{slowMotion ? '¼× slow motion' : '1× speed'}</button></div>
      <div className={styles.meters}>
        <span>Temperature<strong>{Math.round(run.temperature)} K</strong></span>
        <span>Peak<strong>{Math.round(run.peakTemperature)} K</strong></span>
        <span>Current<strong>{currentAmps(run).toFixed(1)} A</strong></span>
        <span>Light output<strong>{flux === null ? '—' : flux.toFixed(2) + ' lm'}</strong></span>
        <span>Integrity<strong>{Math.round(100 * run.integrity)}%</strong></span>
      </div>
    </>}
    {run.spent && <p className={styles.note}>Pick up a fresh specimen at the tray to use the prepared battery again.</p>}
  </>
}
export function StationPanel(props: StationProps) {
  const { station, run, inspect, onInspect, controls, face, openArchive } = props
  const [showInspect, setShowInspect] = useState(false)
  if (!station) return null
  const heading = STATIONS.find((s) => s.id === station)!.label
  return <section className={styles.card} aria-label={heading}>
    <div className={styles.stationHeading}><h2>{station === 'overview' ? 'Davy’s platinum experiment' : heading}</h2>
      <button onClick={face} title="Face this station (E)" aria-label={'Face ' + heading.toLowerCase()}><Focus size={15} /></button>
    </div>
    {station === 'overview' && <>
      <p>In 1802 Davy brought a thin platinum slip to white heat and fusion. His battery held 150 copper–zinc and 50 silver–zinc pairs. Each plate measured four inches square.</p>
    </>}
    <WorkControls work={props.work}>
    {station === 'battery' && <BatteryPanel run={run} controls={controls} />}
    {station === 'tray' && <>
      <p className={styles.instruction}><Hand size={14} />Select a specimen to lift it with the tongs. Use the platinum slip to reproduce Davy’s fusion experiment.</p>
      <div className={styles.choices}>{SPECIMEN_IDS.map((id) => <button key={id} aria-label={'Choose ' + SPECIMENS[id].name} aria-pressed={run.specimen === id} onClick={() => controls.choose(id)}>{SPECIMENS[id].name}</button>)}</div>
      {run.specimen && <>
        <p role="status" className={styles.benchStatus}>{run.seated ? 'At the bench' : 'On the tongs'} · {SPECIMENS[run.specimen].name}</p>
        <p className={styles.note}>{SPECIMENS[run.specimen].lookFor}</p>
      </>}
    </>}
    {station === 'stage' && <BenchPanel {...props} />}
    </WorkControls>
    {station === 'folio' && <>
      <p>Read Davy’s observations beside your own lecture record. The curator’s notes trace the later work of Petrov, Davy and Edison.</p>
      <button className={styles.primary} onClick={openArchive}><BookOpen size={15} /> Open lecture ledger</button>
    </>}
    {(station === 'battery' || station === 'stage') && <>
      <button className={styles.textButton} onClick={() => setShowInspect(!showInspect)} aria-expanded={showInspect}>Inspect apparatus · {inspect}</button>
      {showInspect && <><div className={styles.choices}>{INSPECTIONS.map((v) => <button key={v} aria-pressed={inspect === v} onClick={() => onInspect(v)}>{v}</button>)}</div><p className={styles.note}>{inspectionNotes[inspect]}</p></>}
    </>}
  </section>
}

export function DavyArchive({ open, close }: { open: boolean; close: () => void }) {
  const discoveries = useUnlockedAchievements(), milestones = useLabMilestones()
  const fused = discoveries['davy-platinum-fusion'] || milestones['davy-platinum-fusion']
  const entries = [
    ['Platinum fusion', fused],
    ['Steel burned at the contact', milestones['davy-steel-contact']], ['Copper leaf burned at the edges', milestones['davy-copper-edges']],
    ['Charcoal contact spark', discoveries['charcoal-spark-observed']],
  ] as const
  return <Dialog open={open} onOpenChange={(v) => { if (!v) close() }}><DialogContent className={styles.dialog}>
    <DialogTitle>Lecture ledger</DialogTitle><DialogDescription>Royal Institution of Great Britain · London, 1802</DialogDescription>
    <section><h3>Your observations</h3><ul className={styles.observations}>{entries.map(([name, seen]) => <li key={name}><span>{name}</span><strong>{seen ? 'Recorded' : 'Open'}</strong></li>)}</ul></section>
    <section><h3>From the theatre report</h3><blockquote>“Platina in thin slips, when made to complete the circuit, became white hot and entered into fusion”</blockquote>
      <p>Davy saw scintillations at the edges and could not establish whether oxide had formed. His charcoal contacts gave a separate white flash followed by red embers.</p>
      <p>Davy recorded the plates, electrolyte, brass contacts and what happened to each material. In the exhibit, each action fixes fifty pairs and each jugful fills one box. The measures, jug, hinged links, tongs, screw clamps and lever reconstruct how a visitor can handle the apparatus. His four-inch steel wire was 1/170 inch in diameter. The model thickens it for visibility. The readings, heating times, colours and shape of the fused ends are simulated.</p>
      <p>The four theatre troughs held four-inch plates. In a separate laboratory trial, 20 pairs of thirteen-inch plates heated three inches of iron wire to white heat.</p>
      <a href={DAVY_REFERENCES[1].url} target="_blank" rel="noreferrer">Read Davy’s page 166 <ExternalLink size={12} /></a></section>
    <section><h3>Curator’s note</h3><p>{DAVY_INTERPRETATION}</p>
      <p>Petrov produced a continuous carbon arc in 1802 and published in 1803. Davy’s larger arc demonstrations followed after 1808. The vacuum coil later attributed to De la Rue is an unattested legend. Batchelor recorded the carbonized cotton-thread experiment at Menlo Park in 1879.</p>
      <button className={styles.primary} disabled={!fused || Boolean(milestones['davy-lecture-note'])} onClick={() => recordLabMilestone('davy-lecture-note')}>{milestones['davy-lecture-note'] ? 'Lecture note saved' : 'Save platinum fusion note'}</button></section>
    <section><h3>Building evidence</h3><p>Rumford recorded the sixty-foot semicircle, fifteen-foot extension and roof lantern, green cushions, covered passage, four entrances and the apparatus-room door beside the fireplace. The repository lay under the theatre, with the chemical laboratory below.</p>
      <p>The model reconstructs storey heights, access routes, the street frontage and the furniture. The present-day façade dates to 1837.</p></section>
    <details><summary>Sources and facsimiles</summary><ul className={styles.sources}>{DAVY_REFERENCES.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.title} <ExternalLink size={12} /></a><p>{s.notes}</p></li>)}</ul></details>
  </DialogContent></Dialog>
}

export function HouseMap({ close, position, target, places = DESTINATIONS, routes = HOUSE_ROUTES }: {
  close: () => void; position: Position; target?: WalkTarget; places?: readonly Destination[]; routes?: HouseRoutes
}) {
  const [level, setLevel] = useState<Level>(() => nearestLevel(position.y))
  const destinations = places.filter((p) => p.level === level)
  const currentLevel = nearestLevel(position.y)
  const halfWidth = level === -1 ? Math.max(19, Math.abs(position.x) + 2) : 19
  const turns = useMemo(() => target ? routes.walkingRoute(position, target) : [], [position, target, routes])
  const route = [position, ...turns]
  const goal = turns.at(-1) ?? (target && routes.targets[target])
  return <Dialog open onOpenChange={(v) => { if (!v) close() }}><DialogContent className={styles.dialog}>
    <DialogTitle>Plan of the Institution</DialogTitle><DialogDescription>{goal ? 'Walking route to ' + goal.label + ' · ' + LEVEL_NAMES[nearestLevel(goal.y) + 2] : '21 Albemarle Street · Explore the four floors.'}</DialogDescription>
    <div className={styles.choices}>{LEVEL_NAMES.map((n, i) => <button key={n} aria-pressed={level === i - 2} onClick={() => setLevel((i - 2) as Level)}>{n}</button>)}</div>
    <svg viewBox={`${-halfWidth} -3 ${2*halfWidth} ${level === -1 ? 52 : 48}`} className={styles.floorPlan} role="img" aria-label={'Floor plan of the ' + LEVEL_NAMES[level + 2]}>
      <g transform="translate(0,9) scale(1,-1)" stroke="#7d725b" strokeWidth=".12">
        {level === -1 && <rect x={-STREET_PLAN.walkEnd} y={STREET_PLAN.opposite} width={2*STREET_PLAN.walkEnd} height={STREET_FRONT-STREET_PLAN.opposite} fill="#cfccbc" />}
        {ROOMS.filter((r) => r.level === level).map((r) => <rect key={r.id} x={r.x0} y={r.z0} width={r.x1-r.x0} height={r.z1-r.z0} fill="#e7dcc5" />)}
        {STAIRCASES.filter((s) => level >= s.bottom && level <= s.top).map((s) => <g key={s.name}><rect x={s.left} y="-12.8" width="4.2" height="8.68" fill="#d2c9b6" />{Array.from({length: 11}, (_,i) => <path key={i} d={'M' + s.left + ' ' + (-10.5 + i * 0.46) + 'h4.2'} />)}</g>)}
        {level >= 0 && <g>
          <path d={'M' + -R + ' 0 A' + R + ' ' + R + ' 0 0 0 ' + R + ' 0V' + -THEATRE.apron + 'H' + -R + 'Z'} fill="#c3d0bb" />
          {Array.from({ length: level === 0 ? 11 : 3 }, (_, i) => {
            const r = level === 0 ? 2.45 + (i + 0.5) * (R - 2.45) / 11 : GALLERY_INNER + 0.9 + i * 0.66
            return <path key={i} d={'M' + -r + ' 0 A' + r + ' ' + r + ' 0 0 0 ' + r + ' 0'} fill="none" />
          })}
          {AISLES.map((a) => <path key={a} d={'M' + 2.45*Math.cos(a) + ' ' + 2.45*Math.sin(a) + ' L' + R*Math.cos(a) + ' ' + R*Math.sin(a)} stroke="#e4ddc8" strokeWidth=".55" />)}
        </g>}
        {route.slice(1).map((b, i) => {
          const a = route[i]
          return (nearestLevel(a.y) === level || nearestLevel(b.y) === level) && <line key={i} x1={a.x} y1={a.z} x2={b.x} y2={b.z} stroke="#596d4e" strokeWidth=".22" strokeDasharray=".46 .23" />
        })}
        {destinations.map((p, i) => <g key={p.id} transform={'translate(' + p.x + ',' + p.z + ') scale(1,-1)'}><title>{p.label}</title>
          <circle r=".62" fill="#655336" stroke="none" /><text y=".24" textAnchor="middle" fontSize=".73" fill="#fff7e4" stroke="none">{i + 1}</text>
        </g>)}
        {goal && nearestLevel(goal.y) === level && <path transform={'translate(' + goal.x + ',' + goal.z + ')'} d="M0 -.86 .62 0 0 .86 -.62 0Z" fill="#efbd60" stroke="#594625" />}
        {level === currentLevel && <circle cx={position.x} cy={position.z} r=".43" fill="#215952" stroke="#fff8dc" strokeWidth=".15" />}
      </g>
    </svg>
    <p className={styles.note}>The green dot marks your position.{goal && ' Follow the dashed path to the gold diamond.'}</p>
    <ol className={styles.mapKey}>{destinations.map((p) => <li key={p.id}>{p.label}</li>)}</ol>
  </DialogContent></Dialog>
}
