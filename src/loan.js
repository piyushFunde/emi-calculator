export function validate({ amount, rate, tenure }, unit) {
  const errors = {}
  const valid = value => value.trim() !== '' && Number.isFinite(Number(value))
  if (!valid(amount) || +amount <= 0 || +amount > 1e10)
    errors.amount = 'Enter an amount above ₹0 and up to ₹1,000 crore.'
  if (!valid(rate) || +rate < 0 || +rate > 100)
    errors.rate = 'Enter an annual rate from 0 to 100%.'
  const months = +tenure * (unit === 'years' ? 12 : 1)
  if (!valid(tenure) || months <= 0 || months > 600 || Math.abs(months - Math.round(months)) > 1e-9 || Math.round(months) < 1)
    errors.tenure = 'Enter a term equivalent to 1–600 whole months.'
  return errors
}

export function calculateEmi(principal, annualRate, months) {
  if (!Number.isFinite(principal) || principal <= 0 || principal > 1e10)
    throw new RangeError('Principal must be positive and at most ₹1,000 crore.')
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100)
    throw new RangeError('Annual rate must be between 0 and 100 percent.')
  if (!Number.isInteger(months) || months < 1 || months > 600)
    throw new RangeError('Tenure must be 1–600 whole months.')
  const rate = annualRate / 1200
  const monthly = rate ? principal * (rate / -Math.expm1(-months * Math.log1p(rate))) : principal / months
  const interest = rate ? Math.max(0, monthly * months - principal) : 0
  return { monthly, interest, total: principal + interest }
}

export { calculateEmi as calculateLoan }
