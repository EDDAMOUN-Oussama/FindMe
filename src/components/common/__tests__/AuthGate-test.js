import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { router } from 'expo-router';
import { AuthGate } from '../AuthGate';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
  },
}));

describe('AuthGate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('explains that sign-in is required and returns to the requested screen', async () => {
    const { getByText } = await render(
      <AuthGate
        title="Contacter"
        description="Connectez-vous pour contacter l’annonceur."
        returnTo="/listing/listing-123"
      />
    );

    expect(getByText('Connectez-vous ou créez un compte pour continuer.')).toBeTruthy();

    await fireEvent.press(getByText('Se connecter'));

    expect(router.push).toHaveBeenCalledWith({
      pathname: '/(auth)/login',
      params: { returnTo: '/listing/listing-123' },
    });
  });
});
