import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateLoan, validate } from './src/loan.js'

test('fixed-rate loan and interest-free loan', () => {
  const loan = calculateLoan(100000, 12, 12)
  assert.equal(loan.monthly.toFixed(2), '8884.88')
  assert.equal(loan.interest.toFixed(2), '6618.55')
  assert.deepEqual(calculateLoan(1200, 0, 12), { monthly: 100, interest: 0, total: 1200 })
})

test('validation requires a positive principal, bounded rate and whole payment months', () => {
  assert.deepEqual(Object.keys(validate({amount:'',rate:'-1',tenure:'1.5'}, 'months')), ['amount','rate','tenure'])
  assert.deepEqual(validate({amount:'1000',rate:'0',tenure:'1.5'}, 'years'), {})
})

test('empty and negative values are rejected for each field', () => {
  const defaults = { amount: '500000', rate: '9', tenure: '5' }
  for (const key of Object.keys(defaults)) {
    for (const invalid of ['', '-1']) {
      assert.deepEqual(Object.keys(validate({ ...defaults, [key]: invalid }, 'years')), [key])
    }
  }
})
