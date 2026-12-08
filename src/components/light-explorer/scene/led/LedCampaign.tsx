'use client'

import { useState } from 'react'
import { ArrowRight, Check, Lock } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { getSources } from '@/data/sources'
import { STATUS_BUTTON } from '../campus/CampusJobHud'
import { LED_CHAPTERS, ledChapterUnlocked, type LedCampaignProgress, type LedChapter } from './led-campaign'
import { LED_FOCUSES, type LedFocus } from './led-layout'

function ChapterSources({ ids }: { ids: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
      {getSources(ids).map((source) => (
        <li key={source.id}>
          <a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            {source.title}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function LedCampaignDialog({
  open,
  onOpenChange,
  progress,
  activeId,
  onToggleSandbox,
  onSelectChapter,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  progress: LedCampaignProgress
  activeId: number | null
  onToggleSandbox: (sandbox: boolean) => void
  onSelectChapter: (id: number) => void
}) {
  const [selected, setSelected] = useState<number>(activeId ?? 1)
  const chapter = LED_CHAPTERS.find((c) => c.id === selected) ?? LED_CHAPTERS[0]
  const unlocked = ledChapterUnlocked(progress, chapter.id)
  const isDone = progress.completed.includes(chapter.id)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88dvh] overflow-y-auto border-[#b5c2cc] bg-[#f8fbfe] text-[#1f2b36] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">LED General Lighting Campaign (1962–2013)</DialogTitle>
          <DialogDescription className="text-[#4c5e6e]">
            Follow the transition from colored indicator LEDs to bright nitride blue, phosphor white, packaged lamp systems, and L Prize verification. Interactive outputs are simulated; historical records stay separate.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md border border-[#b5c2cc] bg-white px-3 text-xs font-semibold text-[#233240]">
            <input
              type="checkbox"
              className="accent-[#2b6496]"
              checked={progress.sandbox}
              onChange={(e) => onToggleSandbox(e.target.checked)}
            />
            Sandbox / Unlock all chapters
          </label>
        </div>

        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2" role="group" aria-label="LED campaign chapters">
          {LED_CHAPTERS.map((item) => {
            const itemUnlocked = ledChapterUnlocked(progress, item.id)
            const done = progress.completed.includes(item.id)
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected === item.id}
                onClick={() => setSelected(item.id)}
                className={`rounded-md border px-2.5 py-2 text-left text-xs transition focus-visible:outline-2 focus-visible:outline-[#2b6496] ${
                  selected === item.id ? 'border-[#2b6496] bg-[#e5f0fa]' : 'border-[#cbd6df] bg-white hover:bg-[#f0f5f9]'
                }`}
              >
                <span className="flex items-center justify-between gap-1 font-semibold">
                  <span>
                    {item.id} · {item.title}
                  </span>
                  {!itemUnlocked ? (
                    <Lock className="size-3.5 text-[#7c8c99]" aria-hidden="true" />
                  ) : done ? (
                    <Check className="size-3.5 text-[#227a4d]" aria-hidden="true" />
                  ) : null}
                </span>
                <span className="mt-0.5 block text-[#526575]">
                  {item.date}
                  {!itemUnlocked ? ' · Locked' : done ? ' · Complete (replayable)' : ''}
                </span>
              </button>
            )
          })}
        </div>

        <section aria-label={chapter.title} className="rounded-lg border border-[#cbd6df] bg-white p-3">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#2b6496]">
            Chapter {chapter.id} · {chapter.date}
          </p>
          <p className="mt-1 text-sm text-[#24323f]">{chapter.brief}</p>
          <p className="mt-1.5 text-xs font-semibold text-[#3f5568]">Objective: {chapter.objective}</p>
          <div className="mt-2 text-[#2b5b84]">
            <ChapterSources ids={chapter.sources} />
          </div>
          {!unlocked && (
            <p className="mt-2 text-xs font-semibold text-[#8a4d2c]">
              Finish Chapter {chapter.id - 1} (or enable Sandbox) to unlock this chapter.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectChapter(chapter.id)}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#234f78] px-3.5 text-xs font-semibold text-white transition hover:bg-[#1b3f61] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {activeId === chapter.id
                ? 'Continue chapter'
                : isDone
                  ? 'Replay chapter'
                  : 'Start chapter'}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      </DialogContent>
    </Dialog>
  )
}

export function LedChapterHud({
  chapter,
  completed,
  done,
  progressLabel,
  onWalkToTarget,
  onNextChapter,
  onOpenPicker,
  onExitCampaign,
  destinations,
  onVisit,
}: {
  chapter: LedChapter
  completed: boolean
  done: boolean
  progressLabel: string
  onWalkToTarget: (focus: LedFocus) => void
  onNextChapter: () => void
  onOpenPicker: () => void
  onExitCampaign: () => void
  destinations: LedFocus[]
  onVisit: (focus: LedFocus) => void
}) {
  const hasNext = chapter.id < LED_CHAPTERS.length
  return (
    <footer className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 sm:p-5 lg:px-10">
      <section
        aria-label="Active LED campaign chapter"
        className="pointer-events-auto mx-auto max-h-[42dvh] max-w-3xl overflow-y-auto rounded-xl border border-[#8fb3d4]/70 bg-[#1a242e]/95 px-3.5 py-2.5 text-[#eef4fa] shadow-2xl sm:px-5 sm:py-3"
      >
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#98c6f0]">
              Chapter {chapter.id} of {LED_CHAPTERS.length} · {chapter.date}
            </p>
            <h2 className="font-serif text-lg leading-tight">{chapter.title}</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={STATUS_BUTTON} onClick={onOpenPicker}>
              Chapters
            </button>
            <button type="button" className={STATUS_BUTTON} onClick={onExitCampaign}>
              Free roam
            </button>
          </div>
        </header>

        {done ? (
          <div className="mt-2 space-y-2 text-xs">
            <p className="flex items-center gap-1.5 font-semibold text-[#8be0a8]">
              <Check className="size-4 shrink-0" aria-hidden="true" />
              Chapter complete
            </p>
            <p className="leading-relaxed text-[#dce8f3]">{chapter.result}</p>
            <div className="text-[#9ec9f2]">
              <ChapterSources ids={chapter.sources} />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {hasNext && (
                <button
                  type="button"
                  onClick={onNextChapter}
                  className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#f0c778] px-3.5 text-xs font-bold text-[#1f2933] hover:bg-[#ffd68a]"
                >
                  Start Chapter {chapter.id + 1} <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-1.5 space-y-2 text-xs">
            <p className="text-[#d6e4f0]">{chapter.brief}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#567491]/55 bg-[#121a22] px-3 py-2">
              <div>
                <p className="font-semibold text-[#ffd98f]">{chapter.actionLabel}</p>
                <p className="text-[11px] text-[#b4c7d9]">
                  Station: {LED_FOCUSES[chapter.focus].name} · {progressLabel}
                  {completed ? ' (Previously completed)' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onWalkToTarget(chapter.focus)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-[#f0c778] px-3 text-xs font-bold text-[#1f2933] hover:bg-[#ffd68a]"
              >
                Walk to station <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {destinations.length > 0 && (
          <nav aria-label="Room stations" className="mt-2 flex flex-wrap gap-1.5">
            {destinations.map((id) => (
              <button key={id} type="button" className={STATUS_BUTTON} onClick={() => onVisit(id)}>
                {LED_FOCUSES[id].name}
              </button>
            ))}
          </nav>
        )}
      </section>
    </footer>
  )
}
