# Loan EMI calculator

[Open the live calculator on Vercel](https://emi-calculator-rho-five.vercel.app/)

A responsive React component that opens with a ₹5,00,000 loan at 9% for five years. Monthly EMI and total interest update side by side as you type. The breakdown shows each share of total repayment. Amounts use Indian digit grouping, and switching between years and months converts the term (5 years becomes 60 months).

Enter a positive principal, an annual interest rate from 0% to 100%, and a term equivalent to 1–600 whole months. Invalid fields show inline feedback. The cards stack on screens narrower than 768px.

Drag a slider or edit its text field to recalculate. The amount slider starts with a ₹50 lakh upper limit and expands for larger valid entries. The tenure slider moves in whole months in either unit. Choose ₹5L, ₹10L or ₹25L to change just the principal. Reset sets all three inputs and repayment figures to zero and switches tenure to years.

The donut shows principal in mint and interest in amber, with the monthly EMI in the center. Its legend gives both percentages in text.

## Run locally

With Node.js 22 and npm installed, run these commands from the project directory.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm test` for the calculation and validation tests. Run `npm run build` to produce the deployable site in `dist/`.

## Reuse

Copy the `src/LoanCalculator.jsx`, `src/loan.js` and `src/style.css` files into a React project. Import the default `LoanCalculator` export and render `<LoanCalculator />`.

## Formula and assumptions
For ₹5,00,000 at 9% over 60 months, the monthly EMI is ₹10,379.18 and total interest is ₹1,22,750.66. The unit tests check this example, zero and near-zero rates, single-payment loans and invalid inputs against the same `calculateEmi` function used by the interface.


The loan has a fixed nominal annual rate. Interest accrues monthly on the remaining principal, with equal payments at the end of each month. The estimate excludes fees, taxes and prepayments.

**EMI = P × r / (1 − (1 + r)⁻ⁿ)**, where P is the principal in rupees, r is the annual percentage divided by 1200, and n is the number of monthly payments. At 0% interest, EMI = P / n. Total interest = EMI × n − P. Only displayed amounts are rounded to paise.

