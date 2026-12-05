# Khandwa News Portal

A full-stack digital news platform focused on publishing and managing local news, events, updates, and civic information related to **Khandwa and nearby regions** (Omkareshwar, Pandhana, Harsud, Punasa, Khalwa, and the Nimar region).

Built under the **MERN Full Stack Internship Program (3 Months)** — **Dr. C. V. Raman University, Khandwa (M.P.)**.

---

## Project Overview

Khandwa News Portal delivers a fast, SEO-friendly newspaper experience for readers alongside a role-based Content Management System (CMS) for journalists, editors, and administrators.

### Key Features & Modules

- **News Homepage with Latest Updates**: Breaking news ticker, featured story carousel, regional highlights, latest updates feed, category blocks, and video news section.
- **News Categories**: Dynamic categories including `Local News`, `Politics`, `Education`, `Sports`, `Business`, `Entertainment`, and `Technology`, plus regional beats (`Khandwa`, `Nearby Regions / Nimar`, `Madhya Pradesh`, `India`).
- **Article Creation & Publishing Workflow**: Rich text editor, SEO slugs, tags, featured/breaking/editor-pick flags, draft saving, and editorial approval workflow (`draft` → `pending` → `published` / `rejected` → `archived`).
- **Journalist, Editor, Admin & Reader Login**: JWT-based authentication (`bcryptjs` + `jsonwebtoken` + HTTP-only cookies) with role-based access control (`admin`, `editor`, `author` / Journalist, `reader`).
- **Featured News & Breaking News Section**: Live marquee ticker and hero spotlight slider.
- **Image & Video Uploads**: Multipart file uploads for article hero images (`public/uploads/articles/`) and local video clips (`public/uploads/videos/`), plus YouTube embed support.
- **Search News by Title & Category**: Combined keyword/title search and category filtering (`/search` & `/api/article/search`).
- **News Comments & Reader Engagement**: View counter, article likes, comment submission & comment likes, social sharing (WhatsApp, Facebook, X/Twitter, LinkedIn, Copy Link), and newsletter subscriptions.
- **Admin Panel for Content Approval & Management**: Dedicated Editorial Approval Queue (`/dashboard/approval`), Comments Moderation (`/dashboard/comments`), Articles, Videos, Categories, Users/Roles, and Subscribers management.
- **Published News Archive**: Chronological archive browser (`/archive` & `/api/article/archive`) filterable by year, month, category, status (`published` / `archived`), and title keyword.
- **SEO-Friendly Architecture**: Dynamic `generateMetadata`, JSON-LD `NewsArticle` structured data, `sitemap.xml`, and `robots.txt`.

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Frontend UI** | Next.js (App Router), React 19, TypeScript, Tailwind CSS |
| **Backend & REST APIs** | Node.js, Next.js Route Handlers, RESTful Controllers & Services |
| **Database** | MongoDB with Mongoose ODM |
| **Authentication** | JWT (`jsonwebtoken`), `bcryptjs`, HTTP-only cookies |
| **State & Data Fetching** | TanStack React Query, Axios |
| **Deployment** | Vercel / Render + MongoDB Atlas |

---

## Project Development Phases

1. **Phase 1 – Requirement Analysis**: Identified reader, journalist, editor, and admin personas and defined portal modules.
2. **Phase 2 – UI/UX Design**: Responsive newspaper grid layout, breaking ticker, article reader, search, archive, and CMS dashboard.
3. **Phase 3 – Frontend Development**: Built React components, forms, role-protected dashboards, routing, and React Query hooks.
4. **Phase 4 – Backend Development**: Implemented REST APIs, JWT authentication, role-based authorization, and media upload handlers.
5. **Phase 5 – Database Integration**: Designed Mongoose schemas (`User`, `Category`, `Artical`, `Video`, `Comment`, `Subscriber`) with indexes.
6. **Phase 6 – Testing & Validation**: Verified form validations, TypeScript types, API error handling, and production build.
7. **Phase 7 – Deployment & Documentation**: Configured environment templates, seed script, and full project/API/DB documentation.

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (or npm)
- MongoDB (local or MongoDB Atlas)

### Installation & Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your MONGODB_URI and JWT_SECRET

# 3. Seed sample Khandwa news data, categories, and role accounts
node scripts/seed.mjs

# 4. Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Seeded Test Accounts (Password: `Khandwa@123`)

| Role | Email | Access |
|---|---|---|
| **Admin** | `admin@khandwanews.in` | Full CMS, Content Approval, Users, Categories, Comments |
| **Editor** | `editor@khandwanews.in` | Content Approval, Publishing, Comments Moderation |
| **Journalist** | `journalist@khandwanews.in` | Create Articles, Submit for Approval, Upload Videos |
| **Reader** | `reader@khandwanews.in` | Comment & Engage on News Stories |

---

## Documentation

- [API.md](./API.md) — Complete REST API reference
- [DB-info.md](./DB-info.md) — MongoDB collections and schema documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture and data flow
- [FEATURES.md](./FEATURES.md) — Detailed feature & module guide
- [SETUP.md](./SETUP.md) — Environment and deployment instructions
