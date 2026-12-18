# Gemversity Delivery Workstreams

This file defines the specialist workstreams for delivery. These are scopes and acceptance criteria, not a claim that autonomous external workers have been provisioned.

## 1. Product & Architecture
Owns product journeys, release sequencing, API contracts and data ownership.
Acceptance: each release has a user journey, explicit scope, measurable acceptance criteria and no duplicate CARATNEX marketplace records.

## 2. Design & Experience
Owns the Hybrid Global Institution design system, responsive layouts, accessibility, interaction states, typography, visual assets and Figma source of truth.
Acceptance: approved desktop/mobile frames, reusable tokens/components, keyboard and screen-reader checks, consistent empty/loading/error/success states.
Dependency: Figma MCP Starter plan currently rate-limited; continue implementation in the repository until tool access is available.

## 3. Frontend Engineering
Owns Next.js routes, component system, forms, responsive behaviour, loading/error states and client performance.
Acceptance: typecheck/build pass, no broken navigation, responsive checks at mobile/tablet/desktop, accessible form labels and clear feedback.

## 4. Backend & Data Engineering
Owns Supabase schema, migrations, authentication, role model, RLS, data validation, API boundaries and auditability.
Acceptance: migrations are reproducible; RLS tested for anon/learner/instructor/org admin/platform admin; privileged actions are server-side only; no service-role secret reaches browser code.

## 5. Academy & Academic Integrity
Owns curriculum, learning outcomes, lesson structures, assessment design, reviewer workflows, source traceability and credential rules.
Acceptance: every technical lesson cites authoritative sources, identifies reviewer/version/review date, has learning objectives; competency credential requires controlled assessment and identity/exam integrity.

## 6. Quality & Security
Owns CI, typecheck/build, route checks, RLS tests, auth callback validation, accessibility, performance and regression checks.
Acceptance: CI green; deployment READY; no unresolved critical/high security findings; manual smoke test recorded for all public and authenticated routes.

## Delivery coordination
- Main branch is the deployment source of truth.
- Each workstream should deliver small, reviewable commits and document blockers.
- No production content is published before academic review.
- No external spend, domain purchase, vendor subscription or legal filing without explicit approval.
- Do not describe a workstream as an autonomous running agent unless an agent runtime/actor has actually been provisioned and its status verified.
