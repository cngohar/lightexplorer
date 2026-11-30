'use client'

/**
 * TungstenDialogs — era-specific dialogs for the 1904 laboratory:
 *  · Welcome — the §26 first-time flow: a short "Why tungsten?" prompt,
 *    no forced tutorial.
 *  · Help — controls + the evidence legend (§16).
 *  · Notebook — short history, inventors (+ alternate names), patents,
 *    manufacturing notes, terminology, uncertainties, citations (§15).
 * Sources/About are shared with the 1879 lab (registry-driven).
 */

import { motion } from 'framer-motion'
import {
  Lightbulb,
  Search,
  Wrench,
  FlaskConical,
  History,
  Users,
  FileText,
  Cog,
  BookType,
  CircleDashed,
} from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import { getSources } from '@/data/sources'
import { EVIDENCE_META, TUNGSTEN_NOTEBOOK, TUNGSTEN_TIMELINE } from '@/data/tungsten-era'

const TUNGSTEN_BRIEFING_KEY = 'le-tw-briefing-seen'

function tungstenBriefingSeen(): boolean {
  try {
    return window.localStorage.getItem(TUNGSTEN_BRIEFING_KEY) === '1'
  } catch {
    return false
  }
}

function markTungstenBriefingSeen() {
  try {
    window.localStorage.setItem(TUNGSTEN_BRIEFING_KEY, '1')
  } catch {
    /* storage unavailable — the prompt may reappear */
  }
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-[#d8c9a8] bg-[#fffdf6] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#5a4a35] shadow-[0_1px_0_#d8c9a8]">
      {children}
    </kbd>
  )
}

// ── Welcome — "Why tungsten?" (§26) ──────────────────────────

const FIRST_STEPS = [
  {
    icon: Lightbulb,
    title: 'Examine the lamp',
    text: 'Look inside: four single-arch tungsten sections in an elaborate cage of supports. That complexity IS the story.',
  },
  {
    icon: Search,
    title: 'Power it',
    text: 'Throw the switch (or press Space). The filament glows whiter and brighter than any carbon lamp — at less power.',
  },
  {
    icon: Wrench,
    title: 'Take it apart',
    text: 'Try Cutaway, Disassemble and X-Ray — then "How made" to watch the paste become a filament, step by step.',
  },
]

export function TungstenWelcomeDialog() {
  const panel = useExplorer((s) => s.panel)

  const close = () => {
    markTungstenBriefingSeen()
    useExplorer.getState().setPanel(null)
  }

  return (
    <Dialog open={panel === 'welcome'} onOpenChange={(o) => !o && close()}>
      <DialogContent className="flex max-h-[88dvh] max-w-md flex-col gap-4 overflow-hidden rounded-2xl border-[#c9a86a] bg-[#faf1da] text-[#3b3226] shadow-2xl">
        <DialogHeader className="shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#b08d57]">
            ElectraSim · Laboratory 1904 · Budapest
          </p>
          <DialogTitle className="font-serif text-xl text-[#4a3a20]">Why tungsten?</DialogTitle>
          <DialogDescription className="text-[12.5px] leading-relaxed text-[#6a5a42]">
            Carbon lit the world — but it glowed dull and wasted power. Just &amp; Hanaman&apos;s
            1904 tungsten filament ran hotter, whiter, on less electricity. It nearly couldn&apos;t
            be made at all. This workshop is a <strong>historical reconstruction</strong> — the
            experiment will show you why it mattered.
          </DialogDescription>
        </DialogHeader>

        <div className="-mr-1.5 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1.5">
          <ol className="space-y-2">
            {FIRST_STEPS.map((s, i) => (
              <li
                key={s.title}
                className="flex items-start gap-3 rounded-xl border border-[#eadcbc] bg-[#fffdf6]/70 p-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#8a5a20] text-[11px] font-bold text-[#fdf6e3]">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#4a3a20]">
                    <s.icon className="h-3.5 w-3.5 text-[#b08d57]" aria-hidden />
                    {s.title}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[#6a5a42]">
                    {s.text}
                  </span>
                </span>
              </li>
            ))}
          </ol>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="rounded-xl border border-[#eadcbc] bg-[#faf4e2] px-3 py-2 text-[11px] leading-relaxed text-[#6a5a42]"
          >
            And when you feel ready — try to <strong>bend the tungsten sample</strong> on the
            test bench. It will teach you why the lamp looks the way it does. Then visit the
            “1910 corner” display by the left wall — it shows what finally solved the problem.
          </motion.p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[10.5px] text-[#8a7a62]">
            <Kbd>Drag</Kbd> rotate
            <Kbd>Click</Kbd> inspect
            <Kbd>Space</Kbd> power
            <Kbd>V</Kbd> pump
            <Kbd>R</Kbd> view
            <Kbd>Esc</Kbd> close
          </div>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={close}
            className="w-full rounded-xl bg-[#8a5a20] px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#fdf6e3] transition hover:bg-[#6f4818] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
          >
            Enter the workshop
          </button>
          <p className="mt-1.5 text-center text-[10px] text-[#8a7a62]">
            Shown once — reopen anytime from the Help button (top right).
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Help — controls + evidence legend (§16) ──────────────────

export function TungstenHelpDialog() {
  const panel = useExplorer((s) => s.panel)
  const setPanel = useExplorer((s) => s.setPanel)
  return (
    <Dialog open={panel === 'help'} onOpenChange={(o) => !o && setPanel(null)}>
      <DialogContent className="max-h-[88dvh] max-w-md overflow-y-auto rounded-2xl border-[#d8c9a8] bg-[#fffdf6] text-[#3b3226]">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold uppercase tracking-[0.22em] text-[#5a4a35]">
            1904 · Tungsten workshop
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed text-[#6a5a42]">
            A historical reconstruction of the Just–Hanaman tungsten-lamp workshop, Budapest c.
            1904. Everything on the benches can be investigated.
          </DialogDescription>
        </DialogHeader>
        <ul className="mt-1">
          <li className="flex items-start gap-2.5 border-b border-[#f0e6cc] py-2 text-[12px] text-[#4a4033]">
            <span className="mt-0.5 text-[#b08d57]">↔</span> Drag to rotate · wheel / pinch to zoom
          </li>
          <li className="flex items-start gap-2.5 border-b border-[#f0e6cc] py-2 text-[12px] text-[#4a4033]">
            <span className="mt-0.5 text-[#b08d57]">◉</span> Click a lamp part to inspect it —
            Isolate / Focus in the card
          </li>
          <li className="flex items-start gap-2.5 border-b border-[#f0e6cc] py-2 text-[12px] text-[#4a4033]">
            <span className="mt-0.5 text-[#b08d57]">⚡</span> Bench switch or <Kbd>Space</Kbd> —
            power · <Kbd>V</Kbd> — vacuum pump · <Kbd>M</Kbd> — mute
          </li>
          <li className="flex items-start gap-2.5 border-b border-[#f0e6cc] py-2 text-[12px] text-[#4a4033]">
            <span className="mt-0.5 text-[#b08d57]">✋</span> Hold-and-pull the tungsten sample on
            the test bench — carefully · the furnace card holds an optional sintering challenge
          </li>
          <li className="flex items-start gap-2.5 border-b border-[#f0e6cc] py-2 text-[12px] text-[#4a4033]">
            <span className="mt-0.5 text-[#b08d57]">☾</span> Sun / moon button — daylight or a
            lamplit night · guided tour button — seven stops from brittle wire to OSRAM
          </li>
          <li className="flex items-start gap-2.5 border-b border-[#f0e6cc] py-2 text-[12px] text-[#4a4033]">
            <span className="mt-0.5 text-[#b08d57]">✦</span> The “1910 corner” display by the
            left wall — a note from the future: tap it and walk the ductile-tungsten story
          </li>
          <li className="flex items-start gap-2.5 border-b border-[#f0e6cc] py-2 text-[12px] text-[#4a4033]">
            <span className="mt-0.5 text-[#b08d57]">◉◉</span> Snapshot downloads a framed picture;
            photo mode adds a free orbit camera for it
          </li>
          <li className="flex items-start gap-2.5 py-2 text-[12px] text-[#4a4033]">
            <span className="mt-0.5 text-[#b08d57]">R</span> Reset camera · <Kbd>Esc</Kbd> close
            panels / leave photo mode
          </li>
        </ul>

        {/* Evidence legend (§16) */}
        <div className="rounded-xl border border-[#eadcbc] bg-[#faf4e2] p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
            How to read the history
          </p>
          <ul className="mt-2 space-y-1.5">
            {Object.values(EVIDENCE_META).map((m) => (
              <li key={m.label} className="flex items-start gap-2 text-[11px] leading-snug text-[#6a5a42]">
                <span
                  className={`mt-0.5 inline-flex shrink-0 items-center rounded-full border px-1.5 py-[1px] text-[8px] font-bold uppercase tracking-[0.12em] ${m.className}`}
                >
                  {m.short}
                </span>
                {m.title}
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Notebook (§15) ───────────────────────────────────────────

export function TungstenNotebookDialog() {
  const panel = useExplorer((s) => s.panel)
  const setPanel = useExplorer((s) => s.setPanel)
  const nb = TUNGSTEN_NOTEBOOK

  return (
    <Dialog open={panel === 'notebook'} onOpenChange={(o) => !o && setPanel(null)}>
      <DialogContent className="max-h-[88dvh] max-w-md overflow-y-auto rounded-2xl border-[#c9a86a] bg-[#faf1da] text-[#3b3226] shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-[#4a3a20]">
            Historical Notebook — 1904
          </DialogTitle>
          <DialogDescription className="text-[12px] text-[#6a5a42]">
            The documented story behind the workshop, with its uncertainties and sources.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <section className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/80 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
              <History className="h-3 w-3" /> Short history
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#4a4033]">{nb.history}</p>
          </section>

          <section className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/80 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
              <Users className="h-3 w-3" /> The inventors
            </p>
            <ul className="mt-1.5 space-y-2">
              {nb.inventors.map((inv) => (
                <li key={inv.name} className="text-[12px] leading-relaxed">
                  <span className="font-semibold text-[#3b3226]">{inv.name}</span>
                  <span className="ml-1.5 text-[10.5px] text-[#8a7a62]">
                    (also: {inv.alternates})
                  </span>
                  <span className="block text-[11.5px] text-[#6a5a42]">{inv.role}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[10.5px] leading-relaxed text-[#8a7a62]">{nb.naming}</p>
          </section>

          <section className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/80 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
              <FileText className="h-3 w-3" /> Patents
            </p>
            <ul className="mt-1.5 space-y-2">
              {nb.patents.map((p) => (
                <li key={p.title} className="text-[11.5px] leading-relaxed">
                  <span className="font-semibold text-[#3b3226]">{p.title}</span>
                  <span className="block text-[#6a5a42]">{p.detail}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/80 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
              <Cog className="h-3 w-3" /> Manufacturing notes
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#4a4033]">{nb.manufacturing}</p>
          </section>

          <section className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/80 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
              <BookType className="h-3 w-3" /> Terminology
            </p>
            <dl className="mt-1.5 space-y-1.5">
              {nb.terminology.map((t) => (
                <div key={t.term} className="text-[11.5px] leading-relaxed">
                  <dt className="inline font-semibold text-[#3b3226]">{t.term}</dt>
                  <dd className="inline text-[#6a5a42]"> — {t.meaning}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/80 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
              <CircleDashed className="h-3 w-3" /> Uncertainties
            </p>
            <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-[11.5px] leading-relaxed text-[#6a5a42]">
              {nb.uncertainties.map((u) => (
                <li key={u.slice(0, 24)}>{u}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/80 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
              <FlaskConical className="h-3 w-3" /> Timeline anchors
            </p>
            <ul className="mt-1.5 space-y-2">
              {TUNGSTEN_TIMELINE.map((t) => {
                const sources = getSources(t.sourceRefs)
                return (
                  <li key={t.id} className="text-[11.5px] leading-relaxed">
                    <span className="font-semibold text-[#3b3226]">
                      {t.label} — {t.title}
                    </span>
                    <span className="block text-[#6a5a42]">{t.body}</span>
                    {sources.length > 0 && (
                      <span className="mt-0.5 block text-[10px] text-[#8a7a62]">
                        {sources.map((s) => s.organization.split(' — ')[0]).join(' · ')}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  )
}
