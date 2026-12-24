import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import PublishScreen from '../app/(tabs)/publish';
import { useAuth } from '../context/AuthContext';
import { createListing } from '../services/listingService';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() } }));
jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
}));
jest.mock('../context/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('../services/listingService', () => ({ createListing: jest.fn() }));

const photo = { uri: 'file:///test-photo.jpg', mimeType: 'image/jpeg', fileSize: 1000 };
const selectedMedia = { canceled: false, assets: [photo] };

describe('PublishScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    useAuth.mockReturnValue({ user: { id: 'user-1' }, loading: false });
    ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true });
    ImagePicker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
    ImagePicker.launchImageLibraryAsync.mockResolvedValue(selectedMedia);
    ImagePicker.launchCameraAsync.mockResolvedValue(selectedMedia);
    createListing.mockResolvedValue({ id: 'listing-1' });
  });

  afterEach(() => jest.restoreAllMocks());

  async function fillAndPublish(view) {
    await fireEvent.press(view.getByText('Retrouvé'));
    await fireEvent.changeText(view.getByLabelText('Titre de l’annonce'), 'PC');
    await fireEvent.changeText(view.getByLabelText('Lieu *'), 'Salle 35');
    await fireEvent.changeText(view.getByLabelText('Description'), 'Retrouvé en salle 35');
    await fireEvent.press(view.getByText('Publier'));
  }

  it.each(['Galerie', 'Prendre une photo'])('passes the selected image to the listing service via %s', async (source) => {
    const view = await render(<PublishScreen />);
    await fireEvent.press(view.getByText(source));
    await fillAndPublish(view);
    expect(createListing).toHaveBeenCalledWith({
      title: 'PC', category: 'Électronique', location: 'Salle 35', status: 'Retrouvé',
      description: 'Retrouvé en salle 35', photo, userId: 'user-1',
    });
    expect(Alert.alert).toHaveBeenCalledWith('Annonce publiée', expect.any(String), expect.any(Array));
    const successAction = Alert.alert.mock.calls.find(([title]) => title === 'Annonce publiée')[2][0];
    successAction.onPress();
    expect(router.replace).toHaveBeenCalledWith('/listing/listing-1');
  });

  it('handles denied gallery permission', async () => {
    ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: false });
    const view = await render(<PublishScreen />);
    await fireEvent.press(view.getByText('Galerie'));
    expect(Alert.alert).toHaveBeenCalledWith('Autorisation requise', expect.any(String));
    expect(ImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
  });

  it('rejects an unsupported image format', async () => {
    ImagePicker.launchImageLibraryAsync.mockResolvedValue({
      canceled: false, assets: [{ ...photo, mimeType: 'image/gif' }],
    });
    const view = await render(<PublishScreen />);
    await fireEvent.press(view.getByText('Galerie'));
    expect(Alert.alert).toHaveBeenCalledWith('Format non accepté', expect.any(String));
    expect(view.getByText('Ajouter une photo *')).toBeTruthy();
  });

  it('rejects an oversized image', async () => {
    ImagePicker.launchImageLibraryAsync.mockResolvedValue({
      canceled: false, assets: [{ ...photo, fileSize: 6 * 1024 * 1024 }],
    });
    const view = await render(<PublishScreen />);
    await fireEvent.press(view.getByText('Galerie'));
    expect(Alert.alert).toHaveBeenCalledWith('Photo trop volumineuse', expect.any(String));
    expect(view.getByText('Ajouter une photo *')).toBeTruthy();
  });

  it('displays a publication failure and preserves the form entries', async () => {
    createListing.mockRejectedValue(new Error('Upload failed'));
    const view = await render(<PublishScreen />);
    await fireEvent.press(view.getByText('Galerie'));
    await fillAndPublish(view);
    expect(Alert.alert).toHaveBeenCalledWith('Publication impossible', 'Upload failed');
    expect(view.getByLabelText('Titre de l’annonce').props.value).toBe('PC');
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('requires authentication to publish', async () => {
    useAuth.mockReturnValue({ user: null, loading: false });
    const view = await render(<PublishScreen />);
    expect(view.getByText('Connectez-vous ou créez un compte pour continuer.')).toBeTruthy();
    expect(view.queryByText('Publier')).toBeNull();
    expect(createListing).not.toHaveBeenCalled();
  });
});
