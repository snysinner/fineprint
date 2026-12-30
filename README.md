# FinePrint — Terms & Contract Red-Flag Scanner

> Read what you’re really signing — in seconds, with 100% privacy.

FinePrint is a fast, client-side contract & Terms of Service analyzer built for everyday people: students reading internship offers, renters reviewing leases, freelancers checking client contracts, and users evaluating AI/SaaS Terms of Service.

## Key Features
- **100% Private Local Analysis Engine:** Works out of the box with zero uploads, zero API keys, and zero server dependency. Detects 27+ red-flag patterns across Financial & Costs, IP & Data, Termination & Lock-In, Liability & Disputes, and Scope & Rights.
- **Real Client-Side PDF & TXT Parsing:** Powered by `pdfjs-dist` directly inside the browser.
- **Interactive Annotated Document Viewer:** Click any red-flag card to jump straight to the exact highlighted clause inside the original contract.
- **Missing Protections Detector:** Flags important clauses that are *absent* (e.g., personal side-project carve-out, kill fee, deposit return timeline, AI training opt-out).
- **Negotiation Toolkit & Email Generator:** Generates copy-ready pushback emails in **Polite**, **Student**, or **Firm** tones plus tailored questions to ask before signing.
- **Ask This Contract Q&A:** Plain-English follow-up questions grounded in the document text (offline clause search, or optional BYOK **Gemini / OpenAI** mode in Settings).
- **Export & Print:** Download a clean Markdown summary or print/save a formatted PDF report.
- **Local Scan History:** Previous scans are stored locally in `localStorage`.

## Tech Stack
- React 19 + Vite 6
- Tailwind CSS v3
- `lucide-react` icons
- `pdfjs-dist` (local PDF text extraction)
- Optional BYOK integration: Google Gemini (`gemini-2.0-flash`) & OpenAI (`gpt-4o-mini`)

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production / Deployment
```bash
npm run build
npm run preview
```
Deploy the `dist/` folder directly to Vercel, Netlify, or GitHub Pages.

> **Disclaimer:** FinePrint provides educational risk insights and is not formal legal advice.
