import { useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  DoorOpen,
  Map as MapIcon,
  Moon,
  Sun,
  Trophy,
  X,
} from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import { WorkControls } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'
import { CELL_BANKS, LEGEND, PRESSURE, THERMAL, fahrenheit } from '@/data/delarue-era'
import type { StopId, Venue } from './delarue-layout'
import { CostLedger, EvidenceAudit, SitePlan } from './DeLaRueRecords'
import {
  LECTURE,
  LECTURE_BATTERY,
  type Action,
  type LectureStage,
  type Trial,
  type Reading,
} from './delarue-simulation'
import type { Inspection } from './DeLaRueTubeRig'
import styles from '../campus/WorkshopHud.module.css'

type Operate = (a: Action) => void
type DialogId = 'plan' | 'evidence' | 'cost' | 'help'
const DESTINATIONS: Record<StopId, string> = {
  street: 'Street',
  entry: 'Threshold',
  battery: 'Battery',
  pump: 'Air pump',
  trial: 'Thermal trial',
  ledger: 'Ledger',
  gallery: 'Amphitheatre',
  lecture: 'Lecture table',
}
const NEXT_LECTURE: Record<LectureStage, string> = {
  charged: 'Strike the charcoal arc',
  'first-arc': 'Extinguish the gasoliers',
  'gas-out': 'Relight the charcoal points',
  relit: 'Repeat the lecture',
}

function Choices<T extends string | number>({
  legend,
  values,
  selected,
  labels,
  choose,
  disabled,
}: {
  legend: string
  values: readonly T[]
  selected: T
  labels?: Partial<Record<T, string>>
  choose: (value: T) => void
  disabled?: boolean
}) {
  return (
    <fieldset disabled={disabled}>
      <legend>{legend}</legend>
      <div className={styles.choices}>
        {values.map((v) => (
          <button key={v} type="button" aria-pressed={v === selected} onClick={() => choose(v)}>
            {labels?.[v] ?? v}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
function Note({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className={styles.note}>
      <strong>{label}</strong> {children}
    </p>
  )
}
function Bank({ run, operate }: { run: Trial; operate: Operate }) {
  return (
    <Choices
      legend="Series bridge bars"
      values={CELL_BANKS}
      selected={run.cells}
      labels={{ 4: '4 cells', 8: '8 cells', 12: '12 cells' }}
      choose={(cells) => operate({ type: 'cells', cells })}
      disabled={run.closed}
    />
  )
}
function VesselControl({ run, operate }: { run: Trial; operate: Operate }) {
  return (
    <>
      <Choices
        legend="Enclosure"
        values={['grove', 'legend'] as const}
        selected={run.vessel}
        labels={{ grove: 'Grove · air', legend: 'Legend · vacuum' }}
        choose={(vessel) => operate({ type: 'vessel', vessel })}
        disabled={run.closed}
      />
      <Choices
        legend="Platina wire"
        values={['straight', 'helix'] as const}
        selected={run.wire}
        labels={{ straight: 'Straight wire', helix: 'Tight helix' }}
        choose={(wire) => operate({ type: 'wire', wire })}
        disabled={run.closed}
      />
    </>
  )
}
function Readout({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {value}
        <small> {unit}</small>
      </dd>
    </div>
  )
}
function BenchPanel({
  id,
  run,
  operate,
  inspection,
  inspect,
  single,
  toggleSingle,
  go,
}: {
  id: 'battery' | 'pump' | 'trial'
  run: Trial
  operate: Operate
  inspection: Inspection
  inspect: (v: Inspection) => void
  single: boolean
  toggleSingle: () => void
  go: (s: StopId) => void
}) {
  if (id === 'battery')
    return (
      <>
        <Note label="Documented (primary) · 1836.">
          One 4 × 2 in zinc plate surrounded by copper kept ½ in of 1/30-in platina wire glowing in open air for about
          two hours.
        </Note>
        <button aria-pressed={single} onClick={toggleSingle}>
          {single ? 'End single-cell replay' : 'Inspect the single-cell ignition'}
        </button>
        {single && (
          <p className={styles.note}>
            The wire is shown alight while the zinc lasts. De la Rue reported the duration in December 1836.
          </p>
        )}
        <Note label="Documented (primary) · 1837.">
          The five-inch copper cells have amalgamated zinc, wooden spacers, overflow gutters and a replenishing funnel.
        </Note>
        <Bank {...{ run, operate }} />
        <Note label="Reconstructed assumption.">Brass links select the size of the comparison bank.</Note>
        <button className={styles.primary} onClick={() => go('pump')}>
          Go to the air pump <ArrowRight size={15} />
        </button>
      </>
    )
  return (
    <>
      {id === 'pump' ? (
        <>
          <Note label={run.vessel === 'grove' ? 'Documented (primary).' : LEGEND + '.'}>
            {run.vessel === 'grove'
              ? 'Grove proposed a globe with metallic caps luted to its necks. His 1845 account describes a platinum helix in enclosed air.'
              : 'The brass-capped evacuated tube appears in twentieth-century accounts.'}
          </Note>
          <VesselControl {...{ run, operate }} />
          <dl className={styles.meters}>
            <Readout label="Manometer" value={run.mmHg.toFixed(run.mmHg < 10 ? 2 : 0)} unit="mmHg" />
            <Readout label="Piston" value={String(run.strokes)} unit="strokes" />
          </dl>
          <button disabled={run.vessel !== 'legend' || run.closed} onClick={() => operate({ type: 'stroke' })}>
            Stroke the piston
          </button>
          <Note label="Simulated.">
            The piston can reach {PRESSURE.piston} mmHg. A freshly pumped seal admits air towards {PRESSURE.leak} mmHg.
          </Note>
          <details>
            <summary>Later vacuum benchmarks</summary>
            <p>
              Curatorial comparison · Sprengel, 1865 ≈ {PRESSURE.sprengel} mmHg. Edison, 1879 ≈ {PRESSURE.edison} mmHg.
            </p>
          </details>
        </>
      ) : (
        <>
          <dl className={styles.meters}>
            <Readout label="Bench dial" value={String(Math.round(fahrenheit(run.kelvin)))} unit="°F" />
            <Readout label="Simulated" value={String(Math.round(run.kelvin))} unit="K" />
          </dl>
          <div className={styles.hold}>
            <span>
              {run.fused
                ? 'Platina wire fused'
                : run.heldSeconds === THERMAL.seconds
                  ? 'Trial recorded'
                  : run.closed
                    ? 'Contact closed'
                    : 'Contact open'}
            </span>
            <span>
              {run.heldSeconds.toFixed(1)} / {THERMAL.seconds} s
            </span>
            <progress value={run.heldSeconds} max={THERMAL.seconds} aria-label="Continuous qualifying glow" />
          </div>
          <button className={styles.primary} onClick={() => operate({ type: run.fused ? 'replace' : 'contact' })}>
            {run.fused ? 'Fit a fresh wire' : run.closed ? 'Open contact' : 'Close contact'}
          </button>
          <Bank {...{ run, operate }} />
          <Note label="Simulated.">
            {run.wire === 'helix' ? 'Tight helix' : 'Straight wire'} ·{' '}
            {run.vessel === 'legend' ? 'Legend tube' : 'Grove vessel'} · {run.mmHg.toFixed(1)} mmHg. Hold ≥ 1800 K (2780
            °F) for ten seconds. The working glow band is 1750–1980 K. Platinum fuses at 2041 K (3214 °F).
          </Note>
          <button onClick={() => go('pump')}>
            Change vessel or wire <ChevronRight size={15} />
          </button>
        </>
      )}
      {run.closed && id === 'pump' && (
        <button onClick={() => operate({ type: 'contact' })}>Open the bench contact</button>
      )}
      <Choices
        legend="Inspect apparatus"
        values={['Assembly', 'Cutaway', 'X-ray'] as const}
        selected={inspection}
        choose={inspect}
      />
      {id === 'pump' && (
        <button className={styles.primary} onClick={() => go('trial')}>
          Go to the thermal trial <ArrowRight size={15} />
        </button>
      )}
    </>
  )
}
function LecturePanel({
  stage,
  advance,
  fromSeats,
  go,
}: {
  stage: LectureStage
  advance: () => void
  fromSeats: boolean
  go: (s: StopId) => void
}) {
  const scene = LECTURE[stage]
  return (
    <>
      <Note label="Documented (primary) · 12 September 1836.">
        John Hemming coupled {LECTURE_BATTERY.cruickshank} Cruickshank pairs and {LECTURE_BATTERY.wollaston} Wollaston
        pairs for the evening lecture.
      </Note>
      <dl className={styles.meters}>
        <Readout label="Lecture battery" value="232" unit="pairs" />
        <Readout label="Since charging" value={scene.minutes === 135 ? '2 h 15' : String(scene.minutes)} unit="min" />
      </dl>
      <p aria-live="polite" className={styles.quote}>
        {stage === 'charged'
          ? 'The copper-sulphate battery is charged. Both gasoliers are lit.'
          : stage === 'first-arc'
            ? 'One hour after charging, the charcoal points give a ¾-inch arc. Hemming also demonstrates the deflagration of soda.'
            : stage === 'gas-out'
              ? 'Two hours and fifteen minutes after charging. The gas is extinguished and the points are ready to relight.'
              : '“The spacious theatre, the gas having been extinguished.” The charcoal arc now lights the hall.'}
      </p>
      <button className={styles.primary} onClick={advance}>
        {NEXT_LECTURE[stage]} <ArrowRight size={15} />
      </button>
      <button onClick={() => go(fromSeats ? 'lecture' : 'gallery')}>
        {fromSeats ? 'Inspect the lecture table' : 'View from the seats'}
      </button>
    </>
  )
}
interface Props {
  work: VisitorWork
  venue: Venue
  station: StopId | null
  moving: string | null
  area: string
  go: (s: StopId) => void
  leave: () => void
  transfer: () => void
  run: Trial
  operate: Operate
  inspection: Inspection
  inspect: (v: Inspection) => void
  single: boolean
  toggleSingle: () => void
  saved: Reading | null
  stage: LectureStage
  advance: () => void
  guide: () => void
}
export function DeLaRueHud(props: Props) {
  const {
    venue,
    station,
    moving,
    area,
    go,
    leave,
    transfer,
    run,
    operate,
    inspection,
    inspect,
    single,
    toggleSingle,
    saved,
    stage,
    advance,
    guide,
  } = props
  const [dialog, setDialog] = useState<DialogId | null>(null)
  const night = useExplorer((s) => s.nightMode)
  const bunhill = venue.id === 'bunhill-row',
    other = bunhill ? '17 Edwards Street' : '110 Bunhill Row'
  const selected = venue.stops.find((s) => s.id === station)
  const panel = selected && selected.id !== 'street' && selected.id !== 'entry'
  const openGuide = () => {
    setDialog(null)
    guide()
  }
  const dialogTitles = {
    plan: 'Site survey',
    evidence: 'Historiography & evidence',
    cost: 'Cost per 1,000 lumen-hours',
    help: 'Walking controls',
  }
  return (
    <div className={styles.hud}>
      <header className={styles.header}>
        <div className={styles.identity}>
          <button
            aria-label="Return to timeline"
            title="Return to timeline"
            onClick={() => useExplorer.getState().returnToGateway()}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <p>
              London <span>·</span> {venue.date}
            </p>
            <h1>{venue.name}</h1>
          </div>
        </div>
        <div className={styles.tools}>
          <button aria-label="Site survey" title="Site survey" onClick={() => setDialog('plan')}>
            <MapIcon />
          </button>
          <button aria-label="Walking controls" title="Walking controls" onClick={() => setDialog('help')}>
            <BookOpen />
          </button>
          <button
            aria-label="Night mode"
            title="Night mode"
            aria-pressed={night}
            onClick={() => useExplorer.getState().toggleNight()}
          >
            {night ? <Moon /> : <Sun />}
          </button>
          <button
            aria-label="Achievement cabinet"
            title="Achievement cabinet"
            onClick={() => useExplorer.getState().setAchievementsOpen(true)}
          >
            <Trophy />
          </button>
        </div>
      </header>
      {panel ? (
        <aside className={styles.panel} aria-label={selected.name}>
          <div className={styles.panelHead}>
            <div>
              <p>{bunhill ? 'Bunhill Row workshop' : 'Marylebone Institution'}</p>
              <h2>{selected.name}</h2>
            </div>
            <button onClick={leave} aria-label="Leave station">
              <X size={17} />
            </button>
          </div>
          {station === 'battery' || station === 'pump' || station === 'trial' ? (
            <WorkControls work={props.work}><BenchPanel id={station} {...{ run, operate, inspection, inspect, single, toggleSingle, go }} /></WorkControls>
          ) : station === 'lecture' || station === 'gallery' ? (
            <LecturePanel {...{ stage, advance, go }} fromSeats={station === 'gallery'} />
          ) : (
            <>
              <Note label={saved || run.reading ? 'Simulated · Recorded trial.' : 'Simulated · Trial ledger.'}>
                {(run.reading ?? saved) ? (
                  <SavedReading reading={(run.reading ?? saved)!} />
                ) : (
                  'A ten-second glow at 1800 K enters a reading here.'
                )}
              </Note>
              <button onClick={() => setDialog('evidence')}>
                Read the evidence audit <ChevronRight size={16} />
              </button>
              <button onClick={() => setDialog('cost')}>
                Open the cost ledger <ChevronRight size={16} />
              </button>
              <button onClick={() => setDialog('plan')}>
                Inspect the site survey <MapIcon size={16} />
              </button>
              <button className={styles.primary} onClick={transfer}>
                Visit {other} <DoorOpen size={16} />
              </button>
            </>
          )}
        </aside>
      ) : (
        <section className={styles.arrival} aria-label="Visitor location">
          <p>{area}</p>
          <h2>{moving ? 'Walking to ' + moving : bunhill ? 'The platinum-coil legend' : 'The Marylebone lecture'}</h2>
          {!moving &&
            (bunhill ? (
              <>
                <p className={styles.legend}>{LEGEND}</p>
                <p>
                  Houston’s 1905 account underlies the story. A 1927 retelling dates the lamp to 1820. Compare De la
                  Rue’s documented 1836 wire trial with Grove’s enclosed helix.
                </p>
                <p className={styles.provenance}>Reconstructed assumption · Workshop partitions and façade openings.</p>
              </>
            ) : (
              <>
                <p>Documented (primary) · Hemming lit the theatre with De la Rue’s 232-pair battery on 12 September 1836.</p>
                <p className={styles.provenance}>
                  Documented (secondary) · The hall seated 600. The townhouse held a library, reading room and chess
                  room. A museum and laboratory were planned.
                </p>
              </>
            ))}
          <button className={styles.primary} onClick={moving ? leave : () => go(bunhill ? 'battery' : 'gallery')}>
            {moving ? 'Stop walking' : bunhill ? 'Visit the battery bench' : 'Enter the amphitheatre'}{' '}
            {!moving && <ArrowRight size={16} />}
          </button>
        </section>
      )}
      <footer className={styles.footer}>
        <nav aria-label="Walking destinations">
          {venue.stops.map((s) => (
            <button key={s.id} aria-current={station === s.id ? 'location' : undefined} onClick={() => go(s.id)}>
              {DESTINATIONS[s.id]}
            </button>
          ))}
        </nav>
        <button className={styles.transfer} onClick={transfer}>
          <DoorOpen size={16} />
          <span>Visit {other}</span>
        </button>
      </footer>
      <Dialog
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setDialog(null)
        }}
      >
        <DialogContent
          className="max-h-[85dvh] overflow-y-auto bg-[#f5efdf] text-[#302f27] sm:max-w-2xl"
          aria-describedby={undefined}
        >
          <DialogTitle className="pr-6 font-serif text-2xl">{dialog && dialogTitles[dialog]}</DialogTitle>
          {dialog === 'plan' ? (
            <SitePlan venue={venue.id} />
          ) : dialog === 'evidence' ? (
            <EvidenceAudit />
          ) : dialog === 'cost' ? (
            <CostLedger />
          ) : dialog === 'help' ? (
            <div className="space-y-3 text-sm leading-relaxed">
              <p>
                Walk with W, A, S and D. Turn the third-person camera with the arrow keys or by dragging. Tap a floor or a
                destination to follow a walking route. Press E near a station to inspect it. Escape steps away.
              </p>
              <p>
                Both addresses share your trial and lecture progress. The thermal ledger saves a qualifying reading in
                this browser.
              </p>
              <button className="underline" onClick={openGuide}>
                Open text guide
              </button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
function SavedReading({ reading: r }: { reading: Reading }) {
  return (
    <>
      <Check size={13} className="inline" /> {r.cells} cells · {r.wire === 'helix' ? 'helix' : 'straight wire'} ·{' '}
      {r.vessel === 'legend' ? 'legend tube' : 'Grove vessel'} · {r.mmHg.toFixed(2)} mmHg · {Math.round(r.kelvin)} K ·
      10 s.
    </>
  )
}
