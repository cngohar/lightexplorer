import { useEffect, useRef } from 'react'
import { OCTOBER_RECORD as record } from '@/data/cotton-thread-era'
import type { Post } from '../regulator/regulator-model'
import css from '../regulator/RegulatorHud.module.css'
import { resistance, type Run } from './cotton-model'

export function CottonTrace({ run, post }: { run: Run; post: Post }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const w = 580, h = 164, last = record.steadyHours + record.boostHours
    const x = (hours: number) => 48 + (w - 67) * hours / last
    const y = (ohms: number) => 123 - (ohms - 108) * 2.65
    ctx.clearRect(0, 0, w, h)
    ctx.font = '17px monospace'
    for (const ohms of [113, 140]) {
      ctx.fillStyle = '#493e30'; ctx.fillText(String(ohms), 7, y(ohms) + 5)
      ctx.strokeStyle = '#c8b99c'; ctx.beginPath(); ctx.moveTo(x(0), y(ohms)); ctx.lineTo(x(last), y(ohms)); ctx.stroke()
    }
    ctx.fillStyle = '#493e30'; ctx.fillText('Ω', 8, 18); ctx.fillText('0 h', x(0), h - 8); ctx.fillText('14½ h', w - 67, h - 8)
    if (run.phase === 'idle' || run.phase === 'benchmark' || run.phase === 'oxidized') return
    const end = run.boostAt ?? run.hours
    ctx.strokeStyle = '#3f6e8c'; ctx.lineWidth = 2.8; ctx.beginPath()
    ctx.moveTo(x(0), y(resistance(0, post)))
    const samples = Math.ceil(x(end) - x(0))
    for (let i = 1; i <= samples; i++) {
      const t = end * i / samples
      ctx.lineTo(x(t), y(resistance(t, post)))
    }
    ctx.stroke()
    if (run.boostAt !== null) {
      ctx.fillStyle = '#b86f3b55'; ctx.fillRect(x(run.boostAt), 23, x(run.hours) - x(run.boostAt), 109)
    }
    if (run.phase === 'cracked') {
      ctx.strokeStyle = '#854530'; ctx.beginPath(); ctx.moveTo(x(run.hours) - 4, 28); ctx.lineTo(x(run.hours) + 4, 36)
      ctx.moveTo(x(run.hours) + 4, 28); ctx.lineTo(x(run.hours) - 4, 36); ctx.stroke()
    }
  }, [post, run])
  return <figure className={css.trace}><figcaption>Interpretive · Modern diagnostic trace</figcaption>
    <canvas ref={canvas} width={580} height={164} role="img" aria-label="Resistance versus elapsed hours. The rise occurs in the first half hour. Shading marks the raised input, a cross marks fracture." />
    <small>Simulated · Blue line, resistance · Shading, three gas jets · ×, fracture</small></figure>
}
