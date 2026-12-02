'use client'

/**
 * LangmuirDialogs — era-specific dialogs for the 1913 laboratory:
 *  · Welcome — the first-time flow: a short "Why fill the bulb?" prompt.
 *  · Help — controls + the evidence legend.
 *  · Notebook — history, the people, the fill principle, terminology,
 *    uncertainties, citations.
 * Sources/About are shared with the other eras (registry-driven).
 */

import {
  Lightbulb,
  Search,
  Wrench,
  Wind,
  History,
  Users,
  FileText,
  Cog,
  BookType,
  CircleDashed,
  Archive,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import { getSources } from '@/data/sources'
import {
  EVIDENCE_META,
  LANGMUIR_NOTEBOOK,
  LANGMUIR_TIMELINE,
} from '@/data/langmuir-era'
import { ARCHIVE_CORNER, SITE_EVIDENCE_META } from '@/data/schenectady-site'

const LM_BRIEFING_KEY = 'le-lm-briefing-seen'

function lmBriefingSeen(): boolean {
  try {
    return window.localStorage.getItem(LM_BRIEFING_KEY) === '1'
  } catch {
    return false
  }
}

function markLmBriefingSeen() {
  try {
    window.localStorage.setItem(LM_BRIEFING_KEY, '1')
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

// ── Welcome — "Why fill the bulb?" ──────────────────────────

const FIRST_STEPS = [
  {
    icon: Lightbulb,
    title: 'Examine the lamp',
    text: 'Look inside: a tight coil of drawn tungsten wire — a geometry the brittle 1904 rods could never take. That coil IS the story.',
  },
  {
    icon: Search,
    title: 'Run the experiment',
    text: 'Open the Gas panel: pump the air out, fill with nitrogen, throw the switch. Watch the light, the glass, and the lamp\'s life.',
  },
  {
    icon: Wrench,
    title: 'Take it apart',
    text: 'Try Cutaway, Disassemble and X-Ray — then "How made" to walk the fill cycle, and the 100-hour burn on the rack.',
  },
]

export function LangmuirWelcomeDialog() {
  const panel = useExplorer((s) => s.panel)

  const close = () => {
    markLmBriefingSeen()
    useExplorer.getState().setPanel(null)
  }

  return (
    <Dialog open={panel === 'welcome'} onOpenChange={(o) => !o && close()}>
      <DialogContent className="flex max-h-[88dvh] max-w-md flex-col gap-4 overflow-hidden rounded-2xl border-[#c9a86a] bg-[#faf1da] text-[#3b3226] shadow-2xl">
        <DialogHeader className="shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#b08d57]">
            ElectraSim · Laboratory 1913 · Schenectady
          </p>
          <DialogTitle className="font-serif text-xl text-[#4a3a20]">Why fill the bulb?</DialogTitle>
          <DialogDescription className="text-[12.5px] leading-relaxed text-[#6a5a42]">
            Vacuum lamps blacken and die. Irving Langmuir&apos;s counter-intuitive answer was to
            let gas back in — and to wind the filament into a coil that could afford it. This
            laboratory is a <strong>historical reconstruction</strong> — the experiment will show
            you why it mattered.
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
          <p className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/70 px-3 py-2.5 text-[11.5px] leading-relaxed text-[#6a5a42]">
            <span className="font-bold uppercase tracking-[0.14em] text-[#a08248]">Watch the glass</span>{' '}
            — a vacuum lamp browns as it burns; the nitrogen-filled coil lamp stays clear. The glass
            keeps the score.
          </p>
        </div>

        <button
          type="button"
          onClick={close}
          className="shrink-0 rounded-xl bg-[#8a5a20] px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#fdf6e3] transition hover:bg-[#6f4818]"
        >
          Enter the laboratory
        </button>
      </DialogContent>
    </Dialog>
  )
}

// ── Help ────────────────────────────────────────────────────

const HELP_ROWS: { icon: React.ComponentType<{ className?: string }>; text: string }[] = [
  { icon: Search, text: 'Click a part of the lamp to inspect it — evidence class and all' },
  { icon: Wrench, text: 'Double-click a part to focus the camera' },
  { icon: Wind, text: 'Gas panel — pump out, fill with nitrogen, swap the filament' },
  { icon: Lightbulb, text: 'Power panel — drive the bench supply and close the switch' },
  { icon: History, text: '100-hour burn — the optional life-test challenge on the rack' },
  { icon: FileText, text: 'Guided tour — the whole story, visitor-paced' },
]

export function LangmuirHelpDialog() {
  const panel = useExplorer((s) => s.panel)

  return (
    <Dialog open={panel === 'help'} onOpenChange={(o) => !o && useExplorer.getState().setPanel(null)}>
      <DialogContent className="flex max-h-[88dvh] max-w-md flex-col gap-4 overflow-hidden rounded-2xl border-[#c9a86a] bg-[#faf1da] text-[#3b3226] shadow-2xl">
        <DialogHeader className="shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#b08d57]">
            ElectraSim · Help · 1913
          </p>
          <DialogTitle className="font-serif text-xl text-[#4a3a20]">Laboratory guide</DialogTitle>
          <DialogDescription className="text-[12.5px] leading-relaxed text-[#6a5a42]">
            Every interaction is era-honest: the fill cycle, the coil, the glass. Historical
            reconstructions are labeled; the physics readouts are educational models.
          </DialogDescription>
        </DialogHeader>

        <div className="-mr-1.5 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1.5">
          <ul>
            {HELP_ROWS.map((r) => (
              <li key={r.text} className="flex items-center gap-2.5 py-1.5 text-[13px] text-[#4a4033]">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f3e9d2] text-[#8a6a3a]">
                  <r.icon className="h-3.5 w-3.5" />
                </span>
                {r.text}
              </li>
            ))}
            <li className="flex items-center gap-2.5 py-1.5 text-[13px] text-[#4a4033]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f3e9d2] text-[#8a6a3a]">
                <span className="flex gap-0.5">
                  <Kbd>Esc</Kbd>
                  <Kbd>R</Kbd>
                  <Kbd>Space</Kbd>
                </span>
              </span>
              Close panels · reset camera · throw the switch
            </li>
          </ul>

          <div className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/70 p-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
              Evidence legend
            </p>
            <ul className="mt-2 space-y-1.5">
              {Object.entries(EVIDENCE_META).map(([k, meta]) => (
                <li key={k} className="flex items-center gap-2 text-[11.5px] text-[#6a5a42]">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-[2px] text-[8.5px] font-bold uppercase tracking-[0.16em] ${meta.className}`}
                  >
                    {meta.label}
                  </span>
                  {meta.title}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={() => useExplorer.getState().setPanel(null)}
          className="shrink-0 rounded-xl bg-[#8a5a20] px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#fdf6e3] transition hover:bg-[#6f4818]"
        >
          Back to the laboratory
        </button>
      </DialogContent>
    </Dialog>
  )
}

// ── Notebook ────────────────────────────────────────────────

function NotebookSection({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-[#eadcbc] bg-[#fffdf6]/70 p-3">
      <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7a5a20]">
        <Icon className="h-3.5 w-3.5 text-[#b08d57]" aria-hidden />
        {title}
      </h4>
      <div className="mt-1.5 space-y-1.5 text-[12px] leading-relaxed text-[#5a4a35]">{children}</div>
    </section>
  )
}

export function LangmuirNotebookDialog() {
  const panel = useExplorer((s) => s.panel)
  const nb = LANGMUIR_NOTEBOOK

  return (
    <Dialog
      open={panel === 'notebook'}
      onOpenChange={(o) => !o && useExplorer.getState().setPanel(null)}
    >
      <DialogContent className="flex max-h-[88dvh] max-w-lg flex-col gap-3 overflow-hidden rounded-2xl border-[#c9a86a] bg-[#faf1da] text-[#3b3226] shadow-2xl">
        <DialogHeader className="shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#b08d57]">
            ElectraSim · Historical notebook · 1913
          </p>
          <DialogTitle className="font-serif text-xl text-[#4a3a20]">
            The gas-filled lamp — research notes
          </DialogTitle>
          <DialogDescription className="text-[12.5px] leading-relaxed text-[#6a5a42]">
            What is documented, what is inferred, what is rebuilt — and where every claim comes
            from.
          </DialogDescription>
        </DialogHeader>

        <div className="-mr-1.5 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1.5">
          <NotebookSection icon={History} title="History">
            {nb.history}
          </NotebookSection>

          <NotebookSection icon={Users} title="The people">
            {nb.inventors.map((p) => (
              <p key={p.name}>
                <span className="font-semibold text-[#4a3a20]">{p.name}</span> — {p.role}
              </p>
            ))}
            <p className="text-[11.5px] italic text-[#8a7a62]">{nb.naming}</p>
          </NotebookSection>

          <NotebookSection icon={FileText} title="The principle & patents">
            {nb.patents.map((p) => (
              <p key={p.title}>
                <span className="font-semibold text-[#4a3a20]">{p.title}</span> — {p.detail}
              </p>
            ))}
          </NotebookSection>

          <NotebookSection icon={Cog} title="Manufacturing notes">
            {nb.manufacturing}
          </NotebookSection>

          <NotebookSection icon={BookType} title="Terminology">
            <ul className="space-y-1">
              {nb.terminology.map((t) => (
                <li key={t.term}>
                  <span className="font-semibold text-[#4a3a20]">{t.term}</span> — {t.meaning}
                </li>
              ))}
            </ul>
          </NotebookSection>

          <NotebookSection icon={CircleDashed} title="Uncertainties">
            <ul className="list-disc space-y-1 pl-4">
              {nb.uncertainties.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </NotebookSection>

          <NotebookSection icon={History} title="Timeline">
            <ul className="space-y-1.5">
              {LANGMUIR_TIMELINE.map((t) => (
                <li key={t.id}>
                  <span className="font-semibold text-[#4a3a20]">
                    {t.period} — {t.title}
                  </span>
                  <br />
                  {t.body}
                </li>
              ))}
            </ul>
          </NotebookSection>

          <NotebookSection icon={Archive} title="Archive Corner · the laboratory, 1900–1950">
            <p className="text-[11.5px] italic text-[#8a7a62]">
              The exhibit wall inside the Research Laboratory. Later buildings and lamps are taught here,
              labeled by period — never modeled in the 1913 rooms or on this bench.
            </p>
            <ul className="mt-1.5 space-y-1.5">
              {ARCHIVE_CORNER.map((card) => (
                <li key={card.id}>
                  <span className="font-semibold text-[#4a3a20]">{card.era} — {card.title}</span>
                  {' '}
                  <span className="rounded border border-[#d7bd91] bg-[#f8efdc] px-1 text-[10px] uppercase tracking-wide text-[#7a5a20]"
                    title={SITE_EVIDENCE_META[card.evidence].title}>
                    {SITE_EVIDENCE_META[card.evidence].label}
                  </span>
                  <br />
                  {card.body}
                </li>
              ))}
            </ul>
          </NotebookSection>

          <NotebookSection icon={FileText} title="Sources">
            <p className="text-[11.5px] italic text-[#8a7a62]">
              Full source registry available from the Sources panel.
            </p>
          </NotebookSection>
        </div>

        <button
          type="button"
          onClick={() => useExplorer.getState().setPanel(null)}
          className="shrink-0 rounded-xl bg-[#8a5a20] px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#fdf6e3] transition hover:bg-[#6f4818]"
        >
          Close the notebook
        </button>
      </DialogContent>
    </Dialog>
  )
}

// re-exported for the app root's era dispatch
export { getSources }
