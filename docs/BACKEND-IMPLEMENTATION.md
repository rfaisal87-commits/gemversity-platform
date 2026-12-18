# Backend Foundation — Phase 1

## Implemented in the repository
- Supabase SSR browser and server client factories.
- Next.js middleware session refresh.
- Passwordless email OTP sign-in and auth callback.
- Initial PostgreSQL schema for profiles, roles, organisations, courses, modules, lessons, enrolments, lesson progress, knowledge sources, reviewed knowledge items and credentials.
- Row-level security enabled on all initial tables.
- New auth users receive a private profile and the learner role.

## Setup required
1. Create a Supabase project in the intended production region.
2. Apply supabase/migrations/0001_core_platform.sql using the Supabase SQL editor or Supabase CLI.
3. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in local and hosting environments.
4. Configure the Supabase Auth email provider and allowed redirect URLs, including /auth/callback.
5. Run npm install, npm run typecheck and npm run build.

## Security notes
- Never expose the Supabase service-role key to browser code.
- Do not allow users to self-assign instructor, organisation-admin or platform-admin roles. Privileged role assignment must be performed through a trusted administrative process.
- Review and test all RLS policies before storing real learner or business data.
- Credential issuance is not yet implemented; the schema only establishes the record structure.
- This migration is an initial platform foundation, not a complete production security audit.

## Not yet connected
The repository does not have a Supabase project URL or keys. Database provisioning, email deliverability, production auth configuration and deployment remain pending.
