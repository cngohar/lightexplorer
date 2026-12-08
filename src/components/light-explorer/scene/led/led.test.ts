import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LIGHT_ERAS } from '@/data/eras'
import {
  LED_EPITAXY_LAYERS,
  LED_LPRIZE_LIFETIME_RECORDS,
  LED_MILESTONES,
  LED_ORIGIN_EXHIBITS,
  LED_PART_DETAILS,
  LED_PRODUCT_RECORDS,
  LED_SOURCES,
  LED_SYSTEM_PARTS,
  LED_WHITE_MODES,
} from '@/data/led-era'
import { SOURCE_MAP } from '@/data/sources'
import { WORKSHOPS } from '../../gateway/workshops'
import { LED_CHAPTERS } from './led-campaign'
import { LED_EVIDENCE, LED_TOUR } from './led-evidence'
import {
  ANNEX_IDS,
  BUILDING_IDS,
  FOCUS_IDS,
  LED_BOUNDS,
  LED_FOCUSES,
  LED_START,
  ledDoor,
  ledRoomAt,
  ledSegment,
  routeLed,
} from './led-layout'
import {
  ledInstantOutput,
  ledSimulatedReading,
  ledSpectrumCurve,
  ledThermalStatus,
} from './led-simulation'

test('LED General Lighting is playable at 2000 with all historical records and registered sources', () => {
  const index = LIGHT_ERAS.findIndex(({ id }) => id === 'led-era')
  assert.ok(index > 0)
  const era = LIGHT_ERAS[index]
  assert.equal(era.year, 2000)
  assert.equal(era.period, '1962–2012')
  assert.equal(era.title, 'LED General Lighting')
  assert.equal(era.status, 'available')
  assert.equal(era.visual, 'led')
  assert.equal(WORKSHOPS.led.view, 'led')

  assert.equal(LED_SYSTEM_PARTS.length, 7)
  assert.equal(LED_CHAPTERS.length, 6)

  const refs = [
    ...LED_SOURCES,
    ...LED_MILESTONES.flatMap((c) => c.sourceRefs),
    ...LED_ORIGIN_EXHIBITS.flatMap((e) => [...e.sourceRefs]),
    ...LED_EPITAXY_LAYERS.flatMap((l) => [...l.sourceRefs]),
    ...Object.values(LED_WHITE_MODES).flatMap((m) => m.sourceRefs),
    ...Object.values(LED_PART_DETAILS).flatMap((p) => p.sourceRefs),
    ...Object.values(LED_PRODUCT_RECORDS).flatMap((r) => r.sourceRefs),
    ...LED_LPRIZE_LIFETIME_RECORDS.flatMap((r) => [...r.sourceRefs]),
    ...Object.values(LED_EVIDENCE).flat().flatMap((c) => c.sourceRefs),
    ...LED_TOUR.flatMap((t) => t.sourceRefs),
    ...LED_CHAPTERS.flatMap((c) => c.sources),
  ]
  for (const ref of refs) assert.ok(SOURCE_MAP[ref], `missing source: ${ref}`)
})

test('LED campus doors and all 6 stations connect without crossing walls or benches', () => {
  assert.ok(LED_BOUNDS.right - LED_BOUNDS.left >= 90)
  assert.ok(LED_BOUNDS.south - LED_BOUNDS.north >= 70)
  assert.equal(ANNEX_IDS.length, 5)
  const destinations = [
    LED_START,
    ...BUILDING_IDS.map((id) => ledDoor(id)),
    ...FOCUS_IDS.map((id) => LED_FOCUSES[id].stand),
  ]
  for (const id of BUILDING_IDS) assert.equal(ledRoomAt(ledDoor(id)), id)
  for (const id of FOCUS_IDS) assert.equal(ledRoomAt(LED_FOCUSES[id].stand), LED_FOCUSES[id].room)

  for (const from of destinations) {
    for (const to of destinations) {
      const route = routeLed(from, to)
      assert.deepEqual(route.at(-1), to)
      assert.ok(route.every((point, i) => ledSegment(route[i - 1] ?? from, point)))
    }
  }
})

test('LED simulation keeps 2011 entry and 2012 retail cards distinct, switches instantly, and flags simulated modes', () => {
  assert.equal(ledInstantOutput(false, 1), 0)
  assert.equal(ledInstantOutput(true, 1), 1)
  assert.equal(ledInstantOutput(true, 0.5), 0.5)

  const entry = ledSimulatedReading('entry-2011', 1, true)
  assert.equal(entry.isHistorical, true)
  assert.deepEqual([entry.watts, entry.lumens, entry.efficacyLmPerW, entry.cctK, entry.cri], [9.7, 910, 93.4, 2727, 93])

  const prod = ledSimulatedReading('production-2012', 1, true)
  assert.equal(prod.isHistorical, true)
  assert.deepEqual([prod.watts, prod.lumens, prod.efficacyLmPerW, prod.cctK, prod.cri], [10, 940, 94, 2727, 92])

  const dimmed = ledSimulatedReading('production-2012', 0.5, true)
  assert.equal(dimmed.isHistorical, false)
  assert.ok(dimmed.watts < 10 && dimmed.lumens < 940)

  const blueCurve = ledSpectrumCurve('blue-only')
  const yagCurve = ledSpectrumCurve('blue-yag')
  const rgbCurve = ledSpectrumCurve('rgb-mix')
  assert.ok(blueCurve.find((p) => p.nm === 570)!.intensity < 0.05)
  assert.ok(yagCurve.find((p) => p.nm === 570)!.intensity > 0.6)
  assert.ok(rgbCurve.find((p) => p.nm === 630)!.intensity > 0.7)

  const cooled = ledThermalStatus(true, 1, true)
  const uncooled = ledThermalStatus(true, 1, false)
  assert.equal(cooled.level, 'controlled')
  assert.equal(uncooled.level, 'elevated')
  assert.ok(uncooled.tempC > cooled.tempC)
})
