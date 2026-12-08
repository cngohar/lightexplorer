'use client'

/**
 * Dialogs — first-visit experiment briefing, help, sources, about
 * (accessible educational layer) and the historical notebook lightbox.
 */

import { useMemo, useRef } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Mouse,
  Move3d,
  ZoomIn,
  Crosshair,
  RotateCcw,
  Wind,
  Zap,
  FlaskConical,
  ListChecks,
  Flame,
  Copy,
  Download,
  Map,
  Moon,
  Camera,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { SOURCES } from '@/data/sources'
import { useExplorer } from '@/lib/explorer-store'
import {
  TungstenWelcomeDialog,
  TungstenHelpDialog,
  TungstenNotebookDialog,
} from '@/components/light-explorer/ui/tungsten/TungstenDialogs'
import {
  LangmuirWelcomeDialog,
  LangmuirHelpDialog,
  LangmuirNotebookDialog,
} from '@/components/light-explorer/ui/langmuir/LangmuirDialogs'
import { buildExperimentReport } from '@/lib/experiment-report'
import SemanticLayer from '@/components/light-explorer/seo/SemanticLayer'
import { HISTORY_EVENTS } from '@/data/history'
import { getSources } from '@/data/sources'
import { CAMPUS_SCENARIOS } from '@/components/light-explorer/scene/edison/campus-scenarios'

function Row({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <li className="flex items-center gap-2.5 py-1.5 text-[13px] text-[#4a4033]">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f3e9d2] text-[#8a6a3a]">
        {icon}
      </span>
      {text}
    </li>
  )
}

// ── Experiment briefing (first visit) ───────────────────────────

const BRIEFING_KEY = 'le-menlo-briefing-seen'

function briefingSeen(): boolean {
  try {
    return window.localStorage.getItem(BRIEFING_KEY) === '1'
  } catch {
    return false
  }
}

function markBriefingSeen() {
  try {
    window.localStorage.setItem(BRIEFING_KEY, '1')
  } catch {
    /* storage unavailable — the briefing simply re-shows next visit */
  }
}

const BRIEFING_STEPS = [
  {
    icon: Wind,
    title: 'Pull the vacuum',
    text: 'Walk upstairs in the Main Laboratory and open the Vacuum Bench. Pump out the air, warm the filament to release residual gas, then seal the glass tip.',
  },
  {
    icon: Zap,
    title: 'Throw the switch',
    text: 'At the upstairs Test Bench, open Power or press Space to close the switch. Complete the October chapter to unlock the December specimen.',
  },
  {
    icon: FlaskConical,
    title: 'Explore overload',
    text: 'Raise the dial above the 110 V model reference and watch the filament respond. The 22 October notebook records 18 carbon cells, not a mains voltage.',
  },
]

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-[#d8c9a8] bg-[#fffdf6] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#5a4a35] shadow-[0_1px_0_#d8c9a8]">
      {children}
    </kbd>
  )
}

function WelcomeDialog() {
  const panel = useExplorer((s) => s.panel)
  const { toast } = useToast()

  const close = () => {
    const firstClose = !briefingSeen()
    markBriefingSeen()
    useExplorer.getState().setPanel(null)
    // One-time contextual nudge — point the visitor at their next best
    // action instead of leaving them with a wall of controls.
    if (firstClose) {
      const st = useExplorer.getState()
      const tip = !st.sealed
        ? {
            title: 'Your first experiment',
            description:
              'Use the Campus map to walk to the upstairs Vacuum Bench. Pump the globe, then seal the tip.',
          }
        : !st.powered
          ? {
              title: 'Globe evacuated',
              description: 'Visit the upstairs Test Bench and press Space or open the Power panel.',
            }
          : {
              title: 'The laboratory is yours',
              description: 'The Help button (top right) lists every shortcut.',
            }
      toast(tip)
    }
  }

  return (
    <Dialog open={panel === 'welcome'} onOpenChange={(o) => !o && close()}>
      <DialogContent className="flex max-h-[88dvh] max-w-md flex-col gap-4 overflow-hidden rounded-2xl border-[#c9a86a] bg-[#faf1da] text-[#3b3226] shadow-2xl">
        <DialogHeader className="shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#b08d57]">
            Menlo Park · 31 December 1879
          </p>
          <DialogTitle className="font-serif text-xl text-[#4a3a20]">
            Welcome to Menlo Park
          </DialogTitle>
          <DialogDescription className="text-[12.5px] leading-relaxed text-[#6a5a42]">
            Walk between the laboratories, shops and offices of Menlo Park. Open
            Campaign to start with the platinum spiral and work toward the December
            demonstration. Visit any bench for a separate experiment.
          </DialogDescription>
        </DialogHeader>

        {/* Middle zone scrolls on short screens; the CTA below stays pinned. */}
        <div className="-mr-1.5 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1.5">
          <div className="flex flex-wrap gap-1.5">
            {['Simulated physics', 'Historical anchors', 'Interactive 3D'].map((b) => (
              <span
                key={b}
                className="rounded-full border border-[#d8c08a] bg-[#fffdf6] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#8a6a3a]"
              >
                {b}
              </span>
            ))}
          </div>

          <ol className="space-y-2">
            {BRIEFING_STEPS.map((s, i) => (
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

          <p className="flex items-start gap-1.5 rounded-xl border border-[#eadcbc] bg-[#faf4e2] px-3 py-2 text-[11px] leading-relaxed text-[#6a5a42]">
            <ListChecks className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b08d57]" aria-hidden />
            <span>
              Watch the <strong>First Light</strong> tracker (top center) — it
              checks off the six steps of the 1879 golden path as you complete
              them.
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[10.5px] text-[#8a7a62]">
            <Kbd>WASD</Kbd> walk
            <Kbd>E</Kbd> work or inspect
            <Kbd>Space</Kbd> power
            <Kbd>V</Kbd> pump
            <Kbd>R</Kbd> view
            <Kbd>M</Kbd> sound
            <Kbd>Esc</Kbd> close
          </div>
        </div>

        <div className="shrink-0 space-y-2">
          <button
            type="button"
            onClick={close}
            className="w-full rounded-xl bg-[#8a5a20] px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#fdf6e3] transition hover:bg-[#6f4818] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
          >
            Explore the campus
          </button>
          <p className="text-center text-[10px] text-[#8a7a62]">
            Shown once — reopen anytime from the Help button (top right).
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function HelpDialog() {
  const panel = useExplorer((s) => s.panel)
  return (
    <Dialog open={panel === 'help'} onOpenChange={(o) => !o && useExplorer.getState().setPanel(null)}>
      <DialogContent className="max-h-[88dvh] max-w-md overflow-y-auto rounded-2xl border-[#d8c9a8] bg-[#fffdf6] text-[#3b3226]">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold uppercase tracking-[0.22em] text-[#5a4a35]">
            Light Explorer
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed text-[#6a5a42]">
            Walk Menlo Park as it stood during the December 1879 lighting demonstration.
            The Campus map walks you to buildings, floors and workstations.
          </DialogDescription>
        </DialogHeader>
        <ul className="mt-1">
          <Row icon={<Mouse className="h-3.5 w-3.5" />} text="WASD, arrows or tap the ground to walk" />
          <Row icon={<Move3d className="h-3.5 w-3.5" />} text="E at a work spot, or tap a bench or door" />
          <Row icon={<Crosshair className="h-3.5 w-3.5" />} text="Click a part to inspect it · Isolate to focus alone" />
          <Row icon={<ZoomIn className="h-3.5 w-3.5" />} text="Double-click a part to focus the camera" />
          <Row icon={<Mouse className="h-3.5 w-3.5" />} text="Drag or swipe to orbit the lamp at the Test Bench" />
          <Row icon={<Moon className="h-3.5 w-3.5" />} text="Sun / moon button — swing the lab between daylight and a lamplit night" />
          <Row icon={<Map className="h-3.5 w-3.5" />} text="Guided tour — walk the 31 December 1879 demonstration in five stops" />
          <Row icon={<Camera className="h-3.5 w-3.5" />} text="Photo mode — hide the interface, orbit freely, capture a framed picture" />
          <Row icon={<RotateCcw className="h-3.5 w-3.5" />} text="R — reset camera" />
          <Row icon={<span className="text-[9px] font-bold">M</span>} text="M — mute / unmute sound effects" />
          <Row icon={<Wind className="h-3.5 w-3.5" />} text="V at the upstairs Vacuum Bench — run the pump or start degassing" />
          <Row icon={<Flame className="h-3.5 w-3.5" />} text="Filament Bench upstairs — fit Bristol board, cotton, bamboo, platinum or tungsten for a model comparison" />
          <Row icon={<FlaskConical className="h-3.5 w-3.5" />} text="Spare experiment room downstairs — carbonize and burn-test filament candidates" />
          <Row icon={<span className="text-[9px] font-bold">ESC</span>} text="Esc — close panels / deselect / leave photo mode" />
          <Row icon={<span className="text-[9px] font-bold">SPC</span>} text="Space at the upstairs Test Bench — toggle the power switch" />
        </ul>
        <p className="rounded-xl bg-[#faf4e2] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#6a5a42]">
          Use <strong>How built</strong> at the Test Bench for the nine-step animation.
          Open the lamp-work register at the Office or upstairs Technical Library. Use Notebook &amp; report
          at the Test Bench, Office or Library to download your experiment history. Photo mode supports drag to orbit and wheel or pinch to zoom.
        </p>
        <button
          type="button"
          onClick={() => useExplorer.getState().setPanel('welcome')}
          className="w-full rounded-xl border border-[#d8c9a8] bg-[#faf4e2] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8a5a20] transition hover:bg-[#f3e8cd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
        >
          Show the campus briefing again
        </button>
        <button type="button" className="min-h-9 text-xs underline" onClick={() => useExplorer.getState().setPanel('about')}>About this reconstruction</button>
      </DialogContent>
    </Dialog>
  )
}

function SourcesDialog() {
  const panel = useExplorer((s) => s.panel)
  return (
    <Dialog open={panel === 'sources'} onOpenChange={(o) => !o && useExplorer.getState().setPanel(null)}>
      <DialogContent className="max-w-lg rounded-2xl border-[#d8c9a8] bg-[#fffdf6] text-[#3b3226]">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold uppercase tracking-[0.22em] text-[#5a4a35]">
            Historical sources
          </DialogTitle>
          <DialogDescription className="text-[13px] text-[#6a5a42]">
            Every historical claim in Light Explorer traces back to these
            institutions.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[55vh] pr-3">
          <ul className="space-y-2.5">
            {SOURCES.map((s) => (
              <li key={s.id} className="rounded-xl border border-[#eadcbc] bg-[#faf4e2] p-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b08d57]">
                  {s.organization}
                </p>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13.5px] font-semibold text-[#3f6e8c] underline-offset-2 hover:underline"
                >
                  {s.title}
                </a>
                <p className="mt-1 text-[11.5px] leading-relaxed text-[#6a5a42]">{s.notes}</p>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

function AboutDialog() {
  const panel = useExplorer((s) => s.panel)
  return (
    <Dialog open={panel === 'about'} onOpenChange={(o) => !o && useExplorer.getState().setPanel(null)}>
      <DialogContent className="max-w-2xl rounded-2xl border-[#d8c9a8] bg-[#fffdf6] text-[#3b3226]">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold uppercase tracking-[0.22em] text-[#5a4a35]">
            About this experiment
          </DialogTitle>
          <DialogDescription className="text-[12.5px] text-[#6a5a42]">
            The full educational content of Light Explorer — the same text
            available to search engines and screen readers.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[62vh] rounded-xl border border-[#eadcbc] pr-3">
          <SemanticLayer />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

function NotebookDialog() {
  const panel = useExplorer((s) => s.panel)
  const opener = useRef<HTMLElement | null>(null)
  const { toast } = useToast()
  const event = useMemo(
    () => HISTORY_EVENTS.find((e) => e.id === 'oct-22-1879')!,
    [],
  )
  const sources = getSources(event.sourceRefs)

  const reconstruct = () => {
    window.dispatchEvent(new Event('le:menlo-october'))
  }

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(buildExperimentReport())
      toast({
        title: 'Report copied',
        description: 'Your bench readings are on the clipboard.',
      })
    } catch {
      toast({
        title: 'Copy unavailable',
        description: 'The browser refused clipboard access — use Download instead.',
      })
    }
  }

  const downloadReport = () => {
    try {
      const blob = new Blob([buildExperimentReport()], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'light-explorer-report.txt'
      a.click()
      URL.revokeObjectURL(url)
      toast({
        title: 'Report saved',
        description: 'light-explorer-report.txt is in your downloads.',
      })
    } catch {
      toast({
        title: 'Download failed',
        description: 'The browser blocked the download — try Copy instead.',
      })
    }
  }

  return (
    <Dialog open={panel === 'notebook'} onOpenChange={(o) => !o && useExplorer.getState().setPanel(null)}>
      <DialogContent onOpenAutoFocus={() => {
        opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      }} onCloseAutoFocus={(focusEvent) => {
        if (!opener.current?.isConnected || opener.current === document.body) return
        focusEvent.preventDefault()
        opener.current.focus({ preventScroll: true })
      }} className="max-h-[88dvh] max-w-md overflow-y-auto rounded-2xl border-[#c9a86a] bg-[#faf1da] text-[#3b3226] shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-[#4a3a20]">
            Laboratory Notebook — 21–22 October 1879
          </DialogTitle>
          <DialogDescription className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8a6a3a]">
            Documented history · Menlo Park
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5 font-serif text-[13.5px] leading-relaxed text-[#4a3a24]">
          <p>
            &ldquo;Straight carbonized cotton thread — sealed in a globe, air exhausted
            by pump. Current applied through platinum leads.&rdquo;
          </p>
          <p>
            The 22 October entry records the filament&apos;s{' '}
            <strong>starting resistance of 113 Ω</strong>, later noted at{' '}
            <strong>about 140 Ω</strong>, and a glow of roughly{' '}
            <strong>half candle power</strong>.
          </p>
          <p>
            The notebook records <strong>18 carbon cells</strong>, not a
            voltage. The live model uses 110 V as a simulation reference. After
            13½ hours the team increased the battery input; the bulb cracked
            about an hour later.
          </p>
          <p className="text-[11.5px] text-[#7a6238]">
            Paraphrase of the account preserved by the Edison Papers. Values are
            historical measurements; the animated reconstruction is a modern
            approximation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {sources.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-[#d8c08a] bg-[#fffdf6] px-2.5 py-1.5 text-[10.5px] font-medium text-[#3f6e8c] underline-offset-2 hover:underline"
            >
              {s.organization} →
            </a>
          ))}
        </div>

        {/* Take your findings home — live bench snapshot */}
        <div className="rounded-xl border border-[#d8c08a] bg-[#fffdf6] p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a6a3a]">
            Your bench, right now
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#6a5a42]">
            Copy or download the bench readings, Menlo Park campaign progress, and saved workshop attempts and filament trials.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={copyReport}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#d8c08a] bg-[#faf4e2] px-3 py-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#8a5a20] transition hover:bg-[#f3e8cd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
            >
              <Copy className="h-3.5 w-3.5" /> Copy report
            </button>
            <button
              type="button"
              onClick={downloadReport}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#d8c08a] bg-[#faf4e2] px-3 py-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#8a5a20] transition hover:bg-[#f3e8cd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
            >
              <Download className="h-3.5 w-3.5" /> Download .txt
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={reconstruct}
          className="w-full rounded-xl bg-[#8a5a20] px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#fdf6e3] transition hover:bg-[#6f4818]"
        >
          Walk to the test bench and load October
        </button>
      </DialogContent>
    </Dialog>
  )
}

function LampWorksDialog({ era }: { era: 'incandescent-era' | 'fluorescent' | 'halogen' }) {
  const panel = useExplorer((s) => s.panel)
  const setPanel = useExplorer((s) => s.setPanel)
  const scenario = CAMPUS_SCENARIOS[era]
  const fluorescent = era === 'fluorescent'
  const halogen = era === 'halogen'
  const welcome = panel === 'welcome'
  const notebook = panel === 'notebook'
  const open = welcome || notebook || panel === 'help'
  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (next) return
      if (welcome) {
        const key = fluorescent ? 'le-fluorescent-briefing-seen' : halogen ? 'le-halogen-briefing-seen' : 'le-incandescent-briefing-seen'
        try { localStorage.setItem(key, '1') } catch { /* Storage unavailable */ }
      }
      setPanel(null)
    }}>
      <DialogContent className="max-h-[86dvh] overflow-y-auto border-[#d8c9a8] bg-[#fffdf6] text-[#3b3226] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">{welcome ? fluorescent ? 'The commercial fluorescent lamp' : halogen ? 'The GE Quartzline lamp' : 'The coiled-coil lamp'
            : notebook ? 'Lamp works notebook' : `Using the ${scenario.year} Free Lab`}</DialogTitle>
          <DialogDescription className="text-[#6c5540]">
            {notebook ? scenario.notebook : fluorescent ? 'Start an early fluorescent lamp and compare two period phosphors.' : halogen ? 'Compare inert argon against an iodine regenerative fill at 500 W.' : 'Compare a single coil and a double coil at the photometry bench.'}
          </DialogDescription>
        </DialogHeader>
        {notebook ? <div className="space-y-2 text-sm">
          {scenario.notes.map((note) => <p key={note}>{note}</p>)}
          <ul className="space-y-1">
            {scenario.sources.map(([title, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer" className="underline decoration-[#ad8154] underline-offset-3">{title}</a></li>)}
          </ul>
        </div> : fluorescent ? <div className="space-y-2 text-sm">
          <p>Preheat the cathodes, then step through the opening of the automatic thermal starter. Record each color’s published light output. Switch off before changing tubes.</p>
          <p>Drag or swipe to orbit. Use Cutaway to see the cathodes and the illustrated UV path. Press R to reset the camera or Space to advance the starter.</p>
          <p>Return to campus to coat and assemble a tube. The Lamp works notebook links the primary records used for the job.</p>
        </div> : halogen ? <div className="space-y-2 text-sm">
          <p>Compare the 500T3Q/CL quartz tungsten-halogen fill (iodine + argon) against a bare argon fill at 500 W. Watch how the inert fill darkens the wall while the iodine cycle keeps the fused quartz clear.</p>
          <p>Drag or swipe to orbit. Use Cutaway to inspect the tungsten filament and the simulated iodine return cycle. Press R to reset the camera or Space to energize.</p>
          <p>Return to campus to assemble the 4⅝-inch quartz tube on the 1959 Nela Park line. The Lamp works notebook links the primary patents and GE catalog sheet.</p>
        </div> : <div className="space-y-2 text-sm">
          <p>Open Coil comparison and switch on the lamp. Record a steady reading for each filament at 110 V and full fill.</p>
          <p>Drag or swipe to orbit. Use Cutaway to see inside the glass, click a part to inspect it, and press R to reset the camera.</p>
          <p>The campus lamp job takes you through both winding passes, filling, and the final light test.</p>
        </div>}
      </DialogContent>
    </Dialog>
  )
}

export default function Dialogs() {
  // Era-aware dialogs: each laboratory has its own welcome / help /
  // notebook; Sources and About are shared (registry-driven).
  const view = useExplorer((s) => s.view)
  if (view === 'incandescent-era' || view === 'hid' || view === 'cfl' || view === 'led') return <><SourcesDialog /><AboutDialog /></>
  if (view === 'fluorescent' || view === 'halogen') return <><LampWorksDialog era={view} /><SourcesDialog /><AboutDialog /></>
  if (view === 'tungsten') {
    return (
      <>
        <TungstenWelcomeDialog />
        <TungstenHelpDialog />
        <SourcesDialog />
        <AboutDialog />
        <TungstenNotebookDialog />
      </>
    )
  }
  if (view === 'langmuir') {
    return (
      <>
        <LangmuirWelcomeDialog />
        <LangmuirHelpDialog />
        <SourcesDialog />
        <AboutDialog />
        <LangmuirNotebookDialog />
      </>
    )
  }
  return (
    <>
      <WelcomeDialog />
      <HelpDialog />
      <SourcesDialog />
      <AboutDialog />
      <NotebookDialog />
    </>
  )
}
