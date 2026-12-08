'use client'

import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Flame, NotebookPen, Power, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  LED_EPITAXY_LAYERS,
  LED_LPRIZE_LIFETIME_RECORDS,
  LED_MILESTONES,
  LED_ORIGIN_EXHIBITS,
  LED_PART_DETAILS,
  LED_PART_LABELS,
  LED_PRODUCT_RECORDS,
  LED_SUMMARY_DISCREPANCY_NOTE,
  LED_SYSTEM_PARTS,
  LED_WHITE_MODES,
  type LedClaim,
  type LedEpitaxyLayerId,
  type LedOriginId,
  type LedProductRecordId,
  type LedSystemPart,
  type LedWhiteMode,
} from '@/data/led-era'
import { getSources } from '@/data/sources'
import { STATUS_BUTTON } from '../campus/CampusJobHud'
import type { CampusPoint } from '../campus/campus-position'
import { LED_EVIDENCE, LED_TOUR, ledEvidenceLabel } from './led-evidence'
import type { LedChapter } from './led-campaign'
import {
  ANNEX_IDS,
  BUILDING_IDS,
  FOCUS_IDS,
  LED_ANNEXES,
  LED_BUILDINGS,
  LED_FOCUSES,
  type LedBuilding,
  type LedFocus,
  type LedRoom,
} from './led-layout'
import {
  ledSimulatedReading,
  ledSpectrumCurve,
  ledThermalStatus,
  type LedNotebookEntry,
} from './led-simulation'

const BUTTON = `${STATUS_BUTTON} disabled:opacity-55 aria-pressed:border-[#8dc4f5] aria-pressed:bg-[#23496e]`
const LAYER_CHIP_LABEL: Record<LedEpitaxyLayerId, string> = {
  sapphire: '1. Sapphire',
  buffer: '2. AlN/GaN Buffer',
  'n-gan': '3. n-GaN',
  active: '4. InGaN Active',
  'p-gan': '5. p-GaN',
}
const MAP_BUTTON =
  'min-h-10 rounded-md border border-[#b5c2cc] bg-[#f7fafc] px-3 py-1.5 text-left text-xs font-semibold text-[#1e2c38] hover:bg-[#e5eff7] focus-visible:outline-2 focus-visible:outline-[#2b6496]'
const PANEL =
  'pointer-events-auto absolute inset-x-3 bottom-3 z-30 max-h-[54dvh] overflow-y-auto rounded-xl border border-[#8fb3d4]/70 bg-[#18212b]/95 p-3.5 text-[#eef4fa] shadow-xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[27rem] sm:max-h-[70dvh] sm:p-4'
const NOTE = 'mt-2 text-xs leading-relaxed text-[#ccdae7]'

function SourceLinks({ ids, dark = false }: { ids: string[]; dark?: boolean }) {
  return (
    <div className={`mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs ${dark ? 'text-[#9ac6f0]' : 'text-[#245987]'}`}>
      {getSources(ids).map(({ id, url, title }) => (
        <a key={id} href={url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {title}
        </a>
      ))}
    </div>
  )
}

export type LedOverlay = 'map' | 'records' | 'notebook' | 'help'

const OVERLAYS: Record<LedOverlay, [string, string]> = {
  map: [
    'Anan Research & DOE Exhibit Campus (Reconstruction)',
    'Interpretive campus layout: exact 1990s Nichia laboratory floor plans were not recovered. The U.S. DOE L Prize bay sits in a separate annex.',
  ],
  records: [
    'LED Records & Chronology (1907–2013)',
    'Historical records, interpretive reconstructions, and simulated visuals are labeled separately.',
  ],
  notebook: [
    'Photometric & System Notebook',
    'Saved readings distinguish documented historical specifications from simulated dimmed measurements.',
  ],
  help: [
    'Exploring the LED General Lighting Campus',
    'Walk the Origins Gallery, Nitride & White-Light Pavilion, DOE Verification Annex, and Application Yard, or follow the 6-chapter Campaign.',
  ],
}

export function LedDialog({
  kind,
  onClose,
  children,
}: {
  kind: LedOverlay | null
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Dialog open={kind !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      {kind && (
        <DialogContent className="max-h-[88dvh] max-w-2xl overflow-y-auto border-[#b5c2cc] bg-[#f8fbfe] text-[#1f2b36]">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">{OVERLAYS[kind][0]}</DialogTitle>
            <DialogDescription className="text-[#4c5e6e]">{OVERLAYS[kind][1]}</DialogDescription>
          </DialogHeader>
          {children}
        </DialogContent>
      )}
    </Dialog>
  )
}

export function LedMap({
  position,
  visit,
  enter,
  visitYard,
}: {
  position: CampusPoint
  visit: (focus: LedFocus) => void
  enter: (id: LedBuilding) => void
  visitYard: () => void
}) {
  return (
    <>
      <svg
        role="img"
        aria-label="Full-scale interpretive campus map of 491 Oka Anan (Phosphor Plant, Tokushima Research Hall, HQ Block, Signal Pavilion, Origins Gallery) and the separated off-site U.S. DOE L Prize Annex."
        viewBox="-48 -38 100 78"
        className="max-h-[40dvh] w-full rounded-lg border border-[#c3d0db] bg-[#e2e9ef]"
      >
        <rect x="-46" y="-36" width="96" height="72" rx="1.6" fill="#d5dfe7" />
        {/* East service road & South Kaminaka-cho access drive */}
        <rect x="16.3" y="-35" width="4.4" height="70" fill="#687279" />
        <rect x="-31" y="25.7" width="54" height="4.6" fill="#687279" />
        {/* Promenade walkways & reflecting basin */}
        <rect x="-17" y="1.9" width="40" height="4.2" fill="#eef2f5" />
        <rect x="-6.3" y="-14" width="4.6" height="36" fill="#eef2f5" />
        <rect x="-6.6" y="-3.8" width="5.2" height="2.6" rx="0.3" fill="#52829e" />
        {/* Contextual Anan campus wings */}
        {ANNEX_IDS.map((id) => {
          const a = LED_ANNEXES[id]
          return (
            <rect
              key={id}
              x={a.x - a.width / 2}
              y={a.z - a.depth / 2}
              width={a.width}
              height={a.depth}
              rx="0.6"
              fill="#9ba8b4"
              opacity="0.72"
            />
          )
        })}
        {/* Playable pavilions */}
        <rect x="-32" y="-4" width="16" height="16" rx="0.6" fill="#73977b" opacity="0.9" />
        <rect x="-23" y="-27" width="38" height="14" rx="0.6" fill="#5897c8" opacity="0.9" />
        <rect x="23" y="-5" width="16" height="18" rx="0.6" fill="#c99352" opacity="0.9" />
        {/* Labels */}
        <text x="-33" y="-18.5" textAnchor="middle" fill="#23313d" fontSize="2.0" fontWeight="bold">PHOSPHOR PLANT</text>
        <text x="29.5" y="-19.5" textAnchor="middle" fill="#23313d" fontSize="2.0" fontWeight="bold">491 OKA HQ</text>
        <text x="-25" y="22.5" textAnchor="middle" fill="#23313d" fontSize="1.95" fontWeight="bold">1994–95 SIGNALS</text>
        <text x="-24" y="9.5" textAnchor="middle" fill="#fff" fontSize="2.1" fontWeight="bold">ORIGINS</text>
        <text x="-4" y="-15.5" textAnchor="middle" fill="#fff" fontSize="1.9" fontWeight="bold">TOKUSHIMA RESEARCH HALL (ANAN)</text>
        <text x="31" y="10.6" textAnchor="middle" fill="#fff" fontSize="1.65" fontWeight="bold">OFF-SITE DOE ANNEX</text>
        <text x="-4" y="21.5" textAnchor="middle" fill="#23313d" fontSize="1.95" fontWeight="bold">APPLICATION YARD</text>
        {/* Stations */}
        {FOCUS_IDS.map((id) => {
          const f = LED_FOCUSES[id]
          return (
            <circle
              key={id}
              cx={f.x}
              cy={f.z}
              r={1.35}
              fill="#fff7dc"
              stroke="#1f2b36"
              strokeWidth="0.45"
              onClick={() => visit(id)}
              className="cursor-pointer"
            />
          )
        })}
        {/* Player marker */}
        <circle cx={position.x} cy={position.z} r={1.65} fill="#234f78" stroke="#ffffff" strokeWidth="0.55" />
      </svg>

      <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
        <button type="button" className={MAP_BUTTON} onClick={visitYard}>
          Central Courtyard
        </button>
        {BUILDING_IDS.map((id) => (
          <button key={id} type="button" className={MAP_BUTTON} onClick={() => enter(id)}>
            Enter {LED_BUILDINGS[id].name}
          </button>
        ))}
        {FOCUS_IDS.map((id) => (
          <button key={id} type="button" className={MAP_BUTTON} onClick={() => visit(id)}>
            Station: {LED_FOCUSES[id].name}
          </button>
        ))}
      </div>
    </>
  )
}

function ClaimList({ claims }: { claims: readonly LedClaim[] }) {
  return (
    <ul className="space-y-2.5">
      {claims.map((claim) => (
        <li key={claim.title} className="rounded-lg border border-[#cad6e0] bg-white p-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-sm text-[#1e2c38]">{claim.title}</strong>
            <span className="rounded-full border border-[#96adc0] bg-[#eef4f8] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#264c6e]">
              {ledEvidenceLabel(claim)}
            </span>
          </div>
          <p className="mt-1 leading-relaxed text-[#354654]">{claim.text}</p>
          <SourceLinks ids={claim.sourceRefs} />
        </li>
      ))}
    </ul>
  )
}

export function LedRecords({ room, initialTab }: { room: LedRoom; initialTab: 'room' | 'chronology' | 'lprize' }) {
  const [tab, setTab] = useState<'room' | 'chronology' | 'lprize'>(initialTab)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Records sections">
        <button type="button" className={MAP_BUTTON} aria-pressed={tab === 'room'} onClick={() => setTab('room')}>
          This location ({room === 'yard' ? 'Courtyard' : LED_BUILDINGS[room].sign})
        </button>
        <button type="button" className={MAP_BUTTON} aria-pressed={tab === 'chronology'} onClick={() => setTab('chronology')}>
          Full chronology (1907–2013)
        </button>
        <button type="button" className={MAP_BUTTON} aria-pressed={tab === 'lprize'} onClick={() => setTab('lprize')}>
          L Prize records &amp; lifetime
        </button>
      </div>

      {tab === 'room' && <ClaimList claims={LED_EVIDENCE[room]} />}
      {tab === 'chronology' && <ClaimList claims={LED_MILESTONES} />}
      {tab === 'lprize' && (
        <div className="space-y-3 text-xs">
          <p className="rounded-md border border-[#c9b489] bg-[#fffaf0] p-2.5 text-[#493b28]">
            {LED_SUMMARY_DISCREPANCY_NOTE}
          </p>
          <ul className="space-y-2">
            {LED_LPRIZE_LIFETIME_RECORDS.map((item) => (
              <li key={item.date} className="rounded-lg border border-[#cad6e0] bg-white p-3">
                <p className="font-bold text-[#234f78]">
                  {item.date} · {item.title}
                </p>
                <p className="mt-1 text-[#354654]">{item.detail}</p>
                <SourceLinks ids={[...item.sourceRefs]} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export function LedNotebookDialog({
  entries,
  onClear,
}: {
  entries: LedNotebookEntry[]
  onClear: () => void
}) {
  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[#435565]">
          {entries.length === 0
            ? 'No readings saved yet. Power on the Photometric Test Bay and log the 2011 entry or 2012 production lamp.'
            : `${entries.length} reading${entries.length === 1 ? '' : 's'} logged locally.`}
        </p>
        {entries.length > 0 && (
          <button type="button" className={MAP_BUTTON} onClick={onClear}>
            Clear notebook
          </button>
        )}
      </div>
      {entries.length > 0 && (
        <ul className="space-y-2">
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-lg border border-[#cad6e0] bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>{entry.recordLabel}</strong>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    entry.status === 'Historical record'
                      ? 'bg-[#e3f2eb] text-[#1c6641]'
                      : 'bg-[#fdf1dc] text-[#845318]'
                  }`}
                >
                  {entry.status}
                </span>
              </div>
              <p className="mt-1 text-[#344554]">
                {entry.watts} W · {entry.lumens} lm
                {entry.efficacy !== null ? ` · ${entry.efficacy} lm/W` : ''} · {entry.cctK} K
                {entry.cri !== null ? ` · CRI ${entry.cri}` : ''}
              </p>
              <p className="mt-0.5 text-[11px] text-[#667888]">Logged at {entry.timestamp}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function LedHelp() {
  return (
    <div className="space-y-2.5 text-sm text-[#2c3b48]">
      <p>
        Use <strong>WASD / Arrow keys</strong> or click any floor or path to walk across the courtyard and inside the three pavilions. Click a bench or press <strong>E</strong> near a station to inspect it.
      </p>
      <p>
        Open <strong>Campaign</strong> for the 6 dated chapters (1962–2013), or use <strong>Map</strong>, <strong>Campus Records</strong>, <strong>Guided Tour</strong>, and <strong>Notebook</strong> directly from the top bar.
      </p>
      <p>
        Unlike earlier arc and fluorescent lamps, the LED switches turn on immediately with zero warm-up delay. Simulated dimming, spectra, and junction thermal estimates never overwrite historical product specifications.
      </p>
    </div>
  )
}

export function LedTourCard({
  index,
  step,
  close,
}: {
  index: number
  step: (delta: 1 | -1) => void
  close: () => void
}) {
  const stop = LED_TOUR[index]
  if (!stop) return null
  return (
    <aside aria-label="Guided tour stop" className={PANEL}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#98c6f0]">
          Stop {index + 1} / {LED_TOUR.length}
        </p>
        <button
          type="button"
          aria-label="Close guided tour"
          onClick={close}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#8fb3d4]/50 text-[#eef4fa] hover:bg-[#243444]"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <h2 className="mt-1 font-serif text-xl">{stop.title}</h2>
      <p className={NOTE}>{stop.text}</p>
      <SourceLinks ids={stop.sourceRefs} dark />
      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" className={BUTTON} disabled={index <= 0} onClick={() => step(-1)}>
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Back
        </button>
        <button type="button" className={BUTTON} onClick={() => (index + 1 < LED_TOUR.length ? step(1) : close())}>
          {index + 1 < LED_TOUR.length ? (
            <>
              Next <ArrowRight className="size-3.5" aria-hidden="true" />
            </>
          ) : (
            'Finish tour'
          )}
        </button>
      </div>
    </aside>
  )
}

function SpectrumChart({ mode }: { mode: LedWhiteMode }) {
  const pts = ledSpectrumCurve(mode)
  const w = 260
  const h = 74
  const d = pts
    .map((p, i) => {
      const x = (i / (pts.length - 1)) * w
      const y = h - 8 - p.intensity * (h - 16)
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <div className="mt-2 rounded-md border border-[#6e8ba6]/45 bg-[#111921] p-2">
      <div className="flex items-center justify-between text-[10px] text-[#a5bfd6]">
        <span>Simulated relative spectrum (410–690 nm)</span>
        <span>Explanatory model</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-1 h-16 w-full" role="img" aria-label={`Simulated spectrum for ${LED_WHITE_MODES[mode].label}`}>
        <defs>
          <linearGradient id="led-spec-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#525eff" />
            <stop offset="22%" stopColor="#268eff" />
            <stop offset="50%" stopColor="#42d46a" />
            <stop offset="72%" stopColor="#f2c83d" />
            <stop offset="100%" stopColor="#ef432c" />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="url(#led-spec-grad)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

export function LedStationPanel({
  focus,
  originId,
  inspectedOrigins,
  onSelectOrigin,
  nitrideLayer,
  inspectedLayers,
  nitrideLit,
  onSelectNitrideLayer,
  onToggleNitrideLit,
  whiteMode,
  testedWhiteModes,
  whitePower,
  onSelectWhiteMode,
  onToggleWhitePower,
  systemPart,
  inspectedParts,
  systemCutaway,
  systemExploded,
  heatsinkMounted,
  systemPower,
  onSelectSystemPart,
  onToggleSystemCutaway,
  onToggleSystemExploded,
  onToggleHeatsink,
  onToggleSystemPower,
  productId,
  bayPower,
  dimmer,
  loggedProductIds,
  onSelectProduct,
  onToggleBayPower,
  onChangeDimmer,
  onLogNotebook,
  onOpenNotebook,
  yardPower,
  yardAimDeg,
  yardLens,
  onToggleYardPower,
  onChangeYardAim,
  onChangeYardLens,
  onRecords,
  onVisit,
  activeChapter,
  chapterDone,
  onNextChapter,
}: {
  focus: LedFocus
  originId: LedOriginId
  inspectedOrigins: LedOriginId[]
  onSelectOrigin: (id: LedOriginId) => void
  nitrideLayer: LedEpitaxyLayerId
  inspectedLayers: LedEpitaxyLayerId[]
  nitrideLit: boolean
  onSelectNitrideLayer: (id: LedEpitaxyLayerId) => void
  onToggleNitrideLit: () => void
  whiteMode: LedWhiteMode
  testedWhiteModes: LedWhiteMode[]
  whitePower: boolean
  onSelectWhiteMode: (mode: LedWhiteMode) => void
  onToggleWhitePower: () => void
  systemPart?: LedSystemPart
  inspectedParts: LedSystemPart[]
  systemCutaway: boolean
  systemExploded: boolean
  heatsinkMounted: boolean
  systemPower: boolean
  onSelectSystemPart: (part: LedSystemPart) => void
  onToggleSystemCutaway: () => void
  onToggleSystemExploded: () => void
  onToggleHeatsink: () => void
  onToggleSystemPower: () => void
  productId: LedProductRecordId
  bayPower: boolean
  dimmer: number
  loggedProductIds: LedProductRecordId[]
  onSelectProduct: (id: LedProductRecordId) => void
  onToggleBayPower: () => void
  onChangeDimmer: (value: number) => void
  onLogNotebook: () => void
  onOpenNotebook: () => void
  yardPower: boolean
  yardAimDeg: number
  yardLens: 'white' | 'green'
  onToggleYardPower: () => void
  onChangeYardAim: (deg: number) => void
  onChangeYardLens: (lens: 'white' | 'green') => void
  onRecords: (tab?: 'room' | 'chronology' | 'lprize') => void
  onVisit: (next: LedFocus) => void
  activeChapter: LedChapter | null
  chapterDone: boolean
  onNextChapter: () => void
}) {
  const originExhibit = LED_ORIGIN_EXHIBITS.find((e) => e.id === originId) ?? LED_ORIGIN_EXHIBITS[0]
  const layerInfo = LED_EPITAXY_LAYERS.find((l) => l.id === nitrideLayer) ?? LED_EPITAXY_LAYERS[0]
  const whiteSpec = LED_WHITE_MODES[whiteMode]
  const partInfo = systemPart ? LED_PART_DETAILS[systemPart] : undefined
  const thermal = ledThermalStatus(systemPower, 1, heatsinkMounted)
  const product = LED_PRODUCT_RECORDS[productId]
  const reading = ledSimulatedReading(productId, dimmer, bayPower)

  return (
    <section aria-label={`${LED_FOCUSES[focus].name} controls`} className={PANEL}>
      {activeChapter && activeChapter.focus === focus && chapterDone && (
        <div className="mb-2.5 rounded-md border border-[#56a674] bg-[#143322] p-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-semibold text-[#8ae8ab]">
              <Check className="size-3.5" aria-hidden="true" />
              Chapter {activeChapter.id} complete
            </span>
            {activeChapter.id < 6 && (
              <button
                type="button"
                onClick={onNextChapter}
                className="inline-flex min-h-8 items-center gap-1 rounded bg-[#f0c778] px-2.5 text-[11px] font-bold text-[#1f2933] hover:bg-[#ffd68a]"
              >
                Next: Chapter {activeChapter.id + 1} <ArrowRight className="size-3" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="mt-1 text-[11px] text-[#cde9d7]">{activeChapter.result}</p>
        </div>
      )}
      {focus === 'origin' && (
        <>
          <h2 className="font-serif text-xl">Origins &amp; Indicator Exhibits (1962–1993)</h2>
          <p className={NOTE}>
            Inspect all four dated devices ({inspectedOrigins.length}/4 viewed). H. J. Round noted SiC electroluminescence in 1907 as a precursor; early visible LEDs served as colored indicators while CFL and HID lamps lit rooms.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Indicator and early emitter exhibits">
            {LED_ORIGIN_EXHIBITS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={BUTTON}
                aria-pressed={originId === item.id}
                onClick={() => onSelectOrigin(item.id)}
              >
                {item.year}
                {inspectedOrigins.includes(item.id) && <Check className="size-3 text-[#7de2a3]" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="mt-2.5 rounded-md border border-[#6e8ba6]/45 bg-[#111921] p-2.5 text-xs">
            <p className="font-semibold text-[#ffd890]">
              {originExhibit.year} · {originExhibit.title}
            </p>
            <p className="mt-0.5 text-[#b6cadc]">{originExhibit.material} — {originExhibit.role}</p>
            <p className="mt-1 text-[#dce7f2]">{originExhibit.note}</p>
            <div className="mt-2">
              <div className="flex justify-between text-[10px] text-[#a5bfd6]">
                <span>Illustrative output scale (not a historical photometry test)</span>
                <span>{Math.round(originExhibit.relativeLevel * 100)}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#2b3947]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${originExhibit.relativeLevel * 100}%`, backgroundColor: originExhibit.colorHex }}
                />
              </div>
            </div>
            <SourceLinks ids={[...originExhibit.sourceRefs]} dark />
          </div>
          <button type="button" className={`${BUTTON} mt-2`} onClick={() => onVisit('nitride')}>
            Walk to Nitride GaN Bench <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </>
      )}

      {focus === 'nitride' && (
        <>
          <h2 className="font-serif text-xl">Two-Flow MOCVD &amp; Bright Blue Emitter</h2>
          <p className={NOTE}>
            Inspect the simplified GaN cross-section ({inspectedLayers.length}/5 layers) alongside the 1989 custom two-flow MOCVD reactor. High-brightness nitride blue built on Akasaki &amp; Amano’s AlN buffer and p-GaN plus Nakamura’s MOCVD/device breakthroughs.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Simplified GaN device layers">
            {LED_EPITAXY_LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                className={BUTTON}
                aria-pressed={nitrideLayer === layer.id}
                onClick={() => onSelectNitrideLayer(layer.id)}
              >
                {LAYER_CHIP_LABEL[layer.id]}
                {inspectedLayers.includes(layer.id) && <Check className="size-3 text-[#7de2a3]" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="mt-2 rounded-md border border-[#6e8ba6]/45 bg-[#111921] p-2.5 text-xs">
            <p className="font-semibold text-[#ffd890]">{layerInfo.name} · Simulated cutaway</p>
            <p className="mt-1 text-[#dce7f2]">{layerInfo.summary}</p>
            <SourceLinks ids={[...layerInfo.sourceRefs]} dark />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} aria-pressed={nitrideLit} onClick={onToggleNitrideLit}>
              <Power className="size-3.5" aria-hidden="true" />
              {nitrideLit ? 'Switch off 1993 emitter' : 'Energize 1993 bright nitride blue LED'}
            </button>
            <button type="button" className={BUTTON} onClick={() => onVisit('whitelight')}>
              White-Light Bench <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}

      {focus === 'whitelight' && (
        <>
          <h2 className="font-serif text-xl">White-Light Conversion Bench</h2>
          <p className={NOTE}>
            Compare all three modes ({testedWhiteModes.length}/3 tested). Nichia commercialized blue + YAG white LEDs in 1996; Fraunhofer IAF developed single-chip phosphor white LEDs in parallel (1997 Prize).
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="White-light conversion modes">
            {(Object.keys(LED_WHITE_MODES) as LedWhiteMode[]).map((id) => (
              <button
                key={id}
                type="button"
                className={BUTTON}
                aria-pressed={whiteMode === id}
                onClick={() => onSelectWhiteMode(id)}
              >
                {LED_WHITE_MODES[id].label}
                {testedWhiteModes.includes(id) && <Check className="size-3 text-[#7de2a3]" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="mt-2 rounded-md border border-[#6e8ba6]/45 bg-[#111921] p-2.5 text-xs">
            <p className="font-semibold text-[#ffd890]">
              {whiteSpec.label} · {whiteSpec.date}
            </p>
            <p className="mt-0.5 text-[#a9c0d4]">{whiteSpec.kelvinLabel}</p>
            <p className="mt-1 text-[#dce7f2]">{whiteSpec.description}</p>
            <SpectrumChart mode={whiteMode} />
            <SourceLinks ids={whiteSpec.sourceRefs} dark />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} aria-pressed={whitePower} onClick={onToggleWhitePower}>
              <Power className="size-3.5" aria-hidden="true" />
              {whitePower ? 'Switch off emitter' : 'Instant-on emitter'}
            </button>
            <button type="button" className={BUTTON} onClick={() => onVisit('package')}>
              Package Workshop <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}

      {focus === 'package' && (
        <>
          <h2 className="font-serif text-xl">Package &amp; Lamp Systems Workshop</h2>
          <p className={NOTE}>
            Left: representative 1996 conversion package (simplified). Right: 2012 Philips A19 replacement system ({inspectedParts.length}/7 DOE parts inspected).
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} aria-pressed={systemPower} onClick={onToggleSystemPower}>
              <Power className="size-3.5" aria-hidden="true" />
              {systemPower ? 'Power off' : 'Power on'}
            </button>
            <button type="button" className={BUTTON} aria-pressed={systemCutaway} onClick={onToggleSystemCutaway}>
              Cutaway optics
            </button>
            <button type="button" className={BUTTON} aria-pressed={systemExploded} onClick={onToggleSystemExploded}>
              Explode A19 stack
            </button>
            <button type="button" className={BUTTON} aria-pressed={heatsinkMounted} onClick={onToggleHeatsink}>
              <Flame className="size-3.5" aria-hidden="true" />
              {heatsinkMounted ? 'Remove heat sink (sim)' : 'Mount heat sink'}
            </button>
          </div>
          <div className="mt-2 rounded-md border border-[#6e8ba6]/45 bg-[#111921] p-2 text-xs">
            <p className={`font-semibold ${thermal.level === 'elevated' ? 'text-[#ff9c87]' : 'text-[#9bd4ff]'}`}>
              Thermal management · {thermal.tempC} °C (Simulated)
            </p>
            <p className="mt-0.5 text-[#d6e4f0]">{thermal.note}</p>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="DOE lamp system components">
            {LED_SYSTEM_PARTS.map((id) => (
              <button
                key={id}
                type="button"
                className={BUTTON}
                aria-pressed={systemPart === id}
                onClick={() => onSelectSystemPart(id)}
              >
                {LED_PART_LABELS[id]}
                {inspectedParts.includes(id) && <Check className="size-3 text-[#7de2a3]" aria-hidden="true" />}
              </button>
            ))}
          </div>
          {partInfo && (
            <div className="mt-2 border-t border-[#6e8ba6]/40 pt-1.5 text-xs">
              <p className="font-semibold text-[#ffd890]">
                {LED_PART_LABELS[systemPart!]} ({partInfo.specimen})
              </p>
              <p className="mt-0.5 text-[#dce7f2]">{partInfo.text}</p>
              <SourceLinks ids={partInfo.sourceRefs} dark />
            </div>
          )}
          <button type="button" className={`${BUTTON} mt-2`} onClick={() => onVisit('photometry')}>
            Cross to DOE Photometric Annex <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </>
      )}

      {focus === 'photometry' && (
        <>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#f0c778]">
            Off-site U.S. DOE exhibit (not Nichia Anan)
          </p>
          <h2 className="font-serif text-xl">Photometric Test Bay (L Prize)</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} aria-pressed={bayPower} onClick={onToggleBayPower}>
              <Power className="size-3.5" aria-hidden="true" />
              {bayPower ? 'Instant-off switch' : 'Instant-on switch'}
            </button>
            <button type="button" className={BUTTON} onClick={onLogNotebook}>
              <NotebookPen className="size-3.5" aria-hidden="true" />
              Log reading ({loggedProductIds.length}/2 LED cards)
            </button>
            <button type="button" className={BUTTON} onClick={onOpenNotebook}>
              View Notebook
            </button>
          </div>
          <p className="mt-1 text-[11px] text-[#bfd3e5]">
            Instant-on response (zero HID warm-up). Dimming compatibility and flicker depend on driver and external dimmer.
          </p>

          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Product specification records">
            {(Object.keys(LED_PRODUCT_RECORDS) as LedProductRecordId[]).map((id) => (
              <button
                key={id}
                type="button"
                className={BUTTON}
                aria-pressed={productId === id}
                onClick={() => onSelectProduct(id)}
              >
                {id === 'entry-2011' ? '2011 Entry (910 lm)' : id === 'production-2012' ? '2012 Retail (940 lm)' : '60 W Incandescent'}
              </button>
            ))}
          </div>

          <label className="mt-2 block text-xs">
            <span className="flex justify-between font-semibold">
              <span>Simulated dimmer level</span>
              <span className="tabular-nums text-[#ffd890]">{Math.round(dimmer * 100)}%</span>
            </span>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={Math.round(dimmer * 100)}
              onChange={(e) => onChangeDimmer(e.currentTarget.valueAsNumber / 100)}
              className="mt-1 block h-6 w-full cursor-pointer accent-[#8dc4f5]"
              aria-label="Simulated dimmer level"
            />
          </label>

          <div className="mt-2 rounded-md border border-[#6e8ba6]/45 bg-[#111921] p-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <strong className="text-[#ffd890]">{product.label}</strong>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  reading.isHistorical ? 'bg-[#1f5638] text-[#a7efc3]' : 'bg-[#5c3e18] text-[#ffd79a]'
                }`}
              >
                {reading.isHistorical ? 'Historical spec' : bayPower ? 'Simulated dimmed' : 'Off'}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#b2c7da]">{product.scope}</p>
            <dl className="mt-2 grid grid-cols-2 gap-1.5">
              <div>
                <dt className="text-[#9cb5cc]">Input power</dt>
                <dd className="font-semibold">{reading.watts} W</dd>
              </div>
              <div>
                <dt className="text-[#9cb5cc]">Luminous flux</dt>
                <dd className="font-semibold">{reading.lumens} lm</dd>
              </div>
              <div>
                <dt className="text-[#9cb5cc]">Efficacy</dt>
                <dd className="font-semibold">{reading.efficacyLmPerW ? `${reading.efficacyLmPerW} lm/W` : '—'}</dd>
              </div>
              <div>
                <dt className="text-[#9cb5cc]">Color / CRI</dt>
                <dd className="font-semibold">
                  {reading.cctK} K{reading.cri ? ` · CRI ${reading.cri}` : ''}
                </dd>
              </div>
            </dl>
            {product.cctNote && <p className="mt-1 text-[11px] text-[#c5d7e8]">{product.cctNote}</p>}
            <p className="mt-1 text-[11px] text-[#c5d7e8]">{product.lifeNote}</p>
            <SourceLinks ids={product.sourceRefs} dark />
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} onClick={() => onRecords('lprize')}>
              <BookOpen className="size-3.5" aria-hidden="true" /> 2011–2013 Lifetime Test Records
            </button>
            <button type="button" className={BUTTON} onClick={() => onVisit('yardDemo')}>
              Application Yard <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}

      {focus === 'yardDemo' && (
        <>
          <h2 className="font-serif text-xl">Directional Optics &amp; Market Adoption</h2>
          <p className={NOTE}>
            Compact LEDs direct light onto roadway and display targets (expanded by 1994–1995 blue-green/pure-green traffic signals). Broad lighting adoption depended on efficacy, color, optics, thermal design, cost, and verification.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={BUTTON} aria-pressed={yardPower} onClick={onToggleYardPower}>
              <Power className="size-3.5" aria-hidden="true" />
              {yardPower ? 'Switch off yard luminaire' : 'Instant-on yard luminaire'}
            </button>
            <button type="button" className={BUTTON} aria-pressed={yardLens === 'white'} onClick={() => onChangeYardLens('white')}>
              White roadway
            </button>
            <button type="button" className={BUTTON} aria-pressed={yardLens === 'green'} onClick={() => onChangeYardLens('green')}>
              1994–95 signal green
            </button>
            <button type="button" className={BUTTON} onClick={() => onRecords('chronology')}>
              <BookOpen className="size-3.5" aria-hidden="true" /> 2000–2013 Chronology
            </button>
          </div>
          <label className="mt-2 block text-xs">
            <span className="flex justify-between font-semibold">
              <span>Simulated beam aim</span>
              <span className="tabular-nums text-[#ffd890]">{yardAimDeg}°</span>
            </span>
            <input
              type="range"
              min={-35}
              max={35}
              step={5}
              value={yardAimDeg}
              onChange={(e) => onChangeYardAim(e.currentTarget.valueAsNumber)}
              className="mt-1 block h-6 w-full cursor-pointer accent-[#8dc4f5]"
              aria-label="Simulated beam aim"
            />
          </label>
          <SourceLinks ids={['nichia-history', 'doe-led-basics', 'doe-ssl-overview-2013', 'doe-lprize-july2013-update']} dark />
        </>
      )}
    </section>
  )
}
