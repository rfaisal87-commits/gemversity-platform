# Backend Foundation — Current Status

## Connected infrastructure
- Production Supabase project: `gemversity-production` (Singapore).
- Next.js application deployed on Vercel and connected to the GitHub main branch.
- Public Supabase URL and publishable/anon key are configured in Vercel environments.
- Supabase SSR browser and server client factories.
- Middleware session refresh and passwordless email OTP sign-in.
- Auth callback exchanges the one-time code for a server session.
- PostgreSQL foundation for profiles, roles, organisations, courses, modules, lessons, enrolments, lesson progress, source records, reviewed knowledge items and credentials.
- Row-level security is enabled on all core tables.
- New auth users receive a profile and the learner role.
- Learner dashboard reads the signed-in user's profile and own enrolments; users can sign out through a server route.

## Current implementation boundary
- Course and knowledge records are not yet populated with academically approved production content.
- Course detail, lesson playback, quiz engine, progress writes and credential issuance are not yet implemented.
- Public credential verification needs a dedicated opaque verification identifier and minimal public endpoint; private credential records must remain owner-only.
- Instructor and platform administration workflows are not yet implemented.
- Email deliverability and production redirect allowlists must be verified in Supabase Auth before inviting real learners.

## Security requirements before real learner data
- Never expose the Supabase service-role key to browser code.
- Do not allow self-assignment of instructor, organisation-admin or platform-admin roles.
- Privileged role assignment must use a trusted administrative process.
- Test every RLS policy with anonymous, learner, instructor and administrator identities.
- Do not publish course or technical knowledge until source research and independent expert review are complete.
- Completion and competency credentials must remain distinct; competency requires controlled assessment and exam-integrity controls.

## Local commands
```bash
npm install
npm run typecheck
npm run build
```
