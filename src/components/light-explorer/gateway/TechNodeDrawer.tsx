'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Compass,
  ExternalLink,
  Hammer,
  Lock,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react'
import { getSources } from '@/data/sources'
import { TECH_BRANCHES, TECH_NODES, TECH_NODE_MAP, type TechNode, type TechNodeId } from '@/data/tech-tree'
import { unlockedResearchPreview, type TechNodeStatus } from '@/lib/tech-tree'
import { BranchMedallion, TechNodeIcon } from './TechNodeIcon'

export function TechNodeDrawer({
  node,
  statuses,
  freeRoam,
  onSelectNode,
  onLaunchNode,
  onEnableFreeRoam,
  onClose,
}: {
  node: TechNode | null
  statuses: Record<TechNodeId, TechNodeStatus>
  freeRoam: boolean
  onSelectNode: (id: TechNodeId) => void
  onLaunchNode: (node: TechNode) => void
  onEnableFreeRoam: () => void
  onClose: () => void
}) {
  const rm = useReducedMotion() ?? false
  const [sourcesOpen, setSourcesOpen] = useState(false)

  useEffect(() => {
    setSourcesOpen(false)
  }, [node?.id])

  if (!node) return null

  const status = statuses[node.id]
  const branch = TECH_BRANCHES[node.branch]
  const prereqs = node.prerequisites.map((id) => TECH_NODE_MAP[id]).filter(Boolean)
  const children = TECH_NODES.filter((n) => n.prerequisites.includes(node.id))
  const isNotBuilt = node.buildState === 'not-built'
  const lockedInCampaign = status === 'locked' && !freeRoam && !isNotBuilt
  const sources = getSources(node.sourceRefs)
  const preview = unlockedResearchPreview(node, statuses, freeRoam)

  const launchLabel = node.ledChapter
    ? node.id === 'led-2000'
      ? 'Enter LED Campus (Ch. 4–6)'
      : `Enter LED Campus · Ch. ${node.ledChapter}`
    : node.buildState === 'built-substep'
      ? 'Open 3D Lab to Build This'
      : `Enter ${node.yearLabel} Workshop`

  return (
    <motion.aside
      key={node.id}
      initial={rm ? false : { opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: rm ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`${node.title} technology dossier`}
      className="pointer-events-auto flex max-h-[62dvh] w-full flex-col overflow-hidden rounded-2xl border-2 border-[#b08d57]/75 bg-[#fcf7eb]/96 text-[#3a2f21] shadow-[0_22px_50px_rgba(58,47,33,0.28)] backdrop-blur-sm md:h-full md:max-h-full md:min-h-0 md:w-[350px] lg:w-[370px]"
    >
      {/* brass header strip */}
      <div className="flex items-start justify-between gap-3 border-b border-[#b08d57]/35 bg-[linear-gradient(180deg,rgba(235,219,185,0.55),rgba(248,241,225,0.3))] px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#fff8ea]"
              style={{ backgroundColor: branch.accentHex }}
            >
              {branch.label}
            </span>
            <span className="rounded-full border border-[#b08d57]/45 bg-[#f4ebd6] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#6b5942]">
              {node.yearLabel}
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] ${
                isNotBuilt
                  ? 'border-[#8b7a5c]/50 bg-[#ece3cf] text-[#6b5942]'
                  : node.buildState === 'built-substep'
                    ? 'border-[#3f6e8c]/45 bg-[#e6f0f5] text-[#2d4f63]'
                    : 'border-[#b0761c]/45 bg-[#faeccb] text-[#8a5a12]'
              }`}
            >
              {isNotBuilt
                ? 'Not Built Yet'
                : node.buildState === 'built-substep'
                  ? 'Lab Sub-Step'
                  : 'Built 3D Era'}
            </span>
          </div>
          <h2 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-[#3a2f21]">
            {node.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close technology dossier"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#b08d57]/45 bg-[#fcf7eb] text-[#6b5942] transition hover:bg-[#efe4ca] hover:text-[#3a2f21] focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* scrollable body */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-[12.5px] leading-relaxed">
        {/* artwork + status */}
        <div className="flex items-center gap-3 rounded-xl border border-[#b08d57]/30 bg-[#f6eedb]/80 p-2.5">
          <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-[#b08d57]/40 bg-[#fbf5e6]">
            {node.id === 'led-2000' ? (
              <BranchMedallion branch="solid-state" className="h-14 w-14" />
            ) : (
              <TechNodeIcon
                icon={node.icon}
                live={node.id === 'demoleyns-1841' ? status === 'researched' : !lockedInCampaign && !isNotBuilt && !rm}
                className="h-13 w-13"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]">
              {status === 'researched' ? (
                <span className="inline-flex items-center gap-1 text-[#8a5a12]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#b0761c]" aria-hidden="true" />
                  Built &amp; Researched
                </span>
              ) : isNotBuilt ? (
                <span className="inline-flex items-center gap-1 text-[#6b5942]">
                  <Wrench className="h-3.5 w-3.5 text-[#8a6d3f]" aria-hidden="true" />
                  Planned Milestone (Not Built in 3D)
                </span>
              ) : lockedInCampaign ? (
                <span className="inline-flex items-center gap-1 text-[#77664a]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Locked in Campaign
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[#2f5d78]">
                  <Sparkles className="h-3.5 w-3.5 text-[#3f6e8c]" aria-hidden="true" />
                  {freeRoam ? 'Available (Free Roam)' : 'Ready to Build'}
                </span>
              )}
            </div>
            <p className="mt-1 text-[11.5px] font-medium leading-snug text-[#4a3a29]">
              {node.bottleneckSolved}
            </p>
          </div>
        </div>

        <p className="text-[#4a3a29]">{node.summary}</p>

        {/* research / build objective */}
        <div className="rounded-xl border border-[#b08d57]/40 bg-[#f5ebd4]/65 px-3 py-2">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6a3c]">
            <Hammer className="h-3 w-3" aria-hidden="true" />
            {isNotBuilt ? 'Development Status' : 'Workshop Objective'}
          </p>
          <p className="mt-0.5 text-[12px] text-[#3a2f21]">{node.researchHint}</p>
        </div>

        {node.parallelNote && (
          <div className="rounded-xl border border-[#3f6e8c]/35 bg-[#eef4f7]/80 px-3 py-2 text-[11.5px] text-[#2d4f63]">
            {node.parallelNote}
          </div>
        )}

        {node.researchPreview && <div className="rounded-xl border border-[#a8b09c] bg-[#edf0e5] px-3 py-2 text-[12px]">
          {preview ? <><h3 className="font-semibold">{preview.title}</h3><p className="mt-1">{preview.text}</p></> :
            <p>Complete the preceding workshop to open the comparative reading.</p>}
        </div>}

        {/* prerequisites & unlocks */}
        {(prereqs.length > 0 || children.length > 0) && (
          <div className="grid grid-cols-1 gap-2 pt-0.5">
            {prereqs.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7d6b50]">
                  Follows From
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {prereqs.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectNode(p.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#b08d57]/45 bg-[#f7efdc] px-2.5 py-0.5 text-[11px] font-medium text-[#4a3a29] transition hover:bg-[#ede0c2]"
                    >
                      <span>{p.yearLabel}</span>
                      <span>· {p.shortLabel}</span>
                      {node.prerequisiteLabels?.[p.id] && <span>· {node.prerequisiteLabels[p.id]}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {children.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7d6b50]">
                  Leads To
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {children.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectNode(c.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#3f6e8c]/35 bg-[#eef4f7] px-2.5 py-0.5 text-[11px] font-medium text-[#2d4f63] transition hover:bg-[#dfe9ef]"
                    >
                      <span>{c.yearLabel}</span>
                      <span>· {c.shortLabel}</span>
                      {c.prerequisiteLabels?.[node.id] && <span>· {c.prerequisiteLabels[node.id]}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Collapsible Sources — hidden until clicked */}
        <div className="border-t border-[#b08d57]/25 pt-2">
          <button
            type="button"
            aria-expanded={sourcesOpen}
            onClick={() => setSourcesOpen((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl border border-[#b08d57]/40 bg-[#f7efdc]/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6b5942] transition hover:bg-[#efe3c8] focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
          >
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-[#8a6a3c]" aria-hidden="true" />
              Sources ({sources.length})
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${sourcesOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {sourcesOpen && (
            <ul className="mt-2 space-y-2">
              {sources.map((src) => (
                <li
                  key={src.id}
                  className="rounded-lg border border-[#b08d57]/30 bg-[#fffaf0] px-2.5 py-2 text-[11px]"
                >
                  <p className="font-semibold text-[#3a2f21]">{src.title}</p>
                  <p className="text-[10px] font-medium text-[#8a6a3c]">{src.organization}</p>
                  {src.notes && <p className="mt-0.5 text-[#5e4d37]">{src.notes}</p>}
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 font-medium text-[#2f5d78] underline underline-offset-2 hover:text-[#1f4459]"
                  >
                    Open source record
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* footer action */}
      <div className="border-t border-[#b08d57]/35 bg-[#f5ecd7]/90 px-4 py-3">
        {isNotBuilt ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-[#8b7a5c]/40 bg-[#ece2cc] px-3 py-2 text-[11.5px] text-[#5e4d37]">
              <Wrench className="h-3.5 w-3.5 shrink-0 text-[#8a6a3c]" aria-hidden="true" />
              <span>
                This historical milestone is <strong>not built in 3D yet</strong> — it does not block Campaign labs.
              </span>
            </div>
            {node.eraId && (
              <button
                type="button"
                onClick={() => onLaunchNode(node)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#b08d57]/55 bg-[#fbf5e6] px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#5e4d37] transition hover:bg-[#efe3c8]"
              >
                Inspect Related Lab ({node.yearLabel})
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : lockedInCampaign ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-[#8b7a5c]/40 bg-[#efe4cb] px-3 py-2 text-[11.5px] text-[#5e4d37]">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#8a6a3c]" aria-hidden="true" />
              <span>
                Complete earlier Campaign labs to unlock this workshop.
              </span>
            </div>
            <button
              type="button"
              onClick={onEnableFreeRoam}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#3f6e8c]/50 bg-[#eef4f7] px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#2d4f63] transition hover:bg-[#e1ecf2] focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Enable Free Roam to Visit Now
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onLaunchNode(node)}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#a8701a] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#fff8ea] shadow-[0_8px_22px_rgba(168,112,26,0.35)] transition hover:bg-[#8c5b11] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f6e8c]"
          >
            {launchLabel}
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        )}
      </div>
    </motion.aside>
  )
}
