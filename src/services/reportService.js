import { supabase } from '../lib/supabase';

export async function createReport({ listingId, reason, details }) {
  const cleanReason = reason.trim();
  const cleanDetails = details.trim();

  if (!cleanReason || cleanReason.length > 100) {
    throw new Error('Choisissez un motif (100 caractères maximum).');
  }
  if (cleanDetails.length > 1000) {
    throw new Error('Les précisions ne doivent pas dépasser 1000 caractères.');
  }

  const { error } = await supabase.from('reports').insert({
    listing_id: listingId,
    reason: cleanReason,
    details: cleanDetails || null,
  });
  if (error) throw error;
}
