# GEMVERSITY

**The Digital Ecosystem for the Global Gems & Jewellery Industry**

> Learn the Industry. Earn Your Credentials. Trade with Confidence.

Gemversity is a connected digital platform for knowledge, professional development, industry discovery and trusted business connections across the global gems and jewellery sector.

## Current application
- `/` — public homepage
- `/academy` — initial Academy learning-pathway page
- `/knowledge` — free Knowledge Library landing page

These pages currently contain static preview content. The repository now includes the first Supabase backend scaffold and passwordless sign-in UI. A live Supabase project, database deployment, email configuration, course video, search indexing, assessments, payment processing and credential issuance are not yet connected.

## Product principles
- Keep the core knowledge library free and globally accessible.
- Publish technical content with traceable sources, qualified review and version history.
- Distinguish course completion from assessed competency.
- Ground AI assistance in approved content and surface uncertainty.
- Build complete user journeys in phases; never describe a prototype as production functionality.
- Integrate specialist marketplace capabilities through documented APIs rather than duplicating systems.

## Local development
```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment
Copy `.env.example` to `.env.local` when configuring services. Never commit secrets. Supabase is planned but has not yet been provisioned or connected.

## Product and engineering documents
- `docs/PRODUCT-FOUNDATION.md`
- `docs/CONTENT-GOVERNANCE.md`
- `docs/TECHNICAL-ARCHITECTURE.md`