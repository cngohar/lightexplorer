export const MENLO_SUPPLY = 110
export const MENLO_LAMP_OHMS = 146

export function branchCircuit(mode: 'series' | 'parallel', closed: boolean[], volts: number, ohms: number) {
  const parallel = mode === 'parallel'
  const connected = closed.length > 0 && closed.every(Boolean)
  const current = volts / ohms
  const lamps = closed.map((on) => parallel ? (on ? current : 0) : (connected ? current / closed.length : 0))
  const total = parallel ? lamps.reduce((sum, amps) => sum + amps, 0) : (lamps[0] ?? 0)
  return { lamps, total, watts: volts * total }
}
