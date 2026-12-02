'use client'

import { useEffect, useState, type RefObject } from 'react'
import { BookOpen, ChevronDown, Map, MapPin } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { SITE_EVIDENCE_META, type SiteArea, type SiteEvidence } from '@/data/schenectady-site'
import { DOOR_Z, START, TOP_STEP, type Building, type CampusArea, type CampusPoint } from './campus-layout'
import { facadeNote } from '../schenectady/schenectady-layout'
import type { CampusScenario } from './campus-scenarios'
import type { StationId } from './factory-work'

const LAYOUT: Building[] = ['lab', 'glass', 'shop']
const percent = (value: number) => `${value}%`

export function CampusMap({ scenario, controls, area, next, onDoor, onExit, onRecords, onBench }: {
  scenario: CampusScenario; controls: RefObject<{ position: CampusPoint }>; area: CampusArea; next?: StationId
  onDoor: (building: Building) => void; onExit: () => void; onRecords: () => void; onBench: (station: StationId) => void
}) {
  const { buildings, stations, place, mapLabels, upstairs } = scenario
  const [expanded, setExpanded] = useState(false)
  const [player, setPlayer] = useState(START)

  useEffect(() => {
    const timer = window.setInterval(() => {
      const { x, z } = controls.current.position
      setPlayer((previous) => Math.hypot(x - previous.x, z - previous.z) > 0.09 ? { x, z } : previous)
    }, 105)
    return () => window.clearInterval(timer)
  }, [controls])

  const local = area === 'yard' ? null : buildings[area]
  const mapX = (x: number) => percent(50 + x / (local ? 13.35 : 44) * 100)
  const mapZ = (z: number) => percent((z + 6) / (local ? 12.75 : 24.7) * 100)
  const positionX = player.x - (local?.x ?? 0)
  const nextBuilding = next && stations[next].building
  const mapStation = Object.entries(stations).filter(([, bench]) => bench.building === area)
  return (
    <aside aria-label="Campus map" className="pointer-events-auto w-[8.25rem] shrink-0 rounded-lg border border-[#c8aa77]/60 bg-[#211a14]/95 text-[#f3dfbb] shadow-xl sm:w-[11.4rem]">
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
        className="flex min-h-8 w-full items-center gap-1.5 rounded-t-lg px-2.5 text-left text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-[#ffd58b]">
        <Map size={13} aria-hidden="true" /> {place} <ChevronDown size={12} className={`ml-auto ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div className="relative mx-1.5 mb-1.5 h-[3.35rem] overflow-hidden rounded border border-[#bd9a67]/35 bg-[#514631] sm:h-[4.4rem]" aria-hidden="true">
        {local ? (
          <>
            <div className="absolute inset-x-[6%] top-[4%] bottom-[11%] rounded-xs border border-[#ac9672] bg-[#735b42]" />
            <span className="absolute bottom-[3%] left-[42%] h-[10%] w-[16%] bg-[#d1b187] opacity-65" />
            {upstairs && area === 'lab' && <span className="absolute bottom-[8%] left-[43%] h-[24%] w-[14%] border-x border-[#f3d2a0]/70 bg-[repeating-linear-gradient(0deg,transparent_0_3px,#cba77d_3px_4px)]" />}
            {mapStation.map(([id, bench]) => (
              <span key={id} style={{ left: mapX(bench.x), top: mapZ(bench.z) }}
                className={`absolute h-2 w-3 -translate-x-1/2 -translate-y-1/2 rounded-xs border sm:w-4 ${next === id ? 'border-[#fff4ca] bg-[#f3ba65]' : 'border-[#b89266] bg-[#372a1f]'}`} />
            ))}
          </>
        ) : (
          <>
            <div className="absolute inset-x-[3%] top-[54%] h-[18%] rounded-sm bg-[#ae9267]/65" />
            {LAYOUT.map((id) => (
              <span key={id} style={{ left: mapX(buildings[id].x), top: mapZ(DOOR_Z + buildings[id].z), width: percent(27) }}
                className={`absolute flex h-[40%] -translate-x-1/2 -translate-y-full items-center justify-center rounded-xs border text-[7px] font-bold leading-none sm:text-[8px] ${nextBuilding === id ? 'border-[#ffdf96] bg-[#997343] text-[#fff3d4]' : 'border-[#b1936c] bg-[#634b34]'}`}>
                {mapLabels[id]}
                <i className="absolute -bottom-px left-[43%] h-[3px] w-[14%] bg-[#e8d0a2]" />
              </span>
            ))}
          </>
        )}
        <span style={{ left: mapX(positionX), top: mapZ(player.z - (local?.z ?? 0)) }}
          className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#eaf6d6] bg-[#bad6a8] shadow-[0_0_0_2px_#302727]" />
      </div>
      {expanded && (
        <div className="space-y-1 max-h-[43dvh] overflow-y-auto border-t border-[#c8aa77]/40 p-1.5">
          {local && <p className="px-1 text-[10px] text-[#efcda0]">{upstairs && area === 'lab' ? (player.z > TOP_STEP ? 'Stairwell' : 'Upper workroom') : local.name}</p>}
          {LAYOUT.map((id) => (
            <button key={id} type="button" onClick={() => onDoor(id)} aria-label={`Walk to the ${buildings[id].name}`}
              className="flex min-h-8 w-full items-center gap-1.5 rounded px-1.5 text-left text-[11px] hover:bg-[#65513b] focus-visible:outline-2 focus-visible:outline-[#ffd58b]">
              <MapPin size={12} aria-hidden="true" className={nextBuilding === id ? 'text-[#ffcf81]' : 'opacity-70'} /> {buildings[id].name}
            </button>
          ))}
          {local && mapStation.map(([id, bench]) => <button key={id} type="button" onClick={() => onBench(id as StationId)}
            className="min-h-8 w-full rounded px-1.5 text-left text-[11px] hover:bg-[#65513b]">{bench.name}</button>)}
          {local && <button type="button" onClick={onExit} className="min-h-8 w-full rounded px-1.5 text-left text-[11px] hover:bg-[#65513b]">Return to the yard</button>}
          <button type="button" onClick={onRecords} className="flex min-h-8 w-full items-center gap-1.5 rounded px-1.5 text-left text-[11px] hover:bg-[#65513b] focus-visible:outline-2 focus-visible:outline-[#ffd58b]">
            <BookOpen size={12} aria-hidden="true" /> {place} records
          </button>
        </div>
      )}
    </aside>
  )
}

const EVIDENCE_BADGE: Record<SiteEvidence, string> = {
  documented: 'border-[#7a8a4a] bg-[#eef0da] text-[#4a5a20]',
  approximate: 'border-[#4a6a8a] bg-[#e2ebf3] text-[#2f4a66]',
  reconstructed: 'border-[#b08d57] bg-[#f7ecd4] text-[#7a5a20]',
}

function EvidenceTag({ kind }: { kind: SiteEvidence }) {
  return (
    <span title={SITE_EVIDENCE_META[kind].title}
      className={`inline-flex shrink-0 items-center rounded-full border px-2 py-[2px] text-[9px] font-bold uppercase tracking-[0.16em] ${EVIDENCE_BADGE[kind]}`}>
      {SITE_EVIDENCE_META[kind].label}
    </span>
  )
}

const AREA_NAMES: Record<SiteArea, string> = { lab: 'Research Laboratory', glass: 'Glass & Exhaust Wing', shop: 'Wire & Tool Shop', yard: 'Works yard' }

export function CampusRecords({ scenario, open, onOpenChange, section }: {
  scenario: CampusScenario; open: boolean; onOpenChange: (open: boolean) => void; section?: 'archive'
}) {
  const evidence = scenario.evidence ?? []
  const areas = (Object.keys(AREA_NAMES) as SiteArea[]).filter((area) => evidence.some((claim) => claim.area === area))
  // Opening from the Archive Corner exhibit wall lands on the archive section.
  useEffect(() => {
    if (!open || section !== 'archive') return
    const t = window.setTimeout(() => document.getElementById('archive-corner')?.scrollIntoView({ block: 'start' }), 60)
    return () => window.clearTimeout(t)
  }, [open, section])
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[84dvh] overflow-y-auto border-[#d7bd91] bg-[#f4ead6] text-[#382c20]">
        <DialogTitle className="font-serif text-2xl">{scenario.place} notebook</DialogTitle>
        <DialogDescription className="text-[#6c5540]">{scenario.notebook}</DialogDescription>
        <div className="space-y-4 text-sm leading-relaxed">
          {scenario.notes.map((note) => <p key={note}>{note}</p>)}

          {scenario.archive && (
            <section id="archive-corner" className="scroll-mt-24 rounded-xl border border-[#d7bd91] bg-[#fffaf0] p-3">
              <h3 className="font-serif text-lg">Archive Corner · the laboratory, 1900–1950</h3>
              <p className="mt-1 text-[12px] text-[#6c5540]">
                The walk-up exhibit wall in the Research Laboratory. Later buildings and lamps are taught here — never modeled in the 1913 yard.
              </p>
              <ol className="mt-2 space-y-2">
                {scenario.archive.map((card) => (
                  <li key={card.id} className="rounded-lg border border-[#e6d3ad] bg-[#f8efdc] p-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a5a20]">{card.era}</span>
                      <EvidenceTag kind={card.evidence} />
                    </div>
                    <p className="mt-0.5 font-semibold">{card.title}</p>
                    <p className="mt-0.5 text-[12.5px]">{card.body}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {scenario.chronology && (
            <section className="rounded-xl border border-[#d7bd91] bg-[#fffaf0] p-3">
              <h3 className="font-serif text-lg">Site chronology · 1900–1950</h3>
              <ul className="mt-2 space-y-1.5 text-[12.5px]">
                {scenario.chronology.map((entry) => (
                  <li key={entry.year + entry.place} className="grid grid-cols-[4.6rem_1fr] gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#6c5540]">{entry.year}</span>
                    <span>
                      <span className="font-semibold">{entry.place}.</span> {entry.event}
                      <span className="mt-1 flex flex-wrap items-center gap-1.5">
                        <EvidenceTag kind={entry.evidence} />
                        <span className="text-[10px] uppercase tracking-[0.12em] text-[#8a7a62]">
                          {entry.presence === 'in-scene' ? 'in the 1913 scene' : entry.presence === 'facade-archetype' ? 'facade archetype only' : 'archive only'}
                        </span>
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {evidence.length > 0 && (
            <section className="rounded-xl border border-[#d7bd91] bg-[#fffaf0] p-3">
              <h3 className="font-serif text-lg">Evidence ledger</h3>
              <p className="mt-1 text-[12px] text-[#6c5540]">
                Every claim carries its evidence class. Linear dimensions are photo-proportioned reconstructions — the NRHP filing supplies bay and story counts, not feet or meters.
              </p>
              {scenario.era === 'langmuir' && (
                <ul className="mt-2 space-y-1 rounded-lg border border-[#e6d3ad] bg-[#f8efdc] p-2.5 text-[12px]">
                  {(Object.keys(scenario.buildings) as Building[]).map((id) => (
                    <li key={id}>
                      <span className="font-semibold">{scenario.buildings[id].name}</span> — <span className="font-mono text-[11px]">{facadeNote(id)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {areas.map((area) => (
                <div key={area} className="mt-2.5">
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a5a20]">{AREA_NAMES[area]}</h4>
                  <ul className="mt-1 space-y-1.5 text-[12.5px]">
                    {evidence.filter((claim) => claim.area === area).map((claim) => (
                      <li key={claim.type + claim.area} className="grid grid-cols-[8.2rem_1fr] gap-2">
                        <span className="text-[11px] font-semibold text-[#6c5540]">{claim.type}</span>
                        <span>
                          {claim.claim}
                          <span className="mt-1 flex"><EvidenceTag kind={claim.evidence} /></span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          <ul className="space-y-2">
            {scenario.sources.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer" className="font-semibold underline decoration-[#ad8154] underline-offset-3">{label}</a></li>)}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  )
}
