# ProofPay

Stop the money. Verify. Then let it move.

ProofPay is a payment trust layer concept for B2B, B2B2C and D2C platforms. The present repository includes an existing landing page and a new **voice term sheet prototype**. It does not implement escrow, actual funding, identity verification, proofs, webhooks, or payment release.

> **Test ledger. No real money moves in this build.**

## How the proposed full product works

1. Platform creates a deal through the ProofPay API (planned).
2. Buyer and seller open the hosted deal page.
3. Identity check: business name, tax ID and bank name match (planned).
4. Seller speaks terms. Saaras transcribes, Sarvam 105B extracts a draft term sheet, and Bulbul reads it back (**prototype implemented**).
5. Ruko Check: three pre-funding risk questions; flags pause funding (planned).
6. Buyer funds a milestone (planned; test ledger only).
7. Seller uploads proof; it is compared to the agreed terms (planned).
8. Proof match allows release; mismatch holds for review (planned).
9. Trust scores and platform webhooks update (planned).

## Implemented deal states

Draft → Confirmed (local browser session only) → Ruko Clear → Funded (test ledger) → Proof Submitted → Verified → Released.

Only **Draft** and **Confirmed** are actionable today. All later states are labels, not simulated actions. No real payment transactions occur. A local confirmation is not two-party agreement.

## Files

```text
index.html          Existing landing page (unchanged)
deal.html           Voice term sheet page
api/transcribe.js   Saaras v4 multipart speech-to-text proxy
api/term-sheet.js   Sarvam 105B strict JSON extraction
api/speak.js        Bulbul v3 base64 audio proxy
.gitignore          Excludes API secrets
README.md           Setup and scope
```

## Setup

Requires Git, Node.js 22 or later, Vercel CLI, a browser with MediaRecorder support, and a Sarvam API key.

1. Clone: `git clone https://github.com/starks111/proofpay.git`
2. Enter: `cd proofpay`
3. Create `.env.local` in the project root, with this line (insert your own actual key):

   ```text
   SARVAM_API_KEY=your_sarvam_api_key
   ```

4. Install CLI: `npm install -g vercel`
5. Log in: `vercel login`
6. Start local functions/static hosting: `vercel dev`
7. Open `http://localhost:3000/deal.html` (or the port Vercel displays).

The raw `index.html` may be viewed directly in a browser, but **deal.html must be served by Vercel dev** so `/api/*` works. Microphone capture requires HTTPS in production (or localhost during development). No framework, frontend dependencies or build command are needed.

## Voice workflow

1. Select Hindi (`hi-IN`), Telugu (`te-IN`), Tamil (`ta-IN`) or English (`en-IN`).
2. Confirm all participants consent to audio recording and Sarvam processing.
3. Record an actual spoken conversation for **at most 30 seconds** (the Saaras v4 REST per-request limit).
4. Review/correct the transcript; then choose **Generate term sheet**.
5. Check the eight returned fields: `buyer`, `seller`, `item`, `quantity`, `amount`, `currency`, `delivery_date`, `proof_required`.
6. A missing field is `null` and displays **Missing - ask seller**. No placeholder value is substituted.
7. Use **Read back** to generate a real Bulbul v3 audio file. Localized field labels are spoken, but underlying deal values are preserved instead of silently translated.
8. After all fields are present and reviewed, choose **Confirm terms** (only local state; nothing is persisted).

Transcript and deal information is sent to Sarvam AI for processing. Do not upload sensitive information without the participants' consent.

## API contracts

- `POST /api/transcribe`: forwards a real multipart `file`, `model=saaras:v4`, `mode=transcribe`, `language_code` to `https://api.sarvam.ai/speech-to-text` with `api-subscription-key`.
- `POST /api/term-sheet`: accepts `{ "transcript": "..." }`; calls `https://api.sarvam.ai/v1/chat/completions`, model `sarvam-105b`, using `Authorization: Bearer` and JSON output mode. Extracted missing values stay `null`.
- `POST /api/speak`: accepts `{ "text": "...", "target_language_code": "en-IN", "speaker": "shubh" }`; calls `https://api.sarvam.ai/text-to-speech` with `api-subscription-key`, model `bulbul:v3`, returning `{ "audios": ["<base64>"] }`.

Upstream Sarvam HTTP failures are forwarded with their **exact error response body** and status, and shown on the page. Network failures have their own errors; no fallback mock transcripts, fake terms or audio are created.

## Deploy

Import the GitHub repo into Vercel as **Other / no framework**; do not configure a build step. Set `SARVAM_API_KEY` in Vercel Project Settings → Environment Variables (not in HTML). Deploy and open `https://<deployment-host>/deal.html`.

## Limits and next steps

This prototype does not have authentication, rate limiting, durable storage, bilateral approval or ledger accounting. The later deal states cannot be advanced. Add server-side abuse protection, access control, audit trails, two-party confirmation and persistence before production use.

## Sarvam products

- Saaras v4: speech-to-text.
- Sarvam 105B: term extraction.
- Bulbul v3: voiced readback.

Originally built for the Sarvam Year-End Hackathon, Open Initiative track.
