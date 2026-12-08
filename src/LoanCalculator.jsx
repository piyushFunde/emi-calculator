import React, { useId, useLayoutEffect, useRef, useState } from 'react'
import { calculateLoan, validate } from './loan.js'
import './style.css'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0
})
const defaults = { amount: '500000', rate: '9', tenure: '5' }

export default function LoanCalculator() {
  const id = useId()
  const [values, setValues] = useState(defaults)
  const [amountLimit, setAmountLimit] = useState(5000000)
  const caret = useRef(null)
  const [unit, setUnit] = useState('years')
  const cleared = Object.values(values).every(value => value === '0')
  const errors = cleared ? {} : validate(values, unit)
  const months = Math.round(Number(values.tenure) * (unit === 'years' ? 12 : 1))
  let result = null
  if (cleared) result = { monthly: 0, interest: 0, total: 0 }
  else if (!Object.keys(errors).length) result = calculateLoan(+values.amount, +values.rate, months)
  const money = value => result ? currency.format(value) : '—'
  const principalShare = result?.total ? 100 * Number(values.amount) / result.total : 0
  const interestShare = result?.total ? 100 - principalShare : 0
  const displayAmount = values.amount.replace(/^(-?)(\d+)(?=\.|$)/, (_, sign, integer) =>
    sign + integer.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',') +
    (integer.length > 3 ? ',' : '') + integer.slice(-3))

  useLayoutEffect(() => {
    if (!caret.current) return
    const { input, offset } = caret.current
    let position = 0
    let count = 0
    while (position < input.value.length && count < offset) {
      if (input.value[position++] !== ',') count++
    }
    input.setSelectionRange(position, position)
    caret.current = null
  }, [values])

  function updateField(key, input) {
    let value = input.value
    if (key === 'amount') {
      caret.current = { input, offset: value.slice(0, input.selectionStart).replaceAll(',', '').length }
      value = value.replaceAll(',', '')
      if (+value > amountLimit && +value <= 1e10) setAmountLimit(+value)
    }
    setValues({ ...values, [key]: value })
  }

  function reset() {
    setValues({ amount: '0', rate: '0', tenure: '0' })
    setUnit('years')
    setAmountLimit(5000000)
  }

  function slider(key, label) {
    const value = key === 'tenure' ? months : Number(values[key])
    const max = { amount: amountLimit, rate: 100, tenure: 600 }[key]
    const min = cleared || key === 'rate' || value === 0 ? 0 : key === 'amount' && value > 0 ? Math.min(1, value) : 1
    function slide(event) {
      const next = event.target.valueAsNumber
      let entry = next
      if (key === 'tenure' && unit === 'years') entry = next / 12
      if (key === 'rate') entry = Math.round(next * 100) / 100
      if (key === 'amount') entry = Math.max(min, Math.round(next))
      setValues({ ...values, [key]: String(entry) })
    }
    return <input className="emi-slider" type="range" aria-label={label + ' slider'}
      aria-valuetext={errors[key] ? 'Select a value' : key === 'tenure' ? months + ' months' : key === 'amount' ? currency.format(value) : value + '%'}
      min={min} max={max} step={key === 'tenure' ? 1 : 'any'} value={errors[key] ? min : value} onChange={slide} />
  }

  function changeUnit(next) {
    if (next === unit) return
    if (!errors.tenure) setValues({ ...values, tenure: String(next === 'months' ? months : months / 12) })
    setUnit(next)
  }

  function field(key, label, suffix) {
    const inputId = id + key
    return <div className="emi-field">
      <label htmlFor={inputId}>{label}</label>
      <div className="emi-input">
        {key === 'amount' && <span aria-hidden="true">₹</span>}
        <input id={inputId} type="text" inputMode="decimal" value={key === 'amount' ? displayAmount : values[key]}
          aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? inputId + '-error' : undefined}
          onChange={event => updateField(key, event.target)} />
        {suffix && <span aria-hidden="true">{suffix}</span>}
      </div>
      {errors[key] && <small id={inputId + '-error'}>{errors[key]}</small>}
      {slider(key, label)}
      {key === 'amount' && <div className="emi-presets" role="group" aria-label="Loan amount presets">
        {[5, 10, 25].map(lakh => <button key={lakh} aria-pressed={+values.amount === lakh * 100000}
          onClick={() => setValues({ ...values, amount: String(lakh * 100000) })}>₹{lakh}L</button>)}
      </div>}
    </div>
  }

  return <main className="emi">
    <header><span className="emi-brand" aria-hidden="true">₹</span>
      <div><h1>Loan EMI calculator</h1><p>Fixed rate · Monthly payments</p></div>
      <button className="emi-reset" onClick={reset}>Reset</button>
    </header>
    <div className="emi-grid">
      <section className="emi-details"><h2>Loan details</h2>
        {field('amount', 'Loan amount')}
        {field('rate', 'Annual interest rate', '%')}
        <div className="emi-term">
          <div className="emi-toggle" role="group" aria-label="Tenure unit">
            {['years', 'months'].map(option => <button key={option} aria-pressed={option === unit}
              onClick={() => changeUnit(option)}>{option}</button>)}
          </div>
          {field('tenure', 'Loan tenure', unit)}
          <p className="emi-hint">Switching units converts the same loan term.</p>
        </div>
      </section>
      <section className="emi-summary" aria-live="polite" aria-atomic="true">
        <h2>Repayment estimate</h2>
        <div className="emi-chart">
          <div className="emi-donut" style={{background: result?.total
            ? `conic-gradient(#82e4bc 0 ${principalShare}%, #edb265 ${principalShare}% 100%)` : '#323735'}}>
            <div className="emi-center"><span>Monthly EMI</span><strong>{money(result?.monthly)}</strong></div>
          </div>
          <div className="emi-chart-key"><span>Total interest</span><strong>{money(result?.interest)}</strong>
            <dl className="emi-legend">
              <div><dt><b/>Principal</dt><dd>{result ? principalShare.toFixed(1) + '%' : '—'}</dd></div>
              <div><dt><b/>Interest</dt><dd>{result ? interestShare.toFixed(1) + '%' : '—'}</dd></div>
            </dl>
          </div>
        </div>
        <div className="emi-breakdown"><h3>Repayment breakdown</h3><dl>
          <div><dt>Principal</dt><dd>{money(+values.amount)}</dd></div>
          <div><dt>Interest</dt><dd>{money(result?.interest)}</dd></div>
          <div className="emi-total"><dt>Total repayment</dt><dd>{money(result?.total)}</dd></div>
        </dl></div>
      </section>
    </div>
    <footer>Assumes a fixed annual rate and equal monthly payments. Fees and taxes are excluded.</footer>
  </main>
}
