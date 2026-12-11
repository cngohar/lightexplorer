import { CHRONOLOGY, CLAIMS, type Claim } from '@/data/regulator-era'
import { getSources } from '@/data/sources'
import { VARIANTS, toCelsius, type Reading } from './regulator-model'
import type { Study } from './regulator-study'
import css from './RegulatorHud.module.css'

export function Note({ claim }: { claim: Claim }) {
  return <p className={css.note}><span>{claim.tag} · </span>{claim.text}</p>
}
export function Sources({ refs }: { refs: readonly string[] }) {
  return <div className={css.sources}>{getSources([...refs]).map(source =>
    <a key={source.id} href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>)}</div>
}
export function LogTable({ rows }: { rows: Reading[] }) {
  return <div className={css.log}>
    <h3>Hand-logged resistance table</h3>
    <p>Documented (primary) · January notebook practice<br />Simulated · Observations from this stand</p>
    {rows.length ? <table><caption className="sr-only">Simulated measurements in order of observation</caption>
      <thead><tr><th scope="col">Run / s</th><th scope="col">Cells</th><th scope="col">Ω</th><th scope="col">Spot / mm</th></tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}><th scope="row"><span>{VARIANTS[r.variant].split(' · ')[0]}</span>{r.seconds.toFixed(2)} <span>· {r.event}</span></th>
        <td>{r.cells}<span>{r.chemistry === 'condit' ? 'C&H' : 'Bunsen'}</span></td><td>{r.ohms.toFixed(2)}</td><td>{r.mm.toFixed(1)}</td></tr>)}</tbody></table> :
      <p>The first settled step, contact closure or fused specimen will leave a reading here.</p>}
  </div>
}
export function Comparison({ study }: { study: Study }) {
  if (!study.wire) return null
  return <section className={css.log} aria-label="Matched regulator observations"><h3>Matched observations</h3>
    <p>Simulated · Eight Condit &amp; Hanson cells, platinum, {study.wire.gap}% gap</p>
    <table><thead><tr><th scope="col">Actuator</th><th scope="col">First shunt</th><th scope="col">Peak spiral</th></tr></thead>
      <tbody>{(['wire', 'air'] as const).map(id => <tr key={id}><th scope="row">{id === 'wire' ? 'Wire k' : 'Diaphragm'}</th>
        <td>{study[id] ? study[id].firstTrip.toFixed(2) + ' s' : 'Pending'}</td>
        <td>{study[id] ? toCelsius(study[id].peakKelvin).toFixed(0) + ' °C' : '—'}</td></tr>)}</tbody>
    </table>{study.air && <p>Simulated · First-contact times differed by {Math.abs(study.air.firstTrip - study.wire.firstTrip).toFixed(2)} s under this load.</p>}
  </section>
}
export function PatentHistory({ expanded = false }: { expanded?: boolean }) {
  return <div className={css.ledger}>
    <details open={expanded}><summary>Patent chronology</summary><ol>
      {CHRONOLOGY.map(([date, text, ...refs]) => <li key={date}><h3>{date}</h3><p>Documented (primary) · {text}</p><Sources refs={refs} /></li>)}
    </ol></details>
    <details><summary>Apparatus and evidence</summary>{Object.entries(CLAIMS).map(([key, claim]) =>
      <section key={key}><Note claim={claim} /><Sources refs={claim.refs} /></section>)}</details>
  </div>
}
export function PatentLedger({ study }: { study: Study }) {
  return <div className={css.ledger}>
    <Comparison study={study} /><PatentHistory expanded />
    <details><summary>Resistance notebook · {study.rows.length} entries</summary><LogTable rows={study.rows} /></details>
  </div>
}
