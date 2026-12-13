# Ignite Co. Sales Calculator V1

Reuses the old new-pricing repository on dev/sales-calculator. Production main is untouched. Static, client-side, no API, no accounts, no persistence, no external fonts, no paid services.

## Run
Serve repository root with any static HTTP server, e.g. python3 -m http.server 8000. Open localhost:8000. Run node --test calculator.test.mjs (Node 20+). No install/build required.

## Architecture
- calculator.mjs: pure validated calculation engine, cents-based break-even arithmetic.
- app.mjs: DOM bindings and input/formatting state.
- index.html: semantic form and results.
- styles.css: intentionally basic visual foundation, ready for Astra redesign.
- calculator.test.mjs: deterministic unit coverage.

## Contract
Inputs estimates (positive integer), price, contribution per job (signed, direct costs deducted), closeRate percent 0–100. Output status incomplete/invalid/ready; break-even count and rate, achievable flag, per-estimate cost, expected wins/net/ROI and scenario rows. Break-even is ceiling(package investment / positive contribution). When price is zero, ROI is undefined. Currency is a denomination, not conversion; price and contribution must be entered in same currency. Never present scenarios as guaranteed revenue or after-tax profit. No customer details are stored.

## Handoff to Astra
Redesign frontend for premium black/red Ignite branding, fast live sales calls, full-screen screen-share, responsive desktop and mobile. Preserve calculation module and existing test contract. Improve visual hierarchy and scenario chart with signed values and explicit currency labels. Maintain keyboard access, blank inputs, example/reset, custom counts, zero/negative/impossible cases. No external paid APIs or dependencies. Keep production untouched until explicitly approved. Test after changes and deploy preview first.

## V2 package presentation
Original main pricing: 10 estimates $2,500 USD; 20 estimates $4,500 USD; custom. Proposed first-order trial: 5 for $1,500 USD. Package cards populate the calculator; overrides remain supported. CAD card quotes are based on a manually editable illustrative rate, not a live FX feed. Changing currency clears job amounts and custom price to prevent accidental relabeling. No new checkout links or offer changes to production. Run node --test calculator.test.mjs package.test.mjs. Astra should preserve package configuration, currency safeguards and pricing-to-ROI interaction.

## V3 guided presentation
Five stages: contractor economics, potential contribution before fee, Ignite process, package pricing, personalized ROI. Stage 4 defaults to Standard and Growth plus Custom; trial hidden until manually revealed. View pricing shortcut allows a transparent early price answer. Data is held in browser memory, Back/Next and stage tabs preserve inputs, New call resets after confirmation. Currency changes clear job economics and custom price; CAD uses manual quote rate. Full screen is optional. No payment collection, customer data storage, or production changes. Run node --test calculator.test.mjs package.test.mjs presentation.test.mjs. Astra should keep presentation sequence, trial control, input preservation and early pricing shortcut, preserve pure modules and improve visuals.

## V4 (current, supersedes V2/V3 flow)
Four stages: economics, opportunity, investment, return. No process slide or starter package in UI or package catalog. Custom quote remains editable. Opportunity slider selects 0–10 whole jobs out of 10, displays implied close rate. Final return uses a whole-job scenario scaled to selected package and rounded to nearest integer, with independent whole-job slider to override. No fractional jobs are displayed or used for the final scenario net contribution. Reset clears all inputs and scenario override. No changes to production or checkout links.

## V5 opportunity totals
Opportunity stage displays total project revenue and project profit after direct costs, before Ignite's fee and overhead/taxes not already included. Both update from whole-job slider and appear in comparison table. Project revenue input remains available in direct contribution mode; if missing, revenue is explicitly unavailable rather than inferred from contribution. Final return displays project revenue whenever known. Added ten opportunity total tests.

## V6 linked USD/CAD
All money displays include USD and CAD. All four monetary inputs have editable currency pairs; USD is canonical for calculations and amounts round to cents. CAD edits convert to USD; USD edits convert to CAD. Selected standard/growth price edits update the card. Global display preference changes order only. FX defaults to 1.44, a manual illustrative quote rate. New call restores defaults. No production changes. Run node --test currency.test.mjs alongside existing tests.
