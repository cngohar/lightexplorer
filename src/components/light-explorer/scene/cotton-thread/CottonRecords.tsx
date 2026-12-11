import { AFTER_OCTOBER, COTTON_CHRONOLOGY, COTTON_CLAIMS } from '@/data/cotton-thread-era'
import { Note, Sources } from '../regulator/RegulatorRecords'
import css from '../regulator/RegulatorHud.module.css'
import { notebookRows, notebookTime, type Row } from './cotton-model'
import { TRIALS, type Study } from './cotton-study'

export function CottonHistory({ expanded = false }: { expanded?: boolean }) {
  return <div className={css.ledger}>
    <details open={expanded}><summary>Menlo Park chronology · 7–22 October</summary><ol>
      {COTTON_CHRONOLOGY.map(({ date, evidence }) => <li key={date}><h3>{date}</h3><Note claim={evidence} /><Sources refs={evidence.refs} /></li>)}
    </ol></details>
    <details><summary>Apparatus, evidence and sources</summary>{Object.entries(COTTON_CLAIMS).map(([key, evidence]) =>
      <section key={key}><Note claim={evidence} /><Sources refs={evidence.refs} /></section>)}</details>
    <details><summary>After the workshop · 27 October onward</summary>{AFTER_OCTOBER.map(({ date, evidence }) =>
      <section key={date}><h3>{date}</h3><Note claim={evidence} /><Sources refs={evidence.refs} /></section>)}</details>
  </div>
}
export function CottonLog({ study, filed = false }: { study: Study; filed?: boolean }) {
  const rows: Row[] = filed ? study.filedRows : notebookRows(study.run, study.post)
  return <section className={css.log} aria-label="Resistance notebook"><h3>Resistance notebook</h3>
    <p>Simulated · Bench readings at the recorded times and at intermediate sampling points.</p>
    {study.benchmarkLogged && <p>Documented (primary) · 21 Oct comparison reproduced · 9 cells · 43°</p>}
    {rows.length ? <table><caption className="sr-only">Cotton-thread observations on the bench clock</caption>
      <thead><tr><th scope="col">Observation</th><th scope="col">Clock</th><th scope="col">Ω</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.event + row.hours}><th scope="row">{row.event}</th>
        <td>{notebookTime(row.hours)}</td><td>{row.ohms?.toFixed(1) ?? '—'}</td></tr>)}</tbody></table> :
      <p>Closing the 18-cell circuit enters the first reading.</p>}
  </section>
}
export function CottonLedger({ study }: { study: Study }) {
  return <><ol className={css.trials}>{TRIALS.map((title, i) => <li key={title} aria-current={study.completed === i ? 'step' : undefined}>
    {title}<small>{i < study.completed ? 'Recorded' : i === study.completed ? 'In progress' : 'Pending'}</small></li>)}</ol>
    {study.completed === 4 && <section><h3>Filed 22 October run</h3><Note claim={COTTON_CLAIMS.run} /><Note claim={COTTON_CLAIMS.fracture} /></section>}
    <CottonLog study={study} filed={study.completed === 4} /><CottonHistory expanded /></>
}
