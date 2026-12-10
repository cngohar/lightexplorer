'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  CheckCircle2,
  Crosshair,
  Hammer,
  Lock,
  Maximize2,
  Minus,
  Plus,
  Sparkles,
  Wrench,
} from 'lucide-react'
import {
  TECH_BRANCHES,
  TECH_EDGES,
  TECH_GAP_MARKERS,
  TECH_NODES,
  TECH_NODE_MAP,
  type TechBranchId,
  type TechNode,
  type TechNodeId,
} from '@/data/tech-tree'
import type { TechNodeStatus } from '@/lib/tech-tree'
import { BranchMedallion, TechNodeIcon } from './TechNodeIcon'

const NODE_W = 172
const NODE_H = 96
const COL_X_START = 84
const COL_STEP = 250
const ROW_Y_START = 100
const ROW_STEP = 156
const BOARD_W = COL_X_START + 15 * COL_STEP + NODE_W + 96
const BOARD_H = ROW_Y_START + 3.45 * ROW_STEP + NODE_H + 64

const ERA_COLUMNS: { col: number; label: string; highlight?: boolean }[] = [
  { col: 0, label: '1802–1810' },
  { col: 1, label: '1835–1860s' },
  { col: 2, label: '1878–Oct 79' },
  { col: 3, label: 'Dec 79–1881' },
  { col: 4, label: '1882–1907' },
  { col: 5, label: '1902–1907' },
  { col: 6, label: '1910–1913' },
  { col: 7, label: '1912–1925' },
  { col: 8, label: '1921–1937' },
  { col: 9, label: '1938–1959' },
  { col: 10, label: '1962–1978', highlight: true },
  { col: 11, label: '1969–1980' },
  { col: 12, label: '1981–1989' },
  { col: 13, label: '1993–1995' },
  { col: 14, label: '1996–2002' },
  { col: 15, label: '2000–2013' },
]

function nodeCoords(node: TechNode) {
  const x = COL_X_START + node.col * COL_STEP
  const y = ROW_Y_START + node.row * ROW_STEP
  return { x, y, cx: x + NODE_W / 2, cy: y + NODE_H / 2 }
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

export function TechTreeBoard({
  statuses,
  selectedId,
  freeRoam,
  onSelectNode,
  onLaunchNode,
  drawerSlot,
}: {
  statuses: Record<TechNodeId, TechNodeStatus>
  selectedId: TechNodeId | null
  freeRoam: boolean
  onSelectNode: (id: TechNodeId) => void
  onLaunchNode: (node: TechNode) => void
  drawerSlot?: React.ReactNode
}) {
  const rm = useReducedMotion() ?? false
  const viewportRef = useRef<HTMLDivElement>(null)
  const [branchFilter, setBranchFilter] = useState<TechBranchId | 'all'>('all')
  const [zoom, setZoom] = useState(0.84)
  const [pan, setPan] = useState({ x: 24, y: 12 })
  const [isDragging, setIsDragging] = useState(false)
  const initializedRef = useRef(false)
  const dragState = useRef<{
    active: boolean
    startX: number
    startY: number
    originX: number
    originY: number
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 })

  const nextFrontierNode = useMemo(
    () =>
      TECH_NODES.find((n) => n.buildState !== 'not-built' && statuses[n.id] === 'available') ??
      TECH_NODES.find((n) => n.id === 'edison-1879') ??
      TECH_NODES[0],
    [statuses],
  )

  const focusNodeInViewport = useCallback((nodeId: TechNodeId, targetZoom?: number) => {
    const el = viewportRef.current
    const node = TECH_NODE_MAP[nodeId]
    if (!el || !node) return
    const rect = el.getBoundingClientRect()
    const z = targetZoom ?? (rect.width < 640 ? 0.68 : 0.86)
    const { cx, cy } = nodeCoords(node)
    setZoom(z)
    setPan({
      x: clamp(rect.width * 0.45 - cx * z, rect.width - BOARD_W * z - 40, 40),
      y: clamp(rect.height * 0.48 - cy * z, rect.height - BOARD_H * z - 40, 24),
    })
  }, [])

  const fitAll = useCallback(() => {
    const el = viewportRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const fit = Math.min((rect.width - 28) / BOARD_W, (rect.height - 28) / BOARD_H)
    const nextZoom = clamp(Number(fit.toFixed(3)), 0.25, 1.0)
    setZoom(nextZoom)
    setPan({
      x: Math.max(14, (rect.width - BOARD_W * nextZoom) / 2),
      y: Math.max(14, (rect.height - BOARD_H * nextZoom) / 2),
    })
  }, [])

  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true
    focusNodeInViewport(selectedId ?? nextFrontierNode.id)
  }, [focusNodeInViewport, nextFrontierNode.id, selectedId])

  const adjustZoom = useCallback((delta: number) => {
    const el = viewportRef.current
    setZoom((prev) => {
      const next = clamp(Number((prev + delta).toFixed(2)), 0.25, 1.35)
      if (!el || next === prev) return next
      const rect = el.getBoundingClientRect()
      const cx = rect.width / 2
      const cy = rect.height / 2
      const ratio = next / prev
      setPan((p) => ({
        x: cx - (cx - p.x) * ratio,
        y: cy - (cy - p.y) * ratio,
      }))
      return next
    })
  }, [])

  const onWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      e.preventDefault()
      adjustZoom(e.deltaY < 0 ? 0.08 : -0.08)
    },
    [adjustZoom],
  )

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, [data-node-card="true"]')) return
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    }
    setIsDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return
    const dx = e.clientX - dragState.current.startX
    const dy = e.clientY - dragState.current.startY
    setPan({ x: dragState.current.originX + dx, y: dragState.current.originY + dy })
  }

  const endDrag = () => {
    dragState.current.active = false
    setIsDragging(false)
  }

  const nodeHighlighted = useCallback(
    (node: TechNode) => branchFilter === 'all' || node.branch === branchFilter,
    [branchFilter],
  )

  const edgesWithPaths = useMemo(
    () =>
      TECH_EDGES.map((edge) => {
        const fromNode = TECH_NODE_MAP[edge.from]
        const toNode = TECH_NODE_MAP[edge.to]
        const a = nodeCoords(fromNode)
        const b = nodeCoords(toNode)
        const x1 = a.x + NODE_W - 6
        const y1 = a.cy
        const x2 = b.x + 6
        const y2 = b.cy
        const dx = Math.max(42, Math.abs(x2 - x1) * 0.5)
        const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
        const fromStatus = statuses[edge.from]
        const toStatus = statuses[edge.to]
        const energized = fromStatus === 'researched' && toStatus === 'researched'
        const readyFlow =
          (fromStatus === 'researched' && toStatus === 'available') ||
          (fromStatus === 'available' && toStatus === 'available' && fromNode.eraId === toNode.eraId)
        const dimmed =
          branchFilter !== 'all' &&
          fromNode.branch !== branchFilter &&
          toNode.branch !== branchFilter
        return { edge, x1, y1, x2, y2, d, energized, readyFlow, dimmed }
      }),
    [branchFilter, statuses],
  )

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* Top branch filter, Next Frontier & zoom controls */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 pb-2 md:px-8">
        <div
          role="group"
          aria-label="Filter technology branches"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => setBranchFilter('all')}
            className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] transition ${
              branchFilter === 'all'
                ? 'border-[#8a5a12] bg-[#a8701a] text-[#fff8ea] shadow-sm'
                : 'border-[#b08d57]/45 bg-[#fcf7eb]/85 text-[#5e4d37] hover:bg-[#f2e8d2]'
            }`}
          >
            All ({TECH_NODES.length})
          </button>
          {(Object.keys(TECH_BRANCHES) as TechBranchId[]).map((branchId) => {
            const meta = TECH_BRANCHES[branchId]
            const active = branchFilter === branchId
            return (
              <button
                key={branchId}
                type="button"
                onClick={() => setBranchFilter(branchId)}
                className={`inline-flex items-center gap-1.5 rounded-full border py-0.5 pl-1 pr-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition ${
                  active
                    ? 'border-transparent text-[#fff8ea] shadow-sm'
                    : 'border-[#b08d57]/45 bg-[#fcf7eb]/85 text-[#5e4d37] hover:bg-[#f2e8d2]'
                }`}
                style={active ? { backgroundColor: meta.accentHex } : undefined}
              >
                <BranchMedallion branch={branchId} className="h-5 w-5" />
                {meta.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onSelectNode(nextFrontierNode.id)
              focusNodeInViewport(nextFrontierNode.id)
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#3f6e8c]/50 bg-[#eef4f7]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#284f66] shadow-sm transition hover:bg-[#dfe9ef]"
          >
            <Crosshair className="h-3.5 w-3.5 text-[#3f6e8c]" aria-hidden="true" />
            Next Frontier
          </button>

          <div className="flex items-center gap-1 rounded-full border border-[#b08d57]/45 bg-[#fcf7eb]/90 px-2 py-1 shadow-sm">
            <button
              type="button"
              onClick={() => adjustZoom(-0.12)}
              aria-label="Zoom out tech tree"
              className="grid h-6 w-6 place-items-center rounded-full text-[#5e4d37] transition hover:bg-[#efe4cb]"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-[38px] text-center text-[10px] font-semibold tabular-nums text-[#5e4d37]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => adjustZoom(0.12)}
              aria-label="Zoom in tech tree"
              className="grid h-6 w-6 place-items-center rounded-full text-[#5e4d37] transition hover:bg-[#efe4cb]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={fitAll}
              aria-label="Fit entire tech tree to screen"
              title="Zoom out to show entire 1802–2013 map"
              className="ml-0.5 inline-flex items-center gap-1 rounded-full border border-[#b08d57]/35 bg-[#f5ecd7] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#5e4d37] transition hover:bg-[#ebdcb9]"
            >
              <Maximize2 className="h-3 w-3" aria-hidden="true" />
              Fit All
            </button>
          </div>
        </div>
      </div>

      {/* Main workspace row: drafting board + docked dossier panel */}
      <div className="relative mx-3 mb-2 flex min-h-0 flex-1 gap-3 md:mx-8">
        {/* Pannable / zoomable drafting board */}
        <div
          ref={viewportRef}
          onWheel={onWheel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={`relative min-h-0 flex-1 overflow-hidden rounded-2xl border-2 border-[#b08d57]/60 bg-[#efe5ce] shadow-[inset_0_0_40px_rgba(74,58,41,0.14),0_16px_40px_rgba(58,47,33,0.12)] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Undistorted framed drafting-board background */}
          <img
            src="/tech-tree/drafting-board-bg.jpg"
            alt=""
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
          />

          <div
            style={{
              width: BOARD_W,
              height: BOARD_H,
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
              backgroundImage:
                'linear-gradient(to right, rgba(138,109,63,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(138,109,63,0.09) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
            className="relative select-none"
          >
            {/* Era timeline column markers */}
            {ERA_COLUMNS.map((col) => {
              const left = COL_X_START + col.col * COL_STEP
              return (
                <div
                  key={col.col}
                  style={{ left, width: NODE_W }}
                  className="pointer-events-none absolute top-3.5 bottom-4 flex flex-col items-center"
                >
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] ${
                      col.highlight
                        ? 'border-[#3f6e8c]/55 bg-[#e6f0f5]/95 text-[#284f66]'
                        : 'border-[#b08d57]/45 bg-[#fcf7eb]/90 text-[#7a5b30]'
                    }`}
                  >
                    {col.label}
                  </span>
                  <div
                    className={`mt-2 w-px flex-1 ${
                      col.highlight
                        ? 'border-l border-dashed border-[#3f6e8c]/35'
                        : 'border-l border-dashed border-[#b08d57]/20'
                    }`}
                  />
                </div>
              )
            })}

            {/* Explicit "No Invention" gap markers staggered cleanly across 2 lanes */}
            {TECH_GAP_MARKERS.map((gap, i) => {
              const left = COL_X_START + gap.afterCol * COL_STEP + NODE_W / 2 - 46
              const top = i % 2 === 0 ? 40 : 62
              return (
                <div
                  key={gap.id}
                  style={{ left, top }}
                  title={`${gap.span}: ${gap.note}`}
                  className="pointer-events-none absolute rounded-md border border-[#8b7a5c]/40 bg-[#f6eedb]/92 px-1.5 py-[1px] text-center text-[8px] font-medium tracking-wide text-[#77664a] shadow-2xs"
                >
                  {gap.span} · No inv.
                </div>
              )
            })}

            {/* Parallel 1962 fork callout */}
            <div
              style={{ left: COL_X_START + 9.92 * COL_STEP, top: ROW_Y_START + 0.65 * ROW_STEP }}
              className="pointer-events-none absolute rounded-md border border-[#3f6e8c]/40 bg-[#eef4f7]/95 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#2d4f63] shadow-xs"
            >
              1962 Fork: HID Arcs &amp; Red LEDs Start Together
            </div>

            {/* Solid-State branch medallion crest */}
            <div
              style={{ left: COL_X_START + 8.85 * COL_STEP, top: ROW_Y_START + 3.45 * ROW_STEP }}
              className="pointer-events-none absolute flex items-center gap-2 rounded-full border border-[#3f6e8c]/45 bg-[#fcf7eb]/95 py-1 pl-1 pr-3 shadow-sm"
            >
              <BranchMedallion branch="solid-state" className="h-7 w-7" />
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#284f66]">
                Solid-State LED Track
              </span>
            </div>

            {/* SVG Circuit Conduits */}
            <svg
              width={BOARD_W}
              height={BOARD_H}
              viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              {edgesWithPaths.map(({ edge, x1, y1, x2, y2, d, energized, readyFlow, dimmed }) => (
                <g key={`${edge.from}->${edge.to}`} opacity={dimmed ? 0.18 : 1}>
                  {energized && (
                    <path
                      d={d}
                      fill="none"
                      stroke="rgba(217,154,43,0.32)"
                      strokeWidth={8}
                      strokeLinecap="round"
                    />
                  )}
                  <path
                    d={d}
                    fill="none"
                    stroke={
                      energized
                        ? '#b0761c'
                        : readyFlow
                          ? '#3f6e8c'
                          : 'rgba(125,107,80,0.34)'
                    }
                    strokeWidth={energized ? 3.2 : readyFlow ? 2.6 : 1.8}
                    strokeDasharray={energized ? undefined : readyFlow ? '8 5' : '4 5'}
                    strokeLinecap="round"
                  >
                    {readyFlow && !rm && (
                      <animate
                        attributeName="stroke-dashoffset"
                        from="26"
                        to="0"
                        dur="1.4s"
                        repeatCount="indefinite"
                      />
                    )}
                  </path>
                  <circle
                    cx={x1}
                    cy={y1}
                    r={3.5}
                    fill={energized ? '#d99a2b' : readyFlow ? '#3f6e8c' : '#a89678'}
                    stroke="#fcf7eb"
                    strokeWidth={1.3}
                  />
                  <circle
                    cx={x2}
                    cy={y2}
                    r={3.5}
                    fill={energized ? '#d99a2b' : readyFlow ? '#3f6e8c' : '#a89678'}
                    stroke="#fcf7eb"
                    strokeWidth={1.3}
                  />
                  {edge.label && (
                    <text
                      x={(x1 + x2) / 2}
                      y={(y1 + y2) / 2 + 4}
                      textAnchor="middle"
                      fill="#66553e"
                      stroke="#fcf7eb"
                      strokeWidth={4}
                      paintOrder="stroke"
                      className="text-[11px] font-semibold"
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              ))}
            </svg>

            {/* Interactive Socket Nodes */}
            {TECH_NODES.map((node) => {
              const { x, y } = nodeCoords(node)
              const status = statuses[node.id]
              const isSelected = selectedId === node.id
              const highlighted = nodeHighlighted(node)
              const branch = TECH_BRANCHES[node.branch]
              const isNotBuilt = status === 'not-built'
              const lockedVisual = status === 'locked' && !freeRoam

              return (
                <motion.button
                  key={node.id}
                  type="button"
                  data-node-card="true"
                  onClick={() => onSelectNode(node.id)}
                  onDoubleClick={() => {
                    if (!isNotBuilt && !lockedVisual) onLaunchNode(node)
                  }}
                  whileHover={rm ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={rm ? undefined : { scale: 0.98 }}
                  style={{ left: x, top: y, width: NODE_W, height: NODE_H }}
                  aria-label={`${node.yearLabel} ${node.title} — ${
                    status === 'researched'
                      ? 'Built and researched'
                      : isNotBuilt
                        ? 'Not built in 3D yet'
                        : lockedVisual
                          ? 'Locked in Campaign'
                          : 'Available to build'
                  }`}
                  className={`group absolute flex flex-col justify-between rounded-2xl px-2.5 py-2 text-left transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f6e8c] ${
                    isSelected ? 'ring-3 ring-[#3f6e8c]/65 ring-offset-2 ring-offset-[#efe5ce]' : ''
                  } ${
                    isNotBuilt
                      ? 'border border-dashed border-[#8b7a5c]/70 bg-[#f3ead6]/90 opacity-92'
                      : status === 'researched'
                        ? 'border-2 border-[#b0761c] bg-[linear-gradient(160deg,#fffaf0_0%,#f7ead0_100%)] shadow-[0_10px_22px_rgba(176,118,26,0.24)]'
                        : lockedVisual
                          ? 'border-2 border-[#9c8b6e]/55 bg-[#eae0ca]/85 opacity-72 grayscale-[0.35]'
                          : 'border-2 border-[#3f6e8c]/80 bg-[linear-gradient(160deg,#fffdf8_0%,#f3efe4_100%)] shadow-[0_10px_22px_rgba(63,110,140,0.22)]'
                  } ${highlighted ? '' : 'opacity-20'}`}
                >
                  {/* top bar: year + state badge */}
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className="rounded-full px-1.5 py-[1px] text-[8.5px] font-bold tracking-[0.1em] text-[#fff8ea]"
                      style={{
                        backgroundColor: isNotBuilt || lockedVisual ? '#8b7a5c' : branch.accentHex,
                      }}
                    >
                      {node.yearLabel}
                    </span>

                    {status === 'researched' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#b0761c]" aria-hidden="true" />
                    ) : isNotBuilt ? (
                      <span className="inline-flex items-center gap-0.5 rounded bg-[#e6dac0] px-1 py-[1px] text-[7.5px] font-bold uppercase tracking-[0.08em] text-[#6b5942]">
                        <Wrench className="h-2.5 w-2.5" aria-hidden="true" />
                        Not built
                      </span>
                    ) : lockedVisual ? (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#77664a]" aria-hidden="true" />
                    ) : node.buildState === 'built-substep' ? (
                      <span className="inline-flex items-center gap-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-[#2f5d78]">
                        <Hammer className="h-2.5 w-2.5 text-[#3f6e8c]" aria-hidden="true" />
                        Build
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-[#2f5d78]">
                        <Sparkles className="h-2.5 w-2.5 text-[#3f6e8c]" aria-hidden="true" />
                        Ready
                      </span>
                    )}
                  </div>

                  {/* center: icon + label */}
                  <div className="flex items-center gap-2">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#b08d57]/35 bg-[#fbf5e6]/90 p-1">
                      <TechNodeIcon
                        icon={node.icon}
                        live={node.id === 'demoleyns-1841' ? status === 'researched' : !lockedVisual && !isNotBuilt && !rm}
                        className="h-8 w-8"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-bold leading-tight text-[#3a2f21]">
                        {node.shortLabel}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[9.5px] leading-tight text-[#6b5942]">
                        {node.title}
                      </p>
                    </div>
                  </div>

                  {/* subtle bottom progress line */}
                  <div className="h-1 w-full overflow-hidden rounded-full bg-[#d8cbb0]/60">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width:
                          status === 'researched'
                            ? '100%'
                            : isNotBuilt || lockedVisual
                              ? '0%'
                              : '35%',
                        backgroundColor: status === 'researched' ? '#d99a2b' : '#3f6e8c',
                      }}
                    />
                  </div>
                </motion.button>
              )
            })}
          </div>

          {/* Bottom-left board legend */}
          <div className="pointer-events-none absolute bottom-2.5 left-3 hidden items-center gap-3 rounded-full border border-[#b08d57]/45 bg-[#fcf7eb]/92 px-3 py-1 text-[9.5px] font-medium text-[#5e4d37] shadow-sm sm:flex">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#d99a2b]" /> Built &amp; Researched
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#3f6e8c]" /> Ready in 3D Lab
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full border border-dashed border-[#8b7a5c] bg-[#efe5ce]" /> Not Built Yet
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#8b7a5c]" /> Locked
            </span>
          </div>
        </div>

        {/* Docked dossier panel (desktop side-by-side; mobile bottom sheet) */}
        {drawerSlot}
      </div>
    </div>
  )
}
