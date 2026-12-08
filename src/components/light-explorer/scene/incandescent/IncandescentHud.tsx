import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Eye, Lightbulb, Power, Scale, Sparkles, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  INCANDESCENT_BENCH_RATINGS,
  INCANDESCENT_MILESTONES,
  INCANDESCENT_PART_IDS,
  INCANDESCENT_PART_LABELS,
  INCANDESCENT_PARTS,
  type IncandescentClaim,
  type IncandescentPart,
} from '@/data/incandescent-era'
import { getSources } from '@/data/sources'
import { NOMINAL_VOLTAGE } from '@/lib/explorer-physics'
import { STATUS_BUTTON } from '../campus/CampusJobHud'
import type { CampusPoint } from '../campus/campus-position'
import { INC_EVIDENCE, INC_TOUR, incEvidenceLabel } from './incandescent-evidence'
import {
  ANNEX_IDS,
  BUILDING_IDS,
  FOCUS_IDS,
  INC_ANNEXES,
  INC_BUILDINGS,
  INC_FOCUSES,
  INC_POOL,
  type IncBuilding,
  type IncFocus,
  type IncRoom,
} from './incandescent-layout'
import {
  incandescentMetrics,
  type IncCoilKind,
  type IncRatingWatts,
  type IncRun,
} from './incandescent-simulation'

const BUTTON = `${STATUS_BUTTON} disabled:opacity-55 aria-pressed:border-[#f6c580] aria-pressed:bg-[#563b22]`
const MAP_BUTTON =
  'min-h-10 rounded-md border border-[#c8b79c] bg-[#fff9ec] px-3 text-left text-xs font-semibold text-[#4d3c2e] hover:bg-[#f1e2c7] focus-visible:outline-2 focus-visible:outline-[#426c72]'
const PANEL =
  'pointer-events-auto absolute inset-x-3 bottom-3 z-30 max-h-[52dvh] overflow-y-auto rounded-xl border border-[#c6a676]/70 bg-[#272017]/95 p-3.5 text-[#fff1d5] shadow-xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[27rem] sm:max-h-[70dvh] sm:p-4'
const NOTE = 'mt-2 text-xs leading-relaxed text-[#e2d1b4]'

function SourceLinks({ ids, dark = false }: { ids: string[]; dark?: boolean }) {
  return (
    <div className={`mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs ${dark ? 'text-[#f0cc93]' : 'text-[#8a5a20]'}`}>
      {getSources(ids).map(({ id, url, title }) => (
        <a key={id} href={url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {title}
        </a>
      ))}
    </div>
  )
}

export type IncOverlay = 'map' | 'records' | 'help'

const OVERLAYS: Record<IncOverlay, [string, string]> = {
  map: [
    '1936 Lamp Engineering Works (Composite)',
    'Walkable 4-wing courtyard layout uniting GE Cleveland’s distributed wire, ribbon-glass, Sealex assembly, and Nela Park photometry functions.',
  ],
  records: [
    '1936 Coiled-Coil & Factory Records',
    'Primary U.S. patents, museum records, and W. Geiss (1941). Composite site links and simulation benchmarks are marked explicitly.',
  ],
  help: [
    'Exploring the 1936 Lamp Works',
    'Walk across the Wire/Acid Wing, Frosting & Stem Wing, Main Sealex Hall, and Photometry & Archive Hall, or jump via the campus map.',
  ],
}

export function IncandescentDialog({ kind, onClose, children }: { kind: IncOverlay | null; onClose: () => void; children: ReactNode }) {
  return (
    <Dialog open={kind !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      {kind && (
        <DialogContent className={`max-h-[90dvh] overflow-y-auto border-[#c8b79c] bg-[#fff9ee] text-[#46372a] ${kind === 'map' ? 'max-w-3xl' : 'max-w-2xl'}`}>
          <DialogHeader>
            <DialogTitle>{OVERLAYS[kind][0]}</DialogTitle>
            <DialogDescription className="text-[#68563f]">{OVERLAYS[kind][1]}</DialogDescription>
          </DialogHeader>
          {children}
        </DialogContent>
      )}
    </Dialog>
  )
}

export function IncandescentMap({
  position,
  visit,
  enter,
  visitYard,
}: {
  position: CampusPoint
  visit: (focus: IncFocus) => void
  enter: (id: IncBuilding) => void
  visitYard: () => void
}) {
  return (
    <>
      <svg
        role="img"
        aria-label="Full-scale site plan of the 1936 Lamp Engineering Works (140 m by 114 m) showing the north double-track trunk rail siding, New Pitney glass bay (west), Cleveland Wire bay (east), Main Sealex daylight hall (north), and Nela Park-inspired reflecting-pool quadrangle & Photometry Hall (south)."
        viewBox="-72 -62 144 118"
        className="max-h-[48dvh] w-full rounded-lg border border-[#d5c4a7] bg-[#d8d2c6]"
      >
        <rect x="-70" y="-60" width="140" height="114" rx="2.4" fill="#cfc7b7" />
        {/* Southern Nela quadrangle lawn & avenues */}
        <rect x="-35" y="4.5" width="70" height="26" rx="1.2" fill="#9fb08d" />
        <rect x="-37" y="-4.5" width="74" height="5" fill="#b9aa96" />
        <rect x="-2.7" y="-20" width="5.4" height="49" fill="#b9aa96" />
        {/* Nela Park reflecting pool */}
        <circle cx={INC_POOL.x} cy={INC_POOL.z} r={INC_POOL.radius} fill="#5e8795" stroke="#dfd4be" strokeWidth="0.9" />
        {/* North double-track trunk rail line */}
        <line x1="-68" y1="-41" x2="68" y2="-41" stroke="#534a41" strokeWidth="1.4" strokeDasharray="2.4 1.2" />
        <line x1="-68" y1="-43.5" x2="68" y2="-43.5" stroke="#534a41" strokeWidth="1.4" strokeDasharray="2.4 1.2" />
        {ANNEX_IDS.map((id) => {
          const a = INC_ANNEXES[id]
          return (
            <rect
              key={id}
              x={a.x - a.width / 2}
              y={a.z - a.depth / 2}
              width={a.width}
              height={a.depth}
              rx="0.8"
              fill="#7a7369"
              stroke="#4d473f"
              strokeWidth="0.5"
            />
          )
        })}
        {BUILDING_IDS.map((id) => {
          const b = INC_BUILDINGS[id]
          const w = b.turn % 2 ? b.depth : b.width
          const d = b.turn % 2 ? b.width : b.depth
          return (
            <g key={id}>
              <rect
                x={b.x - w / 2}
                y={b.z - d / 2}
                width={w}
                height={d}
                rx="1.0"
                fill={id === 'lab' ? '#9e5c4a' : '#8a5244'}
                stroke="#3d2d24"
                strokeWidth="0.65"
              />
              <text x={b.x} y={b.z + 1.2} textAnchor="middle" fill="#fff3dd" fontSize="3.4" fontWeight="700">
                {id === 'shop' ? 'WIRE / ACID' : id === 'glass' ? 'FROST / STEM' : id === 'assembly' ? 'SEALEX HALL' : 'PHOTOMETRY'}
              </text>
            </g>
          )
        })}
        {FOCUS_IDS.map((id) => {
          const f = INC_FOCUSES[id]
          return <circle key={id} cx={f.x} cy={f.z} r="1.6" fill="#ffd48d" stroke="#2d2218" strokeWidth="0.5" />
        })}
        <circle cx={position.x} cy={position.z} r="2.1" fill="#5ce09e" stroke="#182b22" strokeWidth="0.7" />
      </svg>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button type="button" className={MAP_BUTTON} onClick={visitYard}>
          Central Courtyard
        </button>
        {BUILDING_IDS.map((id) => (
          <button key={id} type="button" className={MAP_BUTTON} onClick={() => enter(id)}>
            Enter {INC_BUILDINGS[id].name}
          </button>
        ))}
        {FOCUS_IDS.map((id) => (
          <button key={id} type="button" className={MAP_BUTTON} onClick={() => visit(id)}>
            Go to {INC_FOCUSES[id].name}
          </button>
        ))}
      </div>
    </>
  )
}

function ClaimCard({ claim }: { claim: IncandescentClaim }) {
  return (
    <div className="rounded-lg border border-[#d9c6a4] bg-[#fffcf4] p-3">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-serif text-sm font-semibold text-[#3b3024]">{claim.title}</h4>
        <span className="shrink-0 rounded-full border border-[#c8b38c] bg-[#f6ecd7] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#6f573a]">
          {incEvidenceLabel(claim)}
        </span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-[#5c4a38]">{claim.text}</p>
      <SourceLinks ids={claim.sourceRefs} />
    </div>
  )
}

export function IncandescentRecords({ room, chronology }: { room: IncRoom; chronology?: boolean }) {
  const [tab, setTab] = useState<'room' | 'timeline'>(chronology ? 'timeline' : 'room')
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={MAP_BUTTON}
          aria-pressed={tab === 'room'}
          onClick={() => setTab('room')}
        >
          Current Area Records
        </button>
        <button
          type="button"
          className={MAP_BUTTON}
          aria-pressed={tab === 'timeline'}
          onClick={() => setTab('timeline')}
        >
          1915–1941 Chronology ({INCANDESCENT_MILESTONES.length})
        </button>
      </div>
      <div className="space-y-2.5">
        {tab === 'room'
          ? INC_EVIDENCE[room].map((claim) => <ClaimCard key={claim.title} claim={claim} />)
          : INCANDESCENT_MILESTONES.map((claim) => <ClaimCard key={claim.title} claim={claim} />)}
      </div>
    </div>
  )
}

export function IncandescentHelp() {
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[#4f3f30]">
      <p>
        Walk the courtyard and four wings with <strong>WASD / Arrow keys</strong> or by clicking the floor. Press <strong>E</strong> near a glowing bench or pick any wing from the <strong>Campus Map</strong>.
      </p>
      <p>
        In the south <strong>Photometry &amp; Archive Hall</strong>, click directly on the 1936 A-19 bulb to inspect its coiled-coil filament, Dumet leads, tipless stem, or Pipkin inside frost, toggle <strong>Cutaway</strong>, or compare Single Coil vs. Double Coil across <strong>50 W / 60 W / 100 W</strong> benches.
      </p>
      <p>
        Start <strong>Build 1936 lamp</strong> to walk through double-helix winding, continuous H₂ annealing, acid mandrel dissolution, inside frosting, Dumet stem press, rotary Sealex sealing/filling, basing, and flash-aging.
      </p>
    </div>
  )
}

export function IncandescentTourCard({
  index,
  step,
  close,
}: {
  index: number
  step: (direction: -1 | 1) => void
  close: () => void
}) {
  const stop = INC_TOUR[index]
  if (!stop) return null
  return (
    <aside aria-label="Guided tour stop" className={PANEL}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#ffd48d]">
            Stop {index + 1} / {INC_TOUR.length} · {INC_FOCUSES[stop.focus].name}
          </p>
          <h2 className="mt-0.5 font-serif text-lg">{stop.title}</h2>
        </div>
        <button type="button" aria-label="Close guided tour" className="rounded p-1 hover:bg-[#493a28]" onClick={close}>
          <X className="size-4" />
        </button>
      </div>
      <p className={NOTE}>{stop.text}</p>
      <SourceLinks ids={stop.sourceRefs} dark />
      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" className={BUTTON} disabled={index === 0} onClick={() => step(-1)}>
          <ArrowLeft className="size-3.5" /> Prev
        </button>
        <button type="button" className={BUTTON} onClick={() => (index === INC_TOUR.length - 1 ? close() : step(1))}>
          {index === INC_TOUR.length - 1 ? (
            <>Finish <Check className="size-3.5" /></>
          ) : (
            <>Next <ArrowRight className="size-3.5" /></>
          )}
        </button>
      </div>
    </aside>
  )
}

export function IncandescentStationPanel({
  focus,
  run,
  selected,
  cutaway,
  readings,
  onCoil,
  onWatts,
  onVoltage,
  onToggleGas,
  onToggleFrost,
  onPower,
  onResetFilament,
  onRecord,
  onPart,
  onCutaway,
  onRecords,
  onVisit,
  onBuild,
}: {
  focus: IncFocus
  run: IncRun
  selected?: IncandescentPart
  cutaway: boolean
  readings: Partial<Record<IncCoilKind, number>>
  onCoil: (coil: IncCoilKind) => void
  onWatts: (watts: IncRatingWatts) => void
  onVoltage: (v: number) => void
  onToggleGas: () => void
  onToggleFrost: () => void
  onPower: () => void
  onResetFilament: () => void
  onRecord: (pct: number) => void
  onPart: (part?: IncandescentPart) => void
  onCutaway: () => void
  onRecords: (timeline?: boolean) => void
  onVisit: (focus: IncFocus) => void
  onBuild: () => void
}) {
  const { efficacyPct, electricalWatts, canRecord, rating } = incandescentMetrics(run)
  const room = INC_FOCUSES[focus].room
  const single = readings.coiled
  const dbl = readings['double-coil']

  return (
    <aside aria-label={INC_FOCUSES[focus].name} className={PANEL}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#ffd48d]">{INC_BUILDINGS[room].name}</p>
          <h2 className="mt-0.5 font-serif text-lg">{INC_FOCUSES[focus].name}</h2>
        </div>
        {focus === 'test' && (
          <button type="button" className={BUTTON} aria-pressed={cutaway} onClick={onCutaway}>
            <Eye className="size-3.5" /> {cutaway ? 'Whole bulb' : 'Cutaway'}
          </button>
        )}
      </div>

      {focus === 'test' ? (
        <div className="mt-2.5 space-y-2.5">
          {selected ? (
            <div className="rounded-lg border border-[#b08d57]/60 bg-[#352a1e] p-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffd48d]">
                  <Lightbulb className="size-3.5" /> {INCANDESCENT_PART_LABELS[selected]}
                </p>
                <button type="button" className="text-xs underline" onClick={() => onPart(undefined)}>
                  Show all parts
                </button>
              </div>
              <p className={NOTE}>{INCANDESCENT_PARTS[selected][0]}</p>
              <SourceLinks ids={INCANDESCENT_PARTS[selected].slice(1)} dark />
            </div>
          ) : (
            <div className="flex flex-wrap gap-1">
              {INCANDESCENT_PART_IDS.map((id) => (
                <button key={id} type="button" className={BUTTON} onClick={() => onPart(id)}>
                  {INCANDESCENT_PART_LABELS[id].split(' ')[0]}
                </button>
              ))}
            </div>
          )}

          {/* Nominal U.S. rating presets (50 / 60 / 100 W) */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#d9bd8d]">Nominal rating (Lamptech U.S. launch)</p>
            <div className="mt-1 grid grid-cols-3 gap-1.5">
              {INCANDESCENT_BENCH_RATINGS.map((r) => (
                <button
                  key={r.watts}
                  type="button"
                  className={BUTTON}
                  aria-pressed={run.watts === r.watts}
                  onClick={() => onWatts(r.watts)}
                >
                  {r.watts} W
                </button>
              ))}
            </div>
          </div>

          {/* Coil geometry toggle */}
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Filament geometry">
            <button type="button" className={BUTTON} aria-pressed={run.coil === 'coiled'} onClick={() => onCoil('coiled')}>
              <Scale className="size-3.5" /> Single coil
            </button>
            <button type="button" className={BUTTON} aria-pressed={run.coil === 'double-coil'} onClick={() => onCoil('double-coil')}>
              <Sparkles className="size-3.5" /> Double coil
            </button>
          </div>

          {/* Live simulation meters */}
          <div className="space-y-1.5 rounded-lg border border-[#c6a676]/40 bg-[#1e1812] p-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#d9bd8d]">Simulated relative efficacy</span>
              <span className="font-bold tabular-nums text-[#ffd48d]">{run.power && !run.broken ? `${efficacyPct}%` : '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#d9bd8d]">Modeled draw · {run.voltage} V</span>
              <span className="tabular-nums">{run.power && !run.broken ? `${electricalWatts} W` : 'Off'}</span>
            </div>
            <input
              aria-label="Supply voltage"
              type="range"
              min={60}
              max={160}
              value={run.voltage}
              onChange={(e) => onVoltage(e.currentTarget.valueAsNumber)}
              className="w-full accent-[#f0b45a]"
            />
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              <button type="button" className={BUTTON} onClick={run.broken ? onResetFilament : onPower}>
                <Power className="size-3.5" /> {run.broken ? 'Replace' : run.power ? 'Switch off' : 'Switch on'}
              </button>
              <button type="button" className={BUTTON} aria-pressed={run.gasFill > 0.5} onClick={onToggleGas}>
                {run.gasFill > 0.5 ? 'Ar fill 100%' : 'Vacuum'}
              </button>
              <button type="button" className={BUTTON} aria-pressed={run.insideFrost} onClick={onToggleFrost}>
                {run.insideFrost ? 'Pipkin frost' : 'Clear glass'}
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-[#b08d57]/50 bg-[#32271b] p-2.5 text-xs">
            <p className="text-[#e7d4b3]">{rating.note} Record both coils at {NOMINAL_VOLTAGE} V &amp; Ar fill (educational scale):</p>
            <button type="button" className={`${BUTTON} mt-2 w-full justify-center`} disabled={!canRecord} onClick={() => onRecord(efficacyPct)}>
              Record {run.coil === 'double-coil' ? 'double coil' : 'single coil'} reading
            </button>
            <p className="mt-1.5 font-semibold text-[#ffd48d]" role="status">
              Single: {single ?? '—'}% · Double: {dbl ?? '—'}%
            </p>
          </div>
        </div>
      ) : focus === 'archive' ? (
        <div className="mt-2.5 space-y-2.5">
          <p className={NOTE}>
            In actual 1936 GE operations, filament wire came from Cleveland Wire Works (Euclid), blanks from New Pitney Glass Works (1133 E. 152nd St.), assembly at Euclid Lamp Works (1814 E. 45th St.), and R&amp;D/photometry at Nela Park (NRHP #75001365).
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} onClick={() => onRecords(true)}>
              <BookOpen className="size-3.5" /> 1915–1941 Chronology
            </button>
            <button type="button" className={BUTTON} onClick={() => onVisit('test')}>
              Go to Photometry Bench
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2.5 space-y-2.5">
          {INC_EVIDENCE[room].map((claim) => (
            <div key={claim.title} className="rounded-lg border border-[#b08d57]/40 bg-[#1f1912] p-2.5">
              <p className="text-xs font-semibold text-[#ffd48d]">{claim.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#e2d1b4]">{claim.text}</p>
              <SourceLinks ids={claim.sourceRefs} dark />
            </div>
          ))}
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} onClick={onBuild}>
              Build 1936 lamp
            </button>
            <button type="button" className={BUTTON} onClick={() => onRecords(false)}>
              <BookOpen className="size-3.5" /> Records
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}
