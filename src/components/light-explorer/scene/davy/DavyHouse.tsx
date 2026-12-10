import { useEffect, useRef, type PointerEvent, type RefObject, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type HemisphereLight, type DirectionalLight, type PointLight } from 'three'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, ChevronLeft, Map, Moon, Settings, Sun, Trophy, Volume2, VolumeX } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, hasOpenDialog } from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import { DavyBuilding } from './DavyBuilding'
import { AlbemarleStreet } from './AlbemarleStreet'
import { DavyNavigation, faceStation, type WalkInput } from './DavyNavigation'
import { DavyStreetDoors } from './DavyStreetDoors'
import { WalkingMarker } from './DavyObjective'
import type { Landmark } from './davy-route'
import { HOUSE_SCONCES, STREET_FRONT, type StationId } from './davy-layout'
import styles from './DavyCampus.module.css'

const MOVE = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'pageup', 'pagedown'])
const arrows = [{ key: 'arrowleft', label: 'Turn left', Icon: ArrowLeft }, { key: 'arrowup', label: 'Walk forward', Icon: ArrowUp }, { key: 'arrowdown', label: 'Walk backward', Icon: ArrowDown }, { key: 'arrowright', label: 'Turn right', Icon: ArrowRight }]

type Input = RefObject<WalkInput>

export function useHouseKeys(input: Input, openMap: () => void, openArchive: () => void, operate: () => void, stepGap?: (direction: number) => void) {
  useEffect(() => {
    const v = input.current
    const down = (e: KeyboardEvent) => {
      const target = e.target instanceof HTMLElement ? e.target : null
      if (v.blocked || e.defaultPrevented || e.isComposing || e.altKey || e.metaKey || e.ctrlKey || hasOpenDialog() ||
        target?.closest('input:not([type="range"]), select, textarea, [contenteditable]')) return
      const key = e.key.toLowerCase()
      if (target?.matches('input[type="range"]') && (key.startsWith('arrow') || key.startsWith('page'))) return
      if (stepGap && v.station === 'stage' && (key === 'arrowleft' || key === 'arrowright')) {
        e.preventDefault()
        stepGap(key === 'arrowleft' ? -1 : 1)
        return
      }
      if (MOVE.has(key)) { e.preventDefault(); v.keys.add(key); return }
      if (e.repeat) return
      if (key === 'e') {
        e.preventDefault()
        if (v.station === 'folio') openArchive()
        else faceStation(v)
      } else if (key === ' ' && v.station === 'stage' && !target?.closest('button, a, summary')) {
        e.preventDefault(); operate()
      } else if (key === 'g') openMap()
    }
    const up = (e: KeyboardEvent) => { v.keys.delete(e.key.toLowerCase()) }
    const reset = () => { v.keys.clear(); v.tap = null }
    window.addEventListener('keydown', down); window.addEventListener('keyup', up)
    window.addEventListener('blur', reset); document.addEventListener('visibilitychange', reset)
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up)
      window.removeEventListener('blur', reset); document.removeEventListener('visibilitychange', reset)
    }
  }, [input, openArchive, openMap, operate, stepGap])
  useEffect(() => {
    const reset = () => {
      const v = input.current
      if (v.blocked || v.cancelTool) return
      if (v.station) faceStation(v)
      else v.pitch = 0
    }
    window.addEventListener('le:reset-camera', reset)
    return () => window.removeEventListener('le:reset-camera', reset)
  }, [input])
}

export function WalkingPad({ input }: { input: Input }) {
  const walkButton = (key: string, event: PointerEvent<HTMLButtonElement>) => {
    if (input.current.blocked) return
    event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); input.current.keys.add(key)
  }
  return <div className={styles.walkPad} aria-label="Walking controls">{arrows.map(({ key, label, Icon }) => <button key={key} aria-label={label} title={label} onClick={(e) => { if (e.detail === 0 && !input.current.blocked) input.current.tap = { key, time: 0.22 } }}
        onPointerDown={(e) => walkButton(key, e)} onPointerUp={() => input.current.keys.delete(key)} onPointerCancel={() => input.current.keys.delete(key)} onLostPointerCapture={() => input.current.keys.delete(key)}><Icon size={16} /></button>)}</div>
}

export function HouseHeader({ date, title, back, openMap, openControls }: {
  date: string; title: string; back: () => void; openMap: () => void; openControls: () => void
}) {
  return <header className={styles.header}><div className={styles.identity}>
        <button title="Return to tech tree" aria-label="Return to tech tree" onClick={back}><ChevronLeft size={21} /></button>
        <div><p>Albemarle Street · London · {date}</p><h1>{title}</h1></div>
      </div><div className={styles.tools}>
        <button onClick={openMap} title="Building plan (G)" aria-label="Building plan"><Map size={18} /><span>Building plan</span></button>
        <button onClick={openControls} title="Visitor controls" aria-label="Visitor controls"><Settings size={17} /></button>
      </div></header>
}

function HouseLighting({ input, night }: { input: Input; night: boolean }) {
  const sky = useRef<HemisphereLight>(null), sun = useRef<DirectionalLight>(null), lamp = useRef<PointLight>(null)
  useFrame(() => {
    const {x,y,z} = input.current.position
    const indoors = MathUtils.smoothstep(z, STREET_FRONT-0.4, STREET_FRONT+1.6)
    sky.current!.intensity = (night ? 0.57 : 1.5) * (1 - indoors*0.28)
    sun.current!.intensity = (night ? 0.33 : 1.16) * (1 - indoors*0.46)
    let nearest = HOUSE_SCONCES[0], distance = Infinity
    for (const s of HOUSE_SCONCES) {
      const d = (s.x-x)**2 + (s.y-y-1.62)**2 + (s.z-z)**2
      if (d < distance) { nearest = s; distance = d }
    }
    lamp.current!.position.set(nearest.x,nearest.y,nearest.z)
    lamp.current!.intensity = indoors * (night ? 14 : 6) * (1-MathUtils.smoothstep(distance,16,49))
  })
  return <>
    <hemisphereLight ref={sky} args={[night ? '#c8c2c1' : '#d9e5f0', night ? '#776452' : '#aba69c', 1.5]} />
    <directionalLight ref={sun} position={[-12,18,-15]} color={night ? '#dbb995' : '#edf0f1'} intensity={1.16} />
    <pointLight ref={lamp} color="#ffbf76" distance={7} />
  </>
}

export function HouseScene({ input, work, waypoint, reduced, onLocation, children }: {
  input: Input; work: WalkInput['work']; waypoint: RefObject<Landmark | null>; reduced: boolean
  onLocation: (room: string, station: StationId | null) => void; children: ReactNode
}) {
  const night = useExplorer((s) => s.nightMode)
  return <>
    <fog attach="fog" args={[night ? '#323b46' : '#8193a2', 37, 153]} />
    <HouseLighting input={input} night={night} />
    <pointLight position={[0, 3.2, -3]} color={night ? '#ffb361' : '#fff0c9'} intensity={night ? 21 : 9} distance={14} />
    <pointLight position={[2, 3.1, -7.5]} color={night ? '#ffc482' : '#f1e2bd'} intensity={night ? 16 : 9} distance={10} />
    <AlbemarleStreet input={input} night={night} />
    <DavyBuilding night={night} /><DavyStreetDoors input={input} reduced={reduced} />
    <WalkingMarker waypoint={waypoint} reduced={reduced} />
    {children}
    <DavyNavigation {...{ input, work, reduced, onLocation }} />
  </>
}

export function HouseControls({ close, onOpenTextGuide, onReplayPrologue, openEpilogue, benchHelp }: {
  close: () => void; onOpenTextGuide: () => void; onReplayPrologue?: () => void; openEpilogue?: () => void; benchHelp: string
}) {
  const night = useExplorer((s) => s.nightMode), muted = useExplorer((s) => s.muted)
  const setting = useExplorer((s) => s.quality)
  return <Dialog open onOpenChange={(v) => { if (!v) close() }}><DialogContent className={styles.dialog}><DialogTitle>Visitor controls</DialogTitle><DialogDescription>Follow the gold diamond through the Royal Institution.</DialogDescription>
      <p>Walk with WASD or the on-screen arrows. Turn the third-person camera with the left and right arrows or drag to look around. Page Up and Page Down tilt the view. Press G for the floor plan.</p>
      <p>Approach a station to reveal its controls. E faces the apparatus or opens the nearby folio. Use Tab and Enter to handle the equipment. {benchHelp}</p>
      <div className={styles.choices}>
        <button onClick={() => useExplorer.getState().toggleNight()}>{night ? <Sun size={15} /> : <Moon size={15} />}{night ? 'Use daylight' : 'Use candlelight'}</button>
        <button onClick={() => useExplorer.getState().setMuted(!muted)}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />}{muted ? 'Unmute' : 'Mute'}</button>
        <button onClick={() => { close(); useExplorer.getState().setAchievementsOpen(true) }}><Trophy size={15} /> Achievements</button>
        <button onClick={() => { close(); onOpenTextGuide() }}><BookOpen size={15} /> Text guide</button>
        {onReplayPrologue && <button onClick={() => { close(); onReplayPrologue() }}><BookOpen size={15} /> Replay prologue</button>}
        {openEpilogue && <button onClick={openEpilogue}><BookOpen size={15} /> Epilogue</button>}
      </div><fieldset><legend>Graphics quality</legend><div className={styles.choices}>{(['auto','low','medium','high'] as const).map((q) => <button key={q} aria-pressed={setting === q} onClick={() => useExplorer.getState().setQuality(q)}>{q}</button>)}</div></fieldset>
    </DialogContent></Dialog>
}
