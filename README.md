# Budget Trackr

A personal budget and transaction tracking web app. Track earnings and spending, view summaries, filter by date range, generate reports, and back up/restore your data locally or to the cloud.

## Tech Stack

- React 19 + TypeScript + Vite
- MUI (Material UI) for the UI
- Formik + Yup for forms/validation
- TanStack React Query for state/data management
- dayjs for dates
- i18next for localization (English, Filipino)
- Express + MongoDB for the optional cloud save backend

## Features

- Add, edit, delete, enable/disable, and reorder transactions (earnings/spendings)
- Summary cards: total earnings, total expenses, balance
- Date range filtering
- Reports page
- Settings: theme, currency, language, font size, compact mode
- Data management: export/import JSON backups
- Cloud save: upload/load data via a secure access key (no accounts)

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Cloud Save (optional)

1. Copy `.env.example` to `.env` and set `MONGODB_URI`.
2. Run the backend: `npm run server`
3. Run the frontend: `npm run dev` (or both: `npm run devall`)

The cloud save API runs on `http://localhost:3001` by default.

## Scripts

- `npm run dev` - start Vite dev server
- `npm run build` - type-check and build
- `npm run lint` - lint
- `npm run preview` - preview production build
- `npm run server` - start cloud save backend
- `npm run devall` - run frontend + backend together
EOF
echo done