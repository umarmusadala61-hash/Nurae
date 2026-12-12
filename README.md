# NOOR TECH – Quotation Generator

Browser-based quotation tool (Vite + vanilla JS, jsPDF, html2canvas). No backend, no paid services.
Data (history, settings, logo) is saved in the browser's localStorage on the device you use.

## Run locally
    npm install
    npm run dev        # open the URL shown
    npm test           # amount-to-words tests
    npm run build      # production build into dist/

## Upload to GitHub
1. Create an account at github.com, click **New repository**, name it `noor-tech-quotes`, create it (empty).
2. Install Git, open a terminal in this folder, then run:
       git init
       git add .
       git commit -m "NOOR TECH quotation generator"
       git branch -M main
       git remote add origin https://github.com/YOUR-USERNAME/noor-tech-quotes.git
       git push -u origin main
   (No Git? On the GitHub repo page use **Add file → Upload files** and drag in everything except `node_modules` and `dist`.)

## Deploy to Vercel
1. Sign in at vercel.com with GitHub.
2. **Add New → Project**, import `noor-tech-quotes`.
3. Vercel detects Vite automatically (Build: `npm run build`, Output: `dist`). Click **Deploy**.
4. Open the live link and add it to your phone's home screen.

## Notes
- History is per device and per browser. Clearing browser data erases it.
- Long quotations are split into A4 pages for the PDF; a table row can occasionally be cut at a page break.
- Re-downloading an old quotation uses your current company settings.

## Install as an app (PWA)
After deploying to Vercel (must be the https link):
- **Android (Chrome):** open the site, tap the menu (⋮) → **Install app** / **Add to Home screen**.
- **iPhone (Safari only):** tap **Share** → **Add to Home Screen**.
- **Computer (Chrome/Edge):** click the install icon in the address bar.
It then opens full-screen with its own icon and works offline after the first visit.
To release an update, push to GitHub; installed copies refresh on the next open while online (you may need to close and reopen the app once).
If you change cached behaviour in `public/sw.js`, bump `CACHE` (e.g. `noor-quotes-v2`).
