import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import ModeratorScreen from '../app/moderator';
import { checkModeratorAccess, getReports, removeReportedListing, updateReportStatus } from '../services/moderatorService';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));
jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'moderator-1' }, loading: false }),
}));
jest.mock('../services/moderatorService', () => ({
  checkModeratorAccess: jest.fn(),
  getReports: jest.fn(),
  removeReportedListing: jest.fn(),
  updateReportStatus: jest.fn(),
}));

const report = {
  id: 'report-1',
  reason: 'Spam',
  status: 'pending',
  created_at: '2026-12-01T10:00:00Z',
  listings: { id: 'listing-1', title: 'Annonce de test', deleted_at: null },
};

describe('ModeratorScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    checkModeratorAccess.mockResolvedValue(true);
    getReports.mockResolvedValue([report]);
    removeReportedListing.mockResolvedValue(undefined);
    updateReportStatus.mockResolvedValue(undefined);
  });

  it('loads reports after moderator access is granted', async () => {
    const view = await render(<ModeratorScreen />);
    expect(await view.findByText('Annonce de test')).toBeTruthy();
    expect(getReports).toHaveBeenCalledTimes(1);
  });

  it('denies access and never retrieves reports for a regular user', async () => {
    checkModeratorAccess.mockResolvedValue(false);
    const view = await render(<ModeratorScreen />);
    expect(await view.findByText('Accès réservé')).toBeTruthy();
    expect(getReports).not.toHaveBeenCalled();
  });

  it('denies access when the role check fails', async () => {
    checkModeratorAccess.mockRejectedValue(new Error('Rôle indisponible'));
    const view = await render(<ModeratorScreen />);
    expect(await view.findByText('Rôle indisponible')).toBeTruthy();
    expect(getReports).not.toHaveBeenCalled();
  });

  it('displays report loading errors', async () => {
    getReports.mockRejectedValue(new Error('Signalements indisponibles'));
    const view = await render(<ModeratorScreen />);
    expect(await view.findByText('Signalements indisponibles')).toBeTruthy();
  });

  it.each([['Traité', 'reviewed'], ['Rejeter', 'rejected']])('updates a report using %s', async (button, status) => {
    const view = await render(<ModeratorScreen />);
    await view.findByText('Annonce de test');
    await fireEvent.press(view.getByText(button));
    expect(updateReportStatus).toHaveBeenCalledWith('report-1', status);
    expect(getReports).toHaveBeenCalledTimes(2);
  });

  it('requires confirmation before removing a listing', async () => {
    const view = await render(<ModeratorScreen />);
    await view.findByText('Annonce de test');
    await fireEvent.press(view.getByText('Retirer l’annonce'));
    expect(removeReportedListing).not.toHaveBeenCalled();
    await fireEvent.press(view.getByText('Confirmer le retrait'));
    expect(removeReportedListing).toHaveBeenCalledWith('listing-1');
    expect(getReports).toHaveBeenCalledTimes(2);
  });
});
