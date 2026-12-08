import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateEmi, validate } from './src/loan.js'

test('calculateEmi matches the default loan to the paise without rounding payments early', () => {
  const { monthly, interest, total } = calculateEmi(500000, 9, 60)
  assert.equal(monthly.toFixed(2), '10379.18')
  assert.equal(interest.toFixed(2), '122750.66')
  assert.equal(total.toFixed(2), '622750.66')
})

test('calculateEmi divides principal evenly at zero interest', () => {
  assert.deepEqual(calculateEmi(1000, 0, 3), { monthly: 1000 / 3, interest: 0, total: 1000 })
})

test('calculateEmi charges exactly one month of interest on a one-payment loan', () => {
  const loan = calculateEmi(10000, 12, 1)
  assert.equal(loan.monthly.toFixed(2), '10100.00')
  assert.equal(loan.interest.toFixed(2), '100.00')
})

test('calculateEmi stays accurate for near-zero interest over the maximum tenure', () => {
  const loan = calculateEmi(600000, 1e-10, 600)
  assert.ok(loan.monthly > 1000 && loan.monthly < 1000.000001)
  assert.equal(loan.total.toFixed(2), '600000.00')
})

test('calculateEmi rejects out-of-range, fractional-term and non-finite inputs', () => {
  for (const principal of [0, -1, 1e10 + 1, NaN, Infinity])
    assert.throws(() => calculateEmi(principal, 9, 12), RangeError)
  for (const rate of [-1, 101, NaN, Infinity])
    assert.throws(() => calculateEmi(1000, rate, 12), RangeError)
  for (const months of [0, -1, 1.5, 601, NaN, Infinity])
    assert.throws(() => calculateEmi(1000, 9, months), RangeError)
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
