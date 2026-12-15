const { createClient } = require('@supabase/supabase-js');
const fetch = require('cross-fetch');

let testClient;
let getListings;

beforeAll(() => {
  const requiredVariables = ['CONFIRM_TEST_SUPABASE', 'TEST_SUPABASE_URL', 'TEST_SUPABASE_KEY'];
  const missingVariables = requiredVariables.filter((name) => !process.env[name]);

  if (missingVariables.length) {
    throw new Error(
      `Configurez les variables suivantes dans .env.test : ${missingVariables.join(', ')}.`
    );
  }
  if (process.env.CONFIRM_TEST_SUPABASE !== 'YES') {
    throw new Error('Définissez CONFIRM_TEST_SUPABASE=YES pour confirmer le projet de test.');
  }

  const testUrl = new URL(process.env.TEST_SUPABASE_URL);
  const configuredAppUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  if (configuredAppUrl && new URL(configuredAppUrl).origin === testUrl.origin) {
    throw new Error(
      'Le projet de test ne peut pas être identique au projet Supabase configuré pour l’application.'
    );
  }

  testClient = createClient(testUrl.toString(), process.env.TEST_SUPABASE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: { fetch },
  });
  jest.doMock('../../src/lib/supabase', () => ({
    supabase: testClient,
  }));

  ({ getListings } = require('../../src/services/listingService'));
});

describe('intégration Supabase — annonces', () => {
  it('charge le flux public sans annonces supprimées ou restituées', async () => {
    const listings = await getListings();

    expect(Array.isArray(listings)).toBe(true);
    for (const listing of listings) {
      expect(listing.deleted_at).toBeNull();
      expect(listing.is_resolved).toBe(false);
      expect(listing.photoUri).toBe(listing.photo_url);
    }
  });

  it('refuse au client anonyme l’accès au RPC réservé aux modérateurs', async () => {
    const { data, error } = await testClient.rpc('is_moderator');

    expect(data).toBeNull();
    expect(error?.code).toBe('42501');
  });
});
