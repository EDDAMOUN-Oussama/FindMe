import { supabase } from '../lib/supabase';

export async function startConversation(listingId) {
  const { data, error } = await supabase.rpc('start_conversation', {
    p_listing_id: listingId,
  });
  if (error) throw error;
  return data;
}

export async function getMyConversations(userId) {
  const { data: memberships, error: membershipError } = await supabase
    .from('conversation_participants')
    .select('conversation_id, last_read_at')
    .eq('user_id', userId);
  if (membershipError) throw membershipError;

  const ids = (memberships ?? []).map((membership) => membership.conversation_id);
  if (!ids.length) return [];

  const [{ data: conversations, error }, { data: participants, error: participantsError }] =
    await Promise.all([
      supabase
        .from('conversations')
        .select('id, listing_id, updated_at, listings(title)')
        .in('id', ids)
        .order('updated_at', { ascending: false }),
      supabase
        .from('conversation_participants')
        .select('conversation_id, user_id, profiles(full_name)')
        .in('conversation_id', ids)
        .neq('user_id', userId),
    ]);

  if (error) throw error;
  if (participantsError) throw participantsError;

  const namesByConversation = new Map(
    (participants ?? []).map((participant) => [
      participant.conversation_id,
      participant.profiles?.full_name || 'Membre FindMe',
    ])
  );
  return (conversations ?? []).map((conversation) => ({
    ...conversation,
    otherName: namesByConversation.get(conversation.id) || 'Membre FindMe',
  }));
}

export async function getConversationMessages(conversationId) {
  const { data, error } = await supabase
    .from('messages')
    .select('id, conversation_id, sender_id, content, created_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .range(0, 99);
  if (error) throw error;
  return data ?? [];
}

export async function sendMessage(conversationId, content) {
  const cleanContent = content.trim();
  if (!cleanContent || cleanContent.length > 4000) {
    throw new Error('Le message doit contenir entre 1 et 4000 caractères.');
  }

  const { data, error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, content: cleanContent })
    .select('id, conversation_id, sender_id, content, created_at')
    .single();
  if (error) throw error;
  return data;
}

export async function markConversationRead(conversationId, userId) {
  const { error } = await supabase
    .from('conversation_participants')
    .update({ last_read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId)
    .eq('user_id', userId);
  if (error) throw error;
}
