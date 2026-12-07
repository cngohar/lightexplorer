import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Power, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  CFL_ADOPTION_BARRIERS,
  CFL_DESIGN_PATHS,
  CFL_MILESTONES,
  CFL_PART_IDS,
  CFL_PART_LABELS,
  CFL_PARTS,
  CFL_SL18_VARIANTS,
  type CflClaim,
  type CflDesignPathId,
  type CflPart,
  type CflVariantId,
} from '@/data/cfl-era'
import { getSources } from '@/data/sources'
import { STATUS_BUTTON } from '../campus/CampusJobHud'
import type { CampusPoint } from '../campus/campus-position'
import { cflEvidenceLabel, CFL_EVIDENCE, CFL_TOUR } from './cfl-evidence'
import {
  ANNEX_IDS,
  BUILDING_IDS,
  CFL_ANNEXES,
  CFL_BUILDINGS,
  CFL_FOCUSES,
  FOCUS_IDS,
  type CflBuilding,
  type CflFocus,
  type CflRoom,
} from './cfl-layout'
import { CFL_TASK_SWIVEL } from './CflInstruments'
import {
  CFL_HOLDERS,
  cflOutput,
  cflStage,
  evaluateCflFit,
  SL18_DIMENSIONS,
  type CflHolderId,
  type CflRun,
} from './cfl-simulation'

const BUTTON = `${STATUS_BUTTON} disabled:opacity-55 aria-pressed:border-[#f6c580] aria-pressed:bg-[#563b22]`
const MAP_BUTTON =
  'min-h-10 rounded-md border border-[#c8b79c] bg-[#fff9ec] px-3 text-left text-xs font-semibold text-[#4d3c2e] hover:bg-[#f1e2c7] focus-visible:outline-2 focus-visible:outline-[#426c72]'
const PANEL =
  'pointer-events-auto absolute inset-x-3 bottom-3 z-30 max-h-[50dvh] overflow-y-auto rounded-xl border border-[#c6a676]/70 bg-[#20272d]/95 p-3.5 text-[#fff1d5] shadow-xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[26rem] sm:max-h-[68dvh] sm:p-4'
const NOTE = 'mt-2 text-xs leading-relaxed text-[#e2d1b4]'

function SourceLinks({ ids, dark = false }: { ids: string[]; dark?: boolean }) {
  return (
    <div className={`mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs ${dark ? 'text-[#f0cc93]' : 'text-[#275863]'}`}>
      {getSources(ids).map(({ id, url, title }) => (
        <a key={id} href={url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {title}
        </a>
      ))}
    </div>
  )
}

export type CflOverlay = 'map' | 'records' | 'help'

const OVERLAYS: Record<CflOverlay, [string, string]> = {
  map: [
    'Philips Terneuzen (Reconstruction)',
    'Representative 1989 production setting for navigation; no dated 1980s room-by-room floor plan was recovered.',
  ],
  records: [
    'Terneuzen & CFL Records',
    'Dated patents, datasheets, and archive records support historical claims. Interpretive and simulated labels mark reconstructions.',
  ],
  help: [
    'Exploring Terneuzen (1980–1989)',
    'Walk the yard, SL production hall, test & fit bay, and 1985 warehouse to assemble and test the Philips SL-18.',
  ],
}

export function CflDialog({ kind, onClose, children }: { kind: CflOverlay | null; onClose: () => void; children: ReactNode }) {
  return (
    <Dialog open={kind !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      {kind && (
        <DialogContent className="max-h-[88dvh] max-w-2xl overflow-y-auto border-[#c8b79c] bg-[#fff9ee] text-[#46372a]">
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

export function CflMap({
  position,
  visit,
  enter,
  visitYard,
}: {
  position: CampusPoint
  visit: (focus: CflFocus) => void
  enter: (id: CflBuilding) => void
  visitYard: () => void
}) {
  return (
    <>
      <svg
        role="img"
        aria-label="Full-scale site plan of Philips Terneuzen along Mr. F.J. Haarmanweg (east) and Gerard Philipsweg (west): 1964 SL Production Hall, 1971 Hall 3 West Spine, Center Cross-Wing & twin Binnentuin courtyards, Gerard Philipsweg 1 South Wing, 1976 Office Wing, Gatehouse, and 1985 Warehouse."
        viewBox="-48 -40 104 86"
        className="max-h-[38dvh] w-full rounded-lg border border-[#d5c4a7] bg-[#e2e7e9]"
      >
        <rect x="-46" y="-38" width="100" height="82" rx="1.8" fill="#d2d9dc" />
        {/* Gent-Terneuzen Canal edge, Gerard Philipsweg (west) & Mr. F.J. Haarmanweg (east) */}
        <rect x="-46" y="-38" width="4.2" height="82" fill="#5d7d8f" />
        <rect x="-40.8" y="-37.5" width="4.5" height="81" fill="#6b747a" />
        <rect x="43.5" y="-37.5" width="6.5" height="81" fill="#5e676d" />
        <rect x="41.8" y="-37.5" width="1.6" height="81" fill="#9c6358" />
        {/* Twin Binnentuin courtyards & promenade paths */}
        <rect x="-20.5" y="-15" width="26.5" height="11" rx=".8" fill="#97ad8b" />
        <rect x="-20.5" y="5.8" width="26.5" height="17.5" rx=".8" fill="#97ad8b" />
        <path d="M -7 -15.5 V 31 M -21 4.5 H -2.5 M -12 23 H 25 M -10 -15 H 39" stroke="#f5efe1" strokeWidth="2.8" fill="none" />
        {ANNEX_IDS.map((id) => {
          const { x, z, width, depth } = CFL_ANNEXES[id]
          return (
            <rect
              key={id}
              x={x - width / 2}
              y={z - depth / 2}
              width={width}
              height={depth}
              rx=".5"
              fill="#b89f8d"
              stroke="#67584c"
              strokeWidth=".4"
            />
          )
        })}
        {BUILDING_IDS.map((id) => {
          const { x, z, width, depth, turn } = CFL_BUILDINGS[id]
          return (
            <rect
              key={id}
              width={width}
              height={depth}
              x={-width / 2}
              y={-depth / 2}
              rx=".6"
              transform={`translate(${x} ${z}) rotate(${-turn * 90})`}
              fill={id === 'warehouse' ? '#8b9ba3' : '#9c6e59'}
              stroke="#534942"
              strokeWidth=".55"
            />
          )
        })}
        <g fontFamily="system-ui, sans-serif" fontSize="2.7" fontWeight="650" textAnchor="middle" fill="#2d3439">
          <text x="-12" y="-31">1964 SL Production Hall</text>
          <text x="20.5" y="-30" fontSize="2.4">1976 Office</text>
          <text x="-27.5" y="4.5" fontSize="2.4" fill="#f5efe6" transform="rotate(-90 -27.5 4.5)">1971 Hall 3 (Test &amp; Fit)</text>
          <text x="-11" y="38.2" fontSize="2.4">South Wing (Gerard Philipsweg 1)</text>
          <text x="21.5" y="4.2">1985 Warehouse</text>
          <text x="-1.5" y="-8.5" fontSize="2.3" fill="#293d25">Binnentuin Noord</text>
          <text x="-0.5" y="10.4" fontSize="2.2" fill="#293d25">Binnentuin Zuid</text>
          <text x="46.8" y="6" fontSize="2.3" fill="#f2efe8" transform="rotate(-90 46.8 6)">Haarmanweg</text>
          <text x="-38.5" y="6" fontSize="2.1" fill="#f2efe8" transform="rotate(-90 -38.5 6)">Gerard Philipsweg</text>
          <text x="38.5" y="-4.5" fontSize="2.1">Gatehouse</text>
        </g>
        <circle cx={position.x} cy={position.z} r="1.45" fill="#145d6c" stroke="#fff8e6" strokeWidth=".45" />
      </svg>
      <p className="text-xs text-[#68563f]">
        Blue dot marks your location. Campus orientation and wings follow Haarmanweg 25 Kadaster footprints; interior room partitions remain a reconstruction.
      </p>
      <nav aria-label="Factory areas" className="flex flex-wrap gap-1.5">
        <button type="button" className={MAP_BUTTON} onClick={visitYard}>
          Haarmanweg Yard
        </button>
        {BUILDING_IDS.map((id) => (
          <button type="button" className={MAP_BUTTON} key={id} onClick={() => enter(id)}>
            {CFL_BUILDINGS[id].name}
          </button>
        ))}
      </nav>
      <nav aria-label="Workstations" className="flex flex-wrap gap-1.5 border-t border-[#ded0b8] pt-3">
        {FOCUS_IDS.map((id) => (
          <button type="button" className={MAP_BUTTON} key={id} onClick={() => visit(id)}>
            {CFL_FOCUSES[id].name}
          </button>
        ))}
      </nav>
    </>
  )
}

function Claim({ claim }: { claim: CflClaim }) {
  return (
    <li>
      <p className="text-sm font-semibold">
        {claim.title} <span className="ml-1 text-[11px] text-[#76522a]">{cflEvidenceLabel(claim)}</span>
      </p>
      <p className="mt-0.5 text-sm leading-relaxed">{claim.text}</p>
      <SourceLinks ids={claim.sourceRefs} />
    </li>
  )
}

export function CflRecords({ room, chronology }: { room: CflRoom; chronology: boolean }) {
  return (
    <div className="space-y-2.5">
      <details open={chronology || undefined} className="rounded-lg border border-[#e1d1b8] bg-[#faf0dc] p-3">
        <summary className="cursor-pointer font-semibold">CFL historical chronology (1973–2001+)</summary>
        <ol className="mt-3 space-y-3">
          {CFL_MILESTONES.map((claim) => (
            <Claim key={claim.title} claim={claim} />
          ))}
        </ol>
      </details>
      {(['yard', ...BUILDING_IDS] as const).map((id) => (
        <details
          key={id}
          open={(!chronology && id === room) || undefined}
          className="rounded-lg border border-[#e1d1b8] bg-[#faf0dc] p-3"
        >
          <summary className="cursor-pointer font-semibold">
            {id === 'yard' ? 'Factory Yard & Arrival' : CFL_BUILDINGS[id].name}
          </summary>
          <ul className="mt-3 space-y-3">
            {CFL_EVIDENCE[id].map((claim) => (
              <Claim key={claim.title} claim={claim} />
            ))}
          </ul>
        </details>
      ))}
    </div>
  )
}

export function CflHelp() {
  return (
    <ul className="space-y-2 text-sm">
      <li>Click or tap the ground to walk, or use WASD / arrow keys and press E near a station. The Map dialog jumps straight to any room or desk.</li>
      <li>Start the guided SL-18 assembly job from the header or the SL Assembly Workcell to carry the folded tube, magnetic control gear, diffuser, and E27 cap to the test bench.</li>
      <li>At the Test &amp; Spec Bench, press Space or click the switch to fire the starter and watch the simulated run-up next to a 75 W GLS reference, or inspect all 10 cutaway SL-18 parts.</li>
      <li>Visit the Household Holder Fit Station to test 160 × 72 mm clearance and 520 g support, and the 1985 Warehouse for adoption barriers.</li>
    </ul>
  )
}

export function CflStationPanel({
  focus,
  run,
  selected,
  cutaway,
  activePath,
  holderId,
  workLampOn,
  workLampAim,
  onPath,
  onHolder,
  onToggleWorkLamp,
  onAimWorkLamp,
  onPower,
  onVariant,
  onToggle100Hz,
  onPart,
  onCutaway,
  onRecords,
  onVisit,
  onBuild,
}: {
  focus: CflFocus
  run: CflRun
  selected?: CflPart
  cutaway: boolean
  activePath: CflDesignPathId
  holderId: CflHolderId
  workLampOn: boolean
  workLampAim: number
  onPath: (path: CflDesignPathId) => void
  onHolder: (holder: CflHolderId) => void
  onToggleWorkLamp: () => void
  onAimWorkLamp: (aim: number) => void
  onPower: () => void
  onVariant: (variant: CflVariantId) => void
  onToggle100Hz: () => void
  onPart: (part: CflPart) => void
  onCutaway: () => void
  onRecords: (chronology?: boolean) => void
  onVisit: (id: CflFocus) => void
  onBuild: () => void
}) {
  const [tab, setTab] = useState<'run' | 'parts'>('run')
  const spec = CFL_SL18_VARIANTS[run.variant]
  const outputPct = Math.round(cflOutput(run) * 100)
  const pathInfo = CFL_DESIGN_PATHS.find((p) => p.id === activePath) ?? CFL_DESIGN_PATHS[0]
  const fit = evaluateCflFit(holderId)
  const partInfo = selected ? CFL_PARTS[selected] : undefined

  return (
    <section aria-label={CFL_FOCUSES[focus].name + ' controls'} className={PANEL}>
      {focus === 'paths' && (
        <>
          <h2 className="font-serif text-xl">Compact lamp design paths</h2>
          <p className={NOTE}>
            After the 1973 oil crisis, designers tried distinct geometries to fit fluorescent efficiency into household sockets.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Compact lamp designs">
            {CFL_DESIGN_PATHS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={BUTTON}
                aria-pressed={activePath === item.id}
                onClick={() => onPath(item.id)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className="mt-2.5 rounded-md border border-[#a78e64]/45 bg-[#171d22] p-2.5 text-xs">
            <p className="font-semibold text-[#ffd48d]">
              {pathInfo.name} · {pathInfo.date}
            </p>
            <p className="mt-1 text-[#e8dac0]">{pathInfo.architecture}</p>
            <p className="mt-1 text-[#cbd7dd]">{pathInfo.status} — {pathInfo.note}</p>
            <SourceLinks ids={[...pathInfo.sourceRefs]} dark />
          </div>
          <button type="button" className={`${BUTTON} mt-2`} onClick={() => onVisit('assembly')}>
            Walk to SL Assembly Workcell <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </>
      )}

      {focus === 'engineering' && (
        <>
          <p className="text-xs font-semibold text-[#f3cc91]">Attribution &amp; floor-plan note</p>
          <h2 className="mt-0.5 font-serif text-xl">PL-line engineering (1986 thesis)</h2>
          <p className={NOTE}>
            J.H.C. Reinders’ 1986 TU/e thesis documents mechanized assembly for pin-based <strong>PL</strong> lamps (including a Terneuzen variant). It is not the floor plan or assembly line for the integral screw-base <strong>SL-18</strong>.
          </p>
          <p className={NOTE}>
            Rare-earth aluminate phosphor R&amp;D and the 1976 SL1000 prototype are documented in Eindhoven; a local Terneuzen history citing De Stem (29 March 1980) states the first energy-saving lamp was developed in Terneuzen that March. Both records are kept distinct.
          </p>
          <SourceLinks ids={['tue-reinders-1986', 'philips-tech-review-1977', 'zeeland-philips-terneuzen']} dark />
          <button type="button" className={`${BUTTON} mt-3`} onClick={() => onRecords(true)}>
            <BookOpen className="size-4" aria-hidden="true" /> Read CFL chronology
          </button>
        </>
      )}

      {focus === 'assembly' && (
        <>
          <h2 className="font-serif text-xl">Worker-based SL assembly</h2>
          <p className={NOTE}>
            A 1989 archive record documents employees producing SL lamps at Terneuzen (manual SL assembly remained active until 1995). This station provides a simplified reconstruction of assembling the 1980 SL-18 parts.
          </p>
          <label className="mt-2 block border-t border-[#a78e64]/40 pt-2 text-xs font-semibold">
            <span className="flex justify-between gap-2">
              <span>Bench work light aim</span>
              <span className="tabular-nums text-[#ffd398]">{workLampAim}°</span>
            </span>
            <input
              type="range"
              className="block h-7 w-full cursor-pointer accent-[#efbc68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd48d]"
              min={-CFL_TASK_SWIVEL}
              max={CFL_TASK_SWIVEL}
              value={workLampAim}
              aria-label="Bench work light aim"
              aria-valuetext={`${workLampAim} degrees`}
              onChange={(event) => onAimWorkLamp(event.currentTarget.valueAsNumber)}
            />
          </label>
          <SourceLinks ids={['zeeland-philips-terneuzen', 'philips-sl18-1980-uk']} dark />
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} aria-pressed={workLampOn} onClick={onToggleWorkLamp}>
              Work light
            </button>
            <button type="button" className={BUTTON} onClick={onBuild}>
              Start / resume SL-18 assembly job
            </button>
            <button type="button" className={BUTTON} onClick={() => onVisit('test')}>
              Walk to Test Station <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}

      {focus === 'test' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <h2 className="font-serif text-xl">Philips SL-18 Test Station</h2>
            <span className="text-xs text-[#f3cc91]">Simulated run-up</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} onClick={onPower}>
              <Power className="size-3.5" aria-hidden="true" />
              {run.power ? 'Open 240 V switch' : 'Close 240 V switch'}
            </button>
            <button type="button" className={BUTTON} aria-pressed={run.show100Hz} onClick={onToggle100Hz}>
              100 Hz modulation
            </button>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-3 text-xs text-[#f2daba]">
            <span role="status" className="font-semibold">
              {cflStage(run)}
            </span>
            <span className="tabular-nums">{outputPct}% simulated output</span>
          </div>
          <progress
            aria-label="Simulated SL-18 light output"
            value={outputPct}
            max={100}
            className="mt-1 block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-[#39454e] [&::-moz-progress-bar]:bg-[#efbc68] [&::-webkit-progress-bar]:bg-[#39454e] [&::-webkit-progress-value]:bg-[#efbc68]"
          />
          <p className="mt-1 text-[11px] leading-relaxed text-[#d7cab2]">
            1980 sheet claims ignition within 2 s on 240 V; warm-up animation is a simplified model of collector accounts (~3–4 min to full output, 100 Hz modulation on 50 Hz mains).
          </p>

          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#a78e64]/40 pt-2" role="group" aria-label="Test station view">
            <button type="button" className={BUTTON} aria-pressed={tab === 'run'} onClick={() => setTab('run')}>
              Catalog specs vs 75 W GLS
            </button>
            <button type="button" className={BUTTON} aria-pressed={tab === 'parts'} onClick={() => setTab('parts')}>
              SL-18 cutaway parts (10)
            </button>
          </div>

          {tab === 'run' ? (
            <div className="mt-2 space-y-2">
              <div className="flex flex-wrap gap-1">
                {(Object.keys(CFL_SL18_VARIANTS) as CflVariantId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={BUTTON}
                    aria-pressed={run.variant === id}
                    onClick={() => onVariant(id)}
                  >
                    {CFL_SL18_VARIANTS[id].label}
                  </button>
                ))}
              </div>
              <dl className="grid grid-cols-2 gap-1.5 rounded-md border border-[#a78e64]/45 bg-[#171d22] p-2.5 text-xs">
                <div>
                  <dt className="text-[#c9b799]">Rated power</dt>
                  <dd className="font-semibold">{spec.watts} W (vs {spec.comparatorWatts} W GLS)</dd>
                </div>
                <div>
                  <dt className="text-[#c9b799]">Rated life</dt>
                  <dd className="font-semibold">{spec.lifeHours.toLocaleString()} hours</dd>
                </div>
                <div>
                  <dt className="text-[#c9b799]">Published output</dt>
                  <dd className="font-semibold">
                    {spec.lumens ? `${spec.lumens} lm (vs ${spec.comparatorLumens} lm GLS)` : 'Not listed on this sheet'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#c9b799]">Control gear</dt>
                  <dd className="font-semibold">{spec.ballast}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#c9b799]">Record context</dt>
                  <dd>{spec.market} · {spec.dimensions}</dd>
                </div>
              </dl>
              <SourceLinks ids={[...spec.sourceRefs]} dark />
              <button type="button" className={BUTTON} onClick={() => onVisit('fit')}>
                Check 520 g household holder fit <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="mt-2">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Inspect SL-18 components">
                <button type="button" className={BUTTON} aria-pressed={cutaway} onClick={onCutaway}>
                  {cutaway ? 'Close outer bulb' : 'Cutaway outer bulb'}
                </button>
                {CFL_PART_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={BUTTON}
                    aria-pressed={selected === id}
                    onClick={() => onPart(id)}
                  >
                    {CFL_PART_LABELS[id]}
                  </button>
                ))}
              </div>
              {cutaway && (
                <p className={NOTE}>
                  When lit, the UV line remains at Low; Medium shows one schematic marker and High shows three. The markers are an illustration of the discharge path.
                </p>
              )}
              {partInfo && (
                <div className="mt-2 border-t border-[#a78e64]/40 pt-1.5">
                  <p className={NOTE}>{partInfo[0]}</p>
                  <SourceLinks ids={partInfo.slice(1)} dark />
                </div>
              )}
            </div>
          )}
        </>
      )}

      {focus === 'fit' && (
        <>
          <h2 className="font-serif text-xl">Household holder fit check</h2>
          <p className={NOTE}>
            Philips’ 1980 sheet lists the SL-18 at {SL18_DIMENSIONS.lengthMm} mm × {SL18_DIMENSIONS.diameterMm} mm and {SL18_DIMENSIONS.massGrams} g—requiring indoor temperatures above 5 °C, clearance, and sturdy socket support.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Simulated household holders">
            {CFL_HOLDERS.map((holder) => (
              <button
                key={holder.id}
                type="button"
                className={BUTTON}
                aria-pressed={holderId === holder.id}
                onClick={() => onHolder(holder.id)}
              >
                {holder.name}
              </button>
            ))}
          </div>
          <div className="mt-2.5 rounded-md border border-[#a78e64]/45 bg-[#171d22] p-2.5 text-xs">
            <p className={`font-semibold ${fit.fits ? 'text-[#8ad49c]' : 'text-[#f2a08c]'}`}>
              {fit.fits && <Check className="mr-1 inline size-3.5" aria-hidden="true" />}
              {fit.holder.verdict}
            </p>
            <p className="mt-1 text-[#d7cab2]">
              Fitting limits: {fit.holder.maxLengthMm} × {fit.holder.maxDiameterMm} mm max · {fit.holder.maxMassGrams} g support rating
            </p>
          </div>
          <SourceLinks ids={['philips-sl18-1980-uk']} dark />
          <button type="button" className={`${BUTTON} mt-2`} onClick={() => onVisit('dispatch')}>
            Walk to 1985 Warehouse &amp; Adoption <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </>
      )}

      {focus === 'dispatch' && (
        <>
          <h2 className="font-serif text-xl">Warehouse &amp; adoption barriers</h2>
          <p className={NOTE}>
            Terneuzen opened an energy-saving-lamp warehouse in 1985. Despite saving roughly 76% electrical power versus a 75 W GLS, household adoption took decades:
          </p>
          <ul className="mt-2 space-y-2 text-xs">
            {CFL_ADOPTION_BARRIERS.map((barrier) => (
              <li key={barrier.title} className="rounded-md border border-[#a78e64]/40 bg-[#171d22] p-2">
                <p className="font-semibold text-[#ffd48d]">{barrier.title}</p>
                <p className="mt-0.5 text-[#e2d1b4]">{barrier.text}</p>
              </li>
            ))}
          </ul>
          <SourceLinks ids={['zeeland-philips-terneuzen', 'pnnl-cfl-america', 'elpais-sl-1980']} dark />
          <button type="button" className={`${BUTTON} mt-2`} onClick={() => onRecords(true)}>
            <BookOpen className="size-4" aria-hidden="true" /> Open full CFL chronology
          </button>
        </>
      )}
    </section>
  )
}

export function CflTourCard({
  index,
  step,
  close,
}: {
  index: number
  step: (direction: -1 | 1) => void
  close: () => void
}) {
  const stop = CFL_TOUR[index]
  return (
    <section className={PANEL} aria-label="Terneuzen guided tour">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#f3cc91]">
            Tour stop {index + 1} of {CFL_TOUR.length}
          </p>
          <h2 className="mt-1 font-serif text-xl" aria-live="polite">
            {stop.title}
          </h2>
        </div>
        <button type="button" className={BUTTON} onClick={close} aria-label="Close guided tour">
          <X className="size-4" />
        </button>
      </div>
      <p className={NOTE}>{stop.text}</p>
      <SourceLinks ids={stop.sourceRefs} dark />
      <div className="mt-3 flex justify-between gap-2">
        <button type="button" className={BUTTON} disabled={index === 0} onClick={() => step(-1)}>
          <ArrowLeft className="size-4" aria-hidden="true" /> Previous
        </button>
        <button type="button" className={BUTTON} onClick={() => step(1)}>
          {index === CFL_TOUR.length - 1 ? 'Finish tour' : 'Next stop'} <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
