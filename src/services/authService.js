import * as Linking from 'expo-linking';
import { supabase } from '../lib/supabase';

function getAuthCallbackUrl() {
  return Linking.createURL('auth/callback');
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw error;
  return data;
}

export async function signUp({ fullName, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { full_name: fullName.trim() },
      emailRedirectTo: getAuthCallbackUrl(),
    },
  });
  if (error) throw error;
  return data;
}

