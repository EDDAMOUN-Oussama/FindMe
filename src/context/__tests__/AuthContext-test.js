import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as Linking from 'expo-linking';
import { AuthProvider, useAuth } from '../AuthContext';
import { supabase } from '../../lib/supabase';

jest.mock('expo-linking', () => ({
  addEventListener: jest.fn(),
  getInitialURL: jest.fn(),
}));

jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: jest.fn(),
      getSession: jest.fn(),
      exchangeCodeForSession: jest.fn(),
      setSession: jest.fn(),
      signOut: jest.fn(),
    },
  },
}));

describe('AuthProvider', () => {
  let unsubscribe;
  let remove;

  beforeEach(() => {
    jest.resetAllMocks();
    unsubscribe = jest.fn();
    remove = jest.fn();
    supabase.auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe } } });
    supabase.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    supabase.auth.exchangeCodeForSession.mockResolvedValue({ error: null });
    supabase.auth.setSession.mockResolvedValue({ error: null });
    Linking.addEventListener.mockReturnValue({ remove });
    Linking.getInitialURL.mockResolvedValue(null);
  });

  async function openLink(url) {
    await act(async () => { Linking.addEventListener.mock.calls[0][1]({ url }); });
  }

  it('restores the saved session and removes listeners upon unmount', async () => {
    const session = { user: { id: 'user-1' } };
    supabase.auth.getSession.mockResolvedValue({ data: { session }, error: null });
    const view = await renderHook(useAuth, { wrapper: AuthProvider });
    await waitFor(() => expect(view.result.current.user).toEqual(session.user));
    expect(view.result.current.loading).toBe(false);
    await view.unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('exchanges a confirmation code received as a live Expo deep link', async () => {
    await renderHook(useAuth, { wrapper: AuthProvider });
    await openLink('exp://192.0.2.1:8081/--/auth/callback?code=test-code');
    expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith('test-code');
  });

  it('handles token fragments in the native app callback', async () => {
    await renderHook(useAuth, { wrapper: AuthProvider });
    await openLink('findme://auth/callback#access_token=test-access&refresh_token=test-refresh');
    expect(supabase.auth.setSession).toHaveBeenCalledWith({
      access_token: 'test-access', refresh_token: 'test-refresh',
    });
  });

  it('processes an initial callback when launched by a deep link', async () => {
    Linking.getInitialURL.mockResolvedValue('findme://auth/callback?code=initial-code');
    await renderHook(useAuth, { wrapper: AuthProvider });
    await waitFor(() => expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith('initial-code'));
  });

  it('ignores non-authentication links', async () => {
    await renderHook(useAuth, { wrapper: AuthProvider });
    await openLink('findme://listing/123?code=not-auth');
    expect(supabase.auth.exchangeCodeForSession).not.toHaveBeenCalled();
    expect(supabase.auth.setSession).not.toHaveBeenCalled();
  });

  it('reports a failed code exchange without an unhandled rejection', async () => {
    supabase.auth.exchangeCodeForSession.mockRejectedValue(new Error('Verification failed'));
    const view = await renderHook(useAuth, { wrapper: AuthProvider });
    await openLink('findme://auth/callback?code=bad-code');
    await waitFor(() => expect(view.result.current.initializationError).toBe('Verification failed'));
  });

  it('reports an expired confirmation link', async () => {
    const view = await renderHook(useAuth, { wrapper: AuthProvider });
    await openLink('findme://auth/callback#error_description=Email+link+expired');
    await waitFor(() => expect(view.result.current.initializationError).toBe('Email link expired'));
    expect(supabase.auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });
});
