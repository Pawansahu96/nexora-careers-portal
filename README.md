# Nexora Careers — Candidate Portal

A modern React + Vite multi-step user registration & candidate portal featuring salted SHA-256 local storage persistence, 2-step login & OTP verification, and a bento-style verified profile dashboard.

## Features

- **4-Step Application Wizard:** Personal Info, Location, Experience & Skills, and Account Security with live completion progress, per-step validation, password strength meter, and smooth directional transitions.
- **Secure Browser Storage:** Stores candidate records in `localStorage` using per-user salted `SHA-256` password hashing (Web Crypto API).
- **Post-Submission Choice Screen:** After submission, choose between starting a **New User Application** or clicking **View Saved Details** (locked behind authentication).
- **2-Step Login & Verification:** Email/password check followed by a random 6-digit OTP verification code (simulated locally in-app since there is no backend mail/SMS server).
- **Verified Profile Dashboard:** View all saved details, edit profile, print resume view, export JSON, sign out, or delete the record.

## Live Demo

Deployed automatically via GitHub Actions to GitHub Pages:
`https://pawansahu96.github.io/nexora-careers-portal/`

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

> **Note:** Because this is a client-side React app with no backend server, all records are stored privately inside the current browser's `localStorage`.
