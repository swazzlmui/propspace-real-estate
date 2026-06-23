# PropSpace  - Worldwide Rentals & Portfolios

An elegant, highly-polished, and modular full-stack property listing platform. Search premium apartments, studio lofts, and cozy family homes globally with dynamically calculated native currencies, advanced property filtering, and dual-mode listing media uploads.

---

##  Features

-  **Worldwide Reach**: Find properties from any city and country around the globe.
-  **Dynamic Country Currencies**: Automatic formatting based on location.
  - **Cameroon**: Format in **FCFA** (Central African CFA franc - XAF)
  - **Nigeria**: Format in **₦** (Nigerian Naira - NGN)
  - **United Kingdom**: Format in **£** (Great Britain Pound - GBP)
  - **Japan**: Format in **¥** (Japanese Yen - JPY)
  - **Europe**: Format in **€** (Euros - EUR)
  - **Americas**: Format in **$** (US Dollars - USD)
- **Advanced Listing Media Uploads**: Custom dual-mode image uploader:
  - **Upload Files**: Direct drag/drop or select local images (encoded as secure base64 strings).
  - **Image Link URLs**: Paste a link/URL to instantly showcase remote web property layouts.
- **Full User Portfolios**: Sign up, log in, manage listings, refine choices, and modify or delete properties at any time.
-  **Minimal & Modern UI**: Zero-junk layout centering a clean, high-contrast typography, crisp borders, and beautiful real-estate photography.

---

##  Local Quickstart Guide (VS Code)

To run this application locally on your machine from the exported ZIP:

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **NPM** (v9 or higher recommended)
- **VS Code** (Optional, but recommended)

### 2. Installations & Dependencies
Extract the ZIP file, open the directory inside VS Code, open a terminal window, and install the package list:

```bash
npm install
``

### 3. Setup Environment Variables
Create a file named `.env` in the root of the project (if you want to customize port variables, though it runs on Node/Express defaults smoothly). A `.env.example` file is provided for reference:

```bash
# Example local environmental reference
NODE_ENV=development
```

### 4. Boot the Development Server
Execute the dev server process cleanly:

```bash
npm run dev
```

The terminal will launch the bundler and notify you that the development server is active. Securely preview your app at [http://localhost:3000] (http://localhost:3000).

### 5. Production Builds
To compile and dry-run code for a deployment stage:

```bash
# Compile client assets and bundle backend server modules
npm run build

# Start Standalone Production server
npm run start
```

---

##  Project Architecture

- `/src` - React frontend application modules (Client SPA)
  - `/src/components` - Elegant standalone reusable components (Forms, Navbar, Custom fields, Sliders, Cards, Details Modal)
  - `/src/utils/currency.ts` - Location-to-currency mapper and dynamic formatting rules
  - `/src/types.ts` - Shared strict TypeScript types
- `/server` - Node.js Express server backend
  - `/server.ts` - App server and development Vite routing middleware declarations
  - `/server/db.ts` - Mock core filesystem database schemas and preseeded premium catalogs
- `/data/db.json` - Safe, persistent database store output
