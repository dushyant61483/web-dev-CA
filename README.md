# Job Application Tracker

A lightweight, accessible, zero-dependency web application to track and manage your job search pipeline directly in the browser.

**Live Demo:** [https://job-application-tracker.bytexl.live/](https://job-application-tracker.bytexl.live/)

---

## Features

- **Structured Status Pipeline:** Tracks applications through logical progression states (`Applied` $\rightarrow$ `Interview` $\rightarrow$ `Offer` or `Rejected`), preventing invalid status jumps.
- **Smart Duplicate Detection:** Alerts you if you attempt to add a role at a company you've already logged, offering a one-click jump to view the existing entry.
- **Company Logos & Monograms:** Automatically fetches company favicons for popular tech and consulting firms (e.g., Microsoft, Google, Amazon, Apple, Infosys, TCS, Wipro, Accenture, Flipkart, Swiggy) with graceful fallback to crisp two-letter initials.
- **Real-Time Filtering & Search:** Filter applications instantly by company name, current status, or toggle visibility for archived applications.
- **Relative Date Tracking:** Automatically calculates and displays how long ago each application was submitted (e.g., *"Applied today"*, *"Applied 3 days ago"*).
- **Local Persistence:** Uses the browser's `localStorage` (`job-application-tracker`) so your data stays private and persists across sessions without requiring a backend or account.
- **Accessible & Responsive Design:** Built with semantic HTML (`<dialog>`, `<template>`, ARIA live regions), keyboard focus management, high-contrast color tokens, and mobile-first responsive CSS Grid layouts.

---

## Project Structure

```text
job-application-tracker/
├── index.html      # Semantic markup, modal dialog, and application row template
├── style.css       # Custom properties, responsive grid layouts, and status badges
├── script.js       # State management, localStorage sync, filtering, and DOM rendering
└── README.md       # Project documentation
```

---

## Getting Started

Because this project uses vanilla HTML, CSS, and modern ES6+ JavaScript with no build tools or external dependencies, running it locally takes seconds:

1. **Clone or download** the repository files into a local folder.
2. **Open `index.html`** directly in any modern web browser, or serve it with a local development server (such as VS Code Live Server or Python's built-in HTTP server):
   ```bash
   python -m http.server 8000
   ```
3. Navigate to `http://localhost:8000` in your browser.

---

## How It Works

- **Adding Applications:** Click **Add application** to open a native HTML `<dialog>` modal. Enter the company name, role, and date applied (defaults to today and prevents future dates).
- **Updating Progress:** Each active application card dynamically renders only the valid next-step buttons based on its current status (`Move to Interview`, `Mark as Offer`, or `Mark as Rejected`).
- **Archiving:** Click **Archive** on any application to declutter your active list while preserving the record under the **View archived applications** filter.

---

## Browser Support

Works in all modern evergreen browsers (Chrome, Edge, Firefox, Safari) supporting CSS Grid, `<dialog>`, `<template>`, and `localStorage`.
