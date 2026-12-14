import { supabase } from '../lib/supabase';

const PAGE_SIZE = 20;

function formatListing(row) {
  return {
    ...row,
    date: row.created_at
      ? new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(row.created_at))
      : '',
    photoUri: row.photo_url,
    owned: false,
  };
}

function cleanSearchTerm(value) {
  return value.trim().replace(/[%,()\\"]/g, ' ').replace(/\s+/g, ' ');
}

export async function getListings({
  search = '',
  category = null,
  status = null,
  ownerId = null,
  page = 0,
  includeResolved = false,
} = {}) {
  const first = page * PAGE_SIZE;
  let query = supabase
    .from('listings')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range(first, first + PAGE_SIZE - 1);
  if (!includeResolved) query = query.eq('is_resolved', false);

  const safeSearch = cleanSearchTerm(search);
  if (safeSearch) {
    query = query.or(
      `title.ilike.%${safeSearch}%,location.ilike.%${safeSearch}%,category.ilike.%${safeSearch}%`
    );
  }
  if (category && category !== 'Tout') query = query.eq('category', category);
  if (status) query = query.eq('status', status);
  if (ownerId) query = query.eq('owner_id', ownerId);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(formatListing);
}

export async function getListing(id) {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();

  if (error) throw error;
  return data ? formatListing(data) : null;
}

async function uploadPhoto({ uri, mimeType, fileSize }, userId) {
  const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  const extension = allowedTypes[mimeType];

  if (!extension) {
    throw new Error('Le format de la photo doit être JPEG, PNG ou WebP.');
  }
  if (fileSize && fileSize > 5 * 1024 * 1024) {
    throw new Error('La photo ne peut pas dépasser 5 Mo.');
  }

  const response = await fetch(uri);
  if (!response.ok) throw new Error('Impossible de lire la photo sélectionnée.');
  const fileData = await response.arrayBuffer();
  if (fileData.byteLength > 5 * 1024 * 1024) {
    throw new Error('La photo ne peut pas dépasser 5 Mo.');
  }

  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
  const path = `${userId}/${filename}`;
  const { error } = await supabase.storage
    .from('listing-photos')
    .upload(path, fileData, { contentType: mimeType, upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from('listing-photos').getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function createListing({
  title,
  category,
  location,
  status,
  description,
  photo,
  userId,
}) {
  const cleanTitle = title.trim();
  const cleanLocation = location.trim();
  if (!cleanTitle || cleanTitle.length > 120) {
    throw new Error('Le titre est obligatoire et ne doit pas dépasser 120 caractères.');
  }
  if (!cleanLocation || cleanLocation.length > 200) {
    throw new Error('Le lieu est obligatoire et ne doit pas dépasser 200 caractères.');
  }
  if (!category.trim()) throw new Error('Choisissez une catégorie.');
  if (!['Perdu', 'Retrouvé'].includes(status)) throw new Error('Type d’annonce invalide.');
  if (description.trim().length > 2000) {
    throw new Error('La description ne doit pas dépasser 2000 caractères.');
  }
  if (!photo?.uri) throw new Error('Ajoutez une photo avant de publier.');

  const uploaded = await uploadPhoto(photo, userId);
  const { data, error } = await supabase
    .from('listings')
    .insert({
      title: cleanTitle,
      category: category.trim(),
      location: cleanLocation,
      status,
      description: description.trim() || null,
      owner_id: userId,
      photo_url: uploaded.url,
      photo_path: uploaded.path,
    })
    .select()
    .single();

  if (error) {
    const { error: cleanupError } = await supabase.storage
      .from('listing-photos')
      .remove([uploaded.path]);
    if (cleanupError) {
      throw new Error(`${error.message} (et le nettoyage de la photo a échoué : ${cleanupError.message})`);
    }
    throw error;
  }

  return formatListing(data);
}

export async function updateListing(id, updates, userId) {
  const allowed = {};
  for (const key of ['title', 'description', 'category', 'location', 'status', 'is_resolved']) {
    if (Object.prototype.hasOwnProperty.call(updates, key)) allowed[key] = updates[key];
  }
  const { data, error } = await supabase
    .from('listings')
    .update(allowed)
    .eq('id', id)
    .eq('owner_id', userId)
    .select()
    .single();
  if (error) throw error;
  return formatListing(data);
}

export async function softDeleteListing(listing) {
  const { error } = await supabase
    .from('listings')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', listing.id);
  if (error) throw error;

  if (listing.photo_path) {
    const { error: storageError } = await supabase.storage
      .from('listing-photos')
      .remove([listing.photo_path]);
    if (storageError) throw storageError;
  }
}
