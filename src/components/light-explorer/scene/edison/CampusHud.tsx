'use client'

import { useEffect, useState, type RefObject } from 'react'
import { BookOpen, ChevronDown, Map, MapPin } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { DOOR_Z, START, TOP_STEP, type Building, type CampusArea, type CampusPoint } from './campus-layout'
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

export function CampusRecords({ scenario, open, onOpenChange }: {
  scenario: CampusScenario; open: boolean; onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[84dvh] overflow-y-auto border-[#d7bd91] bg-[#f4ead6] text-[#382c20]">
        <DialogTitle className="font-serif text-2xl">{scenario.place} notebook</DialogTitle>
        <DialogDescription className="text-[#6c5540]">{scenario.notebook}</DialogDescription>
        <div className="space-y-4 text-sm leading-relaxed">
          {scenario.notes.map((note) => <p key={note}>{note}</p>)}
          <ul className="space-y-2">
            {scenario.sources.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer" className="font-semibold underline decoration-[#ad8154] underline-offset-3">{label}</a></li>)}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  )
}
