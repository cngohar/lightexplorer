import { useEffect, useRef } from 'react'
import { MODEL, type ThermalRun } from './regulator-model'
import css from './RegulatorHud.module.css'

const pens = ['#a9532b', '#3f6e8c', '#4f6446']
export function Trace({ run }: { run: ThermalRun }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current, ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const w = c.width, h = c.height, border = 8
    ctx.clearRect(0, 0, w, h)
    ctx.lineWidth = 1; ctx.strokeStyle = '#cec0a5'
    for (let i = 0; i <= 4; i++) {
      const y = border + (h - border * 2) * i / 4
      ctx.beginPath(); ctx.moveTo(border, y); ctx.lineTo(w - border, y); ctx.stroke()
    }
    const start = run.trace.length === MODEL.traceCapacity ? run.nextSample : 0
    const channels = ['spiralKelvin', 'actuatorKelvin', 'current'] as const
    channels.forEach((key, line) => {
      ctx.beginPath(); ctx.strokeStyle = pens[line]; ctx.lineWidth = 2.5
      for (let i = 0; i < run.trace.length; i++) {
        const value = run.trace[(i + start) % MODEL.traceCapacity][key]
        const max = key === 'current' ? MODEL.traceCurrentMax : MODEL.traceTempMaxK
        const x = border + i / (MODEL.traceCapacity - 1) * (w - border * 2)
        const y = h - border - Math.min(1, value / max) * (h - border * 2)
        if (i) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
      }
      ctx.stroke()
    })
  }, [run])
  return <figure className={css.trace}><figcaption>Interpretive / Modern · Diagnostic overlay</figcaption>
    <canvas width={560} height={154} ref={ref} role="img" aria-label="Simulated temperatures and spiral current over the last thirty seconds" />
    <div>{['Spiral', 'Actuator', 'Current'].map((name, i) => <span key={name} style={{ color: pens[i] }}>{name} {[
      run.spiralKelvin.toFixed(0) + ' K', run.actuatorKelvin.toFixed(0) + ' K', run.current.toFixed(2) + ' A'][i]}</span>)}</div>
    <small>30 s window · 0–{MODEL.traceTempMaxK} K · 0–{MODEL.traceCurrentMax} A</small></figure>
}
