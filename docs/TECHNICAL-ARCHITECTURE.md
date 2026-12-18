# Technical Architecture — Initial Direction

This document records the initial implementation direction. It is a working architecture, not a claim that external services have been provisioned.

## Application
- Next.js App Router with TypeScript.
- Responsive server-rendered public pages.
- Shared design tokens and reusable components as the interface grows.
- Production and preview environments separated.

## Data and identity
- Supabase/PostgreSQL is the planned data platform.
- Authentication will be introduced with role-based access and least-privilege policies.
- Row-level security is required for user, business and organisation-owned data.
- The service-role key must remain server-side and must never be exposed to browser code.

## Content and learning
- Knowledge items require source records, review status, version and review dates.
- Courses contain modules, lessons, learning outcomes and assessment definitions.
- Learner progress is private to the learner and authorised instructors/administrators.
- Credential records distinguish completion from competency.

## AI
- Retrieval only from approved and versioned knowledge sources for technical answers.
- Citations returned with answers.
- Insufficient evidence and conflicting sources must be surfaced, not silently guessed.
- AI-generated content requires human approval before publication.

## Integrations
- External marketplace, payment, video and business-system integrations use explicit API contracts.
- Do not duplicate specialist marketplace inventory or order records where a trusted integration is appropriate.

## Security baseline
- Validate inputs on the server.
- Enforce authorisation server-side, not only in the UI.
- Keep secrets in environment variables and hosting secret stores.
- Log privileged content and credential changes.
- Add rate limiting and abuse controls before public account or AI endpoints launch.

## Current status
The repository currently contains public page foundations and static course/subject previews. Database, authentication, search, video, payments, assessments and credential issuing are not connected yet.
