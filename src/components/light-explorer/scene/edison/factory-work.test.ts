import assert from 'node:assert/strict'
import { test } from 'node:test'
import { finishAction, NEW_SHIFT, nextAction, ORDERS } from './factory-work'

test('every part can be carried and a repeated action cannot bypass the next job', () => {
  let shift = NEW_SHIFT
  const carried = new Set<string>()

  while (shift.index < ORDERS.length) {
    const action = nextAction(shift)
    if (!action) throw new Error(`No action at job ${shift.index + 1}`)
    const after = finishAction(shift, action)
    assert.notEqual(after, shift)
    assert.equal(finishAction(after, action), after)

    if (action.verb === 'take' && action.part) {
      assert.equal(after.held, action.part)
      assert.equal(after.inventory[action.part], undefined)
      carried.add(action.part)
    }
    shift = after
  }

  assert.deepEqual(carried, new Set(ORDERS.flatMap((order) => order.kind === 'move' ? [order.part] : [])))
  assert.equal(shift.inventory.lamp, 'testHolder')
  assert.equal(shift.inventory.cord, 'testCord')
  assert.equal(nextAction(shift), undefined)
})

test('the documented lamp is evacuated, sealed, fitted with bound contacts, then tested', () => {
  const labels = ORDERS.map((order) => order.kind === 'work' ? order.label : order.placement)
  const sequence = [
    'Mount the carbon filament between the clamps',
    'Join the globe and stem',
    'Draw the vacuum',
    'Seal the glass tip',
    'Solder the leads to the contact strips',
    'Bind the contact strips with thread',
    'Fit the lamp into its separate wooden holder',
    'Throw the test switch',
  ]
  let preceding = -1
  for (const label of sequence) {
    const index = labels.indexOf(label)
    assert.ok(index > preceding, label)
    preceding = index
  }
})
