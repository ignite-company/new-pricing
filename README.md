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
