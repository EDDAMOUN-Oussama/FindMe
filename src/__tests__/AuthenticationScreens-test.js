import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Alert } from 'react-native';
import RegisterScreen from '../app/(auth)/register';
import LoginScreen from '../app/(auth)/login';
import { signIn, signUp } from '../services/authService';

jest.mock('expo-router', () => ({
  Link: ({ children }) => children,
  Redirect: () => null,
  router: { replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ returnTo: '/moderator' }),
}));

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: null, loading: false }),
}));

jest.mock('../services/authService', () => ({
  signIn: jest.fn(),
  signUp: jest.fn(),
}));

beforeEach(() => {
  jest.resetAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

async function fillRegistration(email, password = 'test-password', name = ' Test User ') {
  const view = await render(<RegisterScreen />);
  await fireEvent.changeText(view.getByLabelText('Nom complet'), name);
  await fireEvent.changeText(view.getByLabelText('Adresse e-mail'), email);
  await fireEvent.changeText(view.getByLabelText('Mot de passe'), password);
  await fireEvent.press(view.getByText('Créer mon compte'));
}

describe('Registration', () => {
  it.each([
    'user@example.com',
    ' user+tag@sub.example.org ',
    'a@b.c',
  ])('accepts valid email %s and keeps the confirmation flow', async (email) => {
    signUp.mockResolvedValue({ session: null });
    await fillRegistration(email);

    expect(signUp).toHaveBeenCalledWith({
      fullName: 'Test User', email: email.trim(), password: 'test-password',
    });
    expect(Alert.alert).toHaveBeenCalledWith('Vérifiez votre e-mail', expect.any(String));
    expect(router.replace).toHaveBeenCalledWith({
      pathname: '/(auth)/login', params: { returnTo: '/moderator' },
    });
  });

  it.each(['', 'user', '@example.com', 'user@.com', 'user@example.', 'user@example', 'a@b@c.com', 'a b@c.com', 'a@b.c d'])(
    'rejects invalid email %s without calling Supabase',
    async (email) => {
      await fillRegistration(email);
      expect(Alert.alert).toHaveBeenCalledWith('Adresse e-mail invalide', expect.any(String));
      expect(signUp).not.toHaveBeenCalled();
    }
  );

  it('rejects a long malformed address with many potential dot separators', async () => {
    await fillRegistration('a@' + 'a.'.repeat(25000) + '@bad');
    expect(Alert.alert).toHaveBeenCalledWith('Adresse e-mail invalide', expect.any(String));
    expect(signUp).not.toHaveBeenCalled();
  });

  it('rejects a short password without submitting', async () => {
    await fillRegistration('user@example.com', 'short');
    expect(Alert.alert).toHaveBeenCalledWith('Mot de passe trop court', expect.any(String));
    expect(signUp).not.toHaveBeenCalled();
  });

  it('rejects a blank name without submitting', async () => {
    await fillRegistration('user@example.com', 'test-password', ' ');
    expect(Alert.alert).toHaveBeenCalledWith('Nom invalide', expect.any(String));
    expect(signUp).not.toHaveBeenCalled();
  });

  it('redirects when the backend returns an authenticated session', async () => {
    signUp.mockResolvedValue({ session: { user: { id: 'user-1' } } });
    await fillRegistration('user@example.com');
    expect(router.replace).toHaveBeenCalledWith('/moderator');
  });

  it('displays a backend registration error', async () => {
    signUp.mockRejectedValue(new Error('Inscription refusée'));
    await fillRegistration('user@example.com');
    expect(Alert.alert).toHaveBeenCalledWith('Inscription impossible', 'Inscription refusée');
    expect(router.replace).not.toHaveBeenCalled();
  });
});

describe('Login', () => {
  async function login() {
    const view = await render(<LoginScreen />);
    await fireEvent.changeText(view.getByLabelText('Adresse e-mail'), 'user@example.com');
    await fireEvent.changeText(view.getByLabelText('Mot de passe'), 'test-password');
    await fireEvent.press(view.getByText('Se connecter'));
  }

  it('redirects after successful authentication', async () => {
    signIn.mockResolvedValue({ session: {} });
    await login();
    expect(signIn).toHaveBeenCalledWith('user@example.com', 'test-password');
    expect(router.replace).toHaveBeenCalledWith('/moderator');
  });

  it('does not redirect when email confirmation is required by the backend', async () => {
    signIn.mockRejectedValue(new Error('Email not confirmed'));
    await login();
    expect(Alert.alert).toHaveBeenCalledWith('Connexion impossible', 'Email not confirmed');
    expect(router.replace).not.toHaveBeenCalled();
  });
});
