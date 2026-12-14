import { supabase } from '../lib/supabase';

export async function checkModeratorAccess() {
  const { data, error } = await supabase.rpc('is_moderator');
  if (error) throw error;
  return data === true;
}

export async function getReports() {
  const { data, error } = await supabase
    .from('reports')
    .select(
      'id, listing_id, reporter_id, reason, details, status, created_at, listings(id, title, status, photo_url, deleted_at)'
    )
    .order('created_at', { ascending: false })
    .range(0, 99);
  if (error) throw error;
  return data ?? [];
}

export async function updateReportStatus(reportId, status) {
  if (!['reviewed', 'rejected'].includes(status)) {
    throw new Error('Statut de signalement invalide.');
  }
  const { data, error } = await supabase
    .from('reports')
    .update({ status })
    .eq('id', reportId)
    .select('id, status, reviewed_at')
    .single();
  if (error) throw error;
  return data;
}

export async function removeReportedListing(listingId) {
  const { error } = await supabase.rpc('moderator_remove_listing', {
    p_listing_id: listingId,
  });
  if (error) throw error;
}
