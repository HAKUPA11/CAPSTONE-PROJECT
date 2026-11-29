# MediKiosk Frontend (React + Vite)

## Run
    npm install
    npm run dev        # http://localhost:5173

## Demo accounts
- Patient: 9876543210 / patient123
- Doctor: doctor@aiia.gov.in / doctor123
- Admin: admin@aiia.gov.in / admin123 (sign in at /admin/login; only admins can create doctors)
- Reset-password OTP: 123456

Open the patient in one tab and the doctor in another: submitted summaries appear in the doctor's queue live.

## Mock vs backend
Everything runs on browser storage while `VITE_USE_MOCK` is not `false`. Copy `.env.example` to `.env`,
set `VITE_USE_MOCK=false` and `VITE_API_URL`, and each service calls its endpoint
(see the comment at the top of each file in `src/services`).
Demo-only parts: OCR (aiService.extractDocument), summary writing (aiService.generateSummary), red-flag rules.

## Voice
Uses the browser Web Speech API (Chrome/Edge best). Swap `src/services/speechService.js` for Bhashini later.

## Add a language
Add it in `utils/constants.js` LANGUAGES and a column in `utils/languageUtils.js` and `services/aiService.js` (question labels).
