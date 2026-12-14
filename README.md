# PocketWise — Expense Tracker

A responsive personal expense tracker built with **React + Vite**. It uses browser LocalStorage, so no backend or database is required.

## Live Demo

**[Open PocketWise Expense Tracker](https://pocketwise-exp-tracker.netlify.app/)**

## Features

- Dashboard with all-time balance and selected-month income/expenses
- Add, edit and delete income/expense transactions
- Transaction search, category/type/month filters
- CSV export of filtered transactions
- Reports with category analysis and a six-month expense trend
- About page describing the application
- Responsive sidebar navigation and mobile layout
- LocalStorage persistence

## Run Locally

Make sure Node.js (LTS) is installed.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```text
pocketwise-react/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    └── styles.css
```

## Data and Privacy

Transactions are stored in the current browser using `localStorage`. There is no server or database. Clearing browser site data may erase saved transactions. Export a CSV backup when needed.

## Reset Demo Data

Use the browser developer console:

```js
localStorage.removeItem('pocketwise_react_transactions_v1')
```

Then refresh the page.
