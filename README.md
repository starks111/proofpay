# ProofPay

Stop the money. Verify. Then let it move.

ProofPay is a payment trust layer that B2B, B2B2C and D2C platforms plug into through one API. Buyer and seller agree terms by voice in their own language, money is held in a milestone, and it releases only when delivery proof matches the agreed terms.

## Problem

On business platforms, buyers fear paying in advance and sellers fear delivering without payment, so deals between strangers stop. Platforms introduce both sides but do not solve this payment fear, so every platform loses transactions it already earned.

## How it works

1. Platform creates a deal through the ProofPay API.
2. Buyer and seller open the hosted deal page.
3. Identity check: business name, tax ID and bank name must match.
4. Seller speaks terms. Saaras transcribes, Sarvam 105B builds the term sheet, Bulbul reads it to the buyer.
5. Ruko Check: three pre-funding risk questions. Red flags pause funding for a trusted approver.
6. Buyer funds the milestone. Money is held, not sent.
7. Seller delivers and uploads proof. Proof fields are checked against the term sheet.
8. Match releases the money. Mismatch holds it and shows the exact failed field. Disputes go to manual review.
9. Trust scores update and the platform receives webhooks at every step.

## Deal states

Draft, Confirmed, Funded, Proof Submitted, Verified, Released, Disputed, Refunded.

No state can be skipped. Money cannot move before Verified.

## Sarvam products

- Saaras: voice terms and Ruko Check answers to text.
- Sarvam 105B: term sheet extraction and proof field extraction.
- Bulbul: spoken confirmation in the other side's language.

## Status

Built for the Sarvam Year-End Hackathon, Open Initiative track. Test ledger only: no real money moves in this build. Real money later through a licensed partner.

## Run the landing page

Open `index.html` in a browser.
