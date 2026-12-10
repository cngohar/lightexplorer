import { BANK_IDS, type BankId } from '@/data/davy-arc-era'
import { SOURCE_MAP } from '@/data/sources'
import styles from '../davy/DavyCampus.module.css'
import { canDraw, canMeasure, MEASURE_LABEL, RECIPES, type BatteryCharge, type BatteryDesign, type ChargeAction } from './battery-charge'

export function ChargePanel({ run, design, prepare, lift }: {
  run: BatteryCharge; design: BatteryDesign; prepare: (action: ChargeAction) => void; lift?: (bank: BankId) => void
}) {
  const wood = design === 'wood'
  return <>
    <fieldset><legend>{wood ? 'Cement the plate pairs' : 'Removable plate sets'} · {run.installed.length} of 4</legend>
      <div className={styles.boxControls}>{BANK_IDS.map(bank => {
        const fitted = run.installed.includes(bank)
        const verb = wood ? (fitted ? 'Fixed' : 'Cement') : (fitted ? 'Lift' : 'Lower')
        return <button key={bank} disabled={wood && fitted} aria-pressed={fitted} aria-label={verb + ' plates ' + bank}
          onClick={() => fitted && lift ? lift(bank) : prepare({ type: 'plates', bank })}>{verb} {bank}</button>
      })}</div>
    </fieldset>
    <p className={styles.note}>{wood ? 'Select the loose plates to cement fifty pairs into a trough. In this model, trough IV takes silver and zinc.'
      : 'Select a loose carrier to lower the plates, or the fitted front handle to lift them. One action handles fifty instruments. The liquid stays in the cells.'}</p>
    <fieldset><legend>Prepare the charging fluid</legend><div className={styles.choices}>
      {RECIPES[design].map(m => <button key={m} disabled={!canMeasure(run, design, m)} aria-pressed={run.measures.includes(m)}
        onClick={() => prepare({ type: 'measure', measure: m })}>{MEASURE_LABEL[m]}</button>)}
    </div></fieldset>
    <p className={styles.note}>{wood ? 'Davy recorded water with about one hundredth of its weight of nitric acid.'
      : 'Davy recorded 60 parts water, one part nitric acid and one part sulphuric acid.'}{' '}
      <a href={SOURCE_MAP[wood ? 'davy-battery-1802' : 'davy-elements-85'].url} target="_blank" rel="noreferrer">Read the account</a></p>
    <div className={styles.actions}><button disabled={!canDraw(run, design)} onClick={() => prepare({ type: 'draw' })}>Fill pouring jug</button>
      <span role="status">Jug {Math.round(100 * run.jug)}% full</span></div>
    <p className={styles.note}>The exhibit uses one jugful to represent the charge for {wood ? 'one trough' : 'fifty instruments'}.</p>
  </>
}
