import {
  LED_PRODUCT_RECORDS,
  type LedProductRecordId,
  type LedWhiteMode,
} from '@/data/led-era'

export interface LedNotebookEntry {
  id: number
  timestamp: string
  recordLabel: string
  watts: number
  lumens: number
  efficacy: number | null
  cctK: number
  cri: number | null
  status: 'Historical record' | 'Simulated dimmed'
}

export function ledInstantOutput(power: boolean, dimmer: number): number {
  if (!power) return 0
  return Math.max(0.1, Math.min(1, dimmer))
}

export function ledSimulatedReading(
  productId: LedProductRecordId,
  dimmer: number,
  power: boolean,
) {
  const spec = LED_PRODUCT_RECORDS[productId]
  const clamped = Math.max(0.1, Math.min(1, dimmer))
  const isRatedPoint = Math.abs(clamped - 1) < 0.005

  if (!power) {
    return {
      isHistorical: false,
      statusLabel: 'Circuit open · instant-off',
      watts: 0,
      lumens: 0,
      efficacyLmPerW: null as number | null,
      cctK: spec.cctK,
      cri: spec.cri,
    }
  }

  if (isRatedPoint) {
    return {
      isHistorical: true,
      statusLabel: `Historical specification · ${spec.label}`,
      watts: spec.watts,
      lumens: spec.lumens,
      efficacyLmPerW: spec.efficacyLmPerW,
      cctK: spec.cctK,
      cri: spec.cri,
    }
  }

  // Simulated dimming model: lumens scale slightly sub-linearly with power;
  // labeled simulated so historical product specifications are never overwritten.
  const simWatts = Number((spec.watts * clamped).toFixed(1))
  const simLumens = Math.round(spec.lumens * clamped ** 0.92)
  const simEfficacy = simWatts > 0 ? Number((simLumens / simWatts).toFixed(1)) : null
  return {
    isHistorical: false,
    statusLabel: `Simulated dimmed (${Math.round(clamped * 100)}%) · not a measured spec`,
    watts: simWatts,
    lumens: simLumens,
    efficacyLmPerW: simEfficacy,
    cctK: spec.cctK,
    cri: spec.cri,
  }
}

export type SpectrumPoint = { nm: number; intensity: number }

const WAVELENGTHS = [410, 430, 450, 470, 490, 510, 530, 550, 570, 590, 610, 630, 650, 670, 690]

const GAUSS = (nm: number, center: number, width: number, amp: number) =>
  amp * Math.exp(-0.5 * ((nm - center) / width) ** 2)

/** Illustrative normalized spectrum curve (410–690 nm) for educational mode comparison. */
export function ledSpectrumCurve(mode: LedWhiteMode): SpectrumPoint[] {
  return WAVELENGTHS.map((nm) => {
    let intensity = 0.02
    if (mode === 'blue-only') {
      intensity += GAUSS(nm, 452, 13, 0.98)
    } else if (mode === 'blue-yag') {
      intensity += GAUSS(nm, 452, 13, 0.88) + GAUSS(nm, 562, 46, 0.68)
    } else {
      intensity +=
        GAUSS(nm, 452, 12, 0.78) + GAUSS(nm, 528, 15, 0.74) + GAUSS(nm, 632, 13, 0.82)
    }
    return { nm, intensity: Math.min(1, Number(intensity.toFixed(3))) }
  })
}

/** Illustrative junction thermal model showing LEDs still generate waste heat requiring a thermal path. */
export function ledThermalStatus(power: boolean, dimmer: number, heatsinkMounted: boolean) {
  if (!power) {
    return {
      tempC: 24,
      level: 'ambient' as const,
      note: 'Ambient (24 °C). LEDs produce no light-beam IR heat like filaments, yet powered junctions still generate conducted heat.',
    }
  }
  const load = Math.max(0.1, Math.min(1, dimmer))
  const tempC = heatsinkMounted
    ? Math.round(28 + load * 34)
    : Math.round(45 + load * 62)
  return heatsinkMounted
    ? {
        tempC,
        level: 'controlled' as const,
        note: `Simulated ~${tempC} °C junction: aluminum thermal path dissipates waste heat into ambient air.`,
      }
    : {
        tempC,
        level: 'elevated' as const,
        note: `Simulated ~${tempC} °C elevated junction: without a heat sink, waste heat builds up and degrades efficiency & life.`,
      }
}
