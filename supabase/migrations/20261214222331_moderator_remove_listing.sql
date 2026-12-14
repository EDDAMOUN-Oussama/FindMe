create or replace function public.moderator_remove_listing(p_listing_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_moderator() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  update public.listings
  set deleted_at = now()
  where id = p_listing_id
    and deleted_at is null;

  if not found then
    raise exception 'listing_not_found' using errcode = 'P0002';
  end if;
end
$$;

revoke all on function public.moderator_remove_listing(uuid) from public, anon, authenticated;
grant execute on function public.moderator_remove_listing(uuid) to authenticated;
