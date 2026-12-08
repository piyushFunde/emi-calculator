# Loan EMI calculator

A responsive React component that opens with a ₹5,00,000 loan at 9% for five years. Monthly EMI and total interest update side by side as you type. The breakdown shows each share of total repayment. Amounts use Indian digit grouping, and switching between years and months converts the term (5 years becomes 60 months).

Enter a positive principal, an annual interest rate from 0% to 100%, and a term equivalent to 1–600 whole months. Invalid fields show inline feedback. The cards stack on screens narrower than 768px.

Drag a slider or edit its text field to recalculate. The amount slider starts with a ₹50 lakh upper limit and expands for larger valid entries. The tenure slider moves in whole months in either unit. Choose ₹5L, ₹10L or ₹25L to change just the principal. Reset sets all three inputs and repayment figures to zero and switches tenure to years.

The donut shows principal in mint and interest in amber, with the monthly EMI in the center. Its legend gives both percentages in text.

## Run locally

With Node.js 22 and npm installed, run `npm install`, then `npm run dev`. Open the local address printed by Vite. Run `npm test` to check the calculations and validation, or `npm run build` for a production bundle.

## Reuse

Copy the `src/LoanCalculator.jsx`, `src/loan.js` and `src/style.css` files into a React project. Import the default `LoanCalculator` export and render `<LoanCalculator />`.

## Calculation

For principal P, monthly rate r (annual percentage divided by 1200), and n monthly payments, EMI equals P × r / (1 − (1 + r)⁻ⁿ). At zero interest, EMI equals P / n. Total interest equals the sum of the payments less the principal. Displayed amounts are rounded to paise after calculation. The estimate excludes fees and taxes.
