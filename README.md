# Rounak Neogy — Portfolio

A personal portfolio website built with React + Vite, featuring smooth animations, a functional contact form, and resume download.

## Tech Stack

- **React 18** + **Vite 5** — SPA with fast HMR
- **React Router DOM v6** — client-side routing
- **Framer Motion** — page transitions and scroll-driven animations
- **EmailJS** — client-side email sending (no backend required)

## Pages

| Route | Description |
|---|---|
| `/` | Home — hero, stats, featured projects, experience, skills, achievements |
| `/projects` | Full project listing with detail pages |
| `/projects/:id` | Project detail — architecture, challenges, results |
| `/experience` | Work timeline with animated entries |
| `/education` | Education timeline |
| `/skills` | Core areas + tech stack tags |
| `/achievements` | GATE CSE spotlight, awards, rankings |
| `/contact` | Contact form (sends via EmailJS) |

## Setup

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

See `.env.example` for reference. Get these values from [emailjs.com](https://www.emailjs.com).

**Note:** The public key is intentionally client-side. Secure your EmailJS account by setting an allowed domain in the EmailJS dashboard settings.

## Resume

Place your resume PDF at `public/Rounak_Neogy_Resume.pdf`. The navbar "RESUME" button triggers a browser download of this file.

## Project Structure

```
src/
  components/       # Navbar, Footer
  pages/            # One file per route
  data/
    index.js        # All site content (projects, experience, skills, etc.)
  assets/
    profile_image.png
  index.css         # Global styles and CSS custom properties
  main.jsx          # App entry with router setup
public/
  Rounak_Neogy_Resume.pdf
```

## Customization

All content lives in [src/data/index.js](src/data/index.js) — projects, experience, skills, achievements, stats, FAQ, and contact info. Edit that file to update any section without touching the components.

## Deployment

Build output goes to `dist/`. Deploy to any static host (Vercel, Netlify, GitHub Pages). For SPA routing to work on hosts like Netlify, add a `_redirects` file in `public/`:

```
/*  /index.html  200
```
