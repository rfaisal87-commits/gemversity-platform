create or replace function public.verify_credential(p_credential_number text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $fn$
  select case
    when c.id is null then pg_catalog.jsonb_build_object('verified', false)
    else pg_catalog.jsonb_build_object(
      'verified', true,
      'credential_number', c.credential_number,
      'credential_kind', c.credential_kind::text,
      'issued_at', c.issued_at,
      'status', case when c.revoked_at is null then 'active' else 'revoked' end,
      'revoked_at', c.revoked_at,
      'course_title', coalesce(cr.title, c.verification_metadata->>'qualification_title'),
      'issuer', coalesce(c.verification_metadata->>'issuer', 'Gemversity')
    )
  end
  from (select 1) seed
  left join public.credentials c
    on c.credential_number = pg_catalog.btrim(p_credential_number)
  left join public.courses cr on cr.id = c.course_id
  where p_credential_number is not null
    and pg_catalog.length(pg_catalog.btrim(p_credential_number)) between 8 and 100
  limit 1;
$fn$;

revoke all on function public.verify_credential(text) from public, authenticated;
grant execute on function public.verify_credential(text) to anon;
