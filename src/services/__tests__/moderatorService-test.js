import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { supabase } from '../../lib/supabase';
import {
  checkModeratorAccess,
  removeReportedListing,
  updateReportStatus,
} from '../moderatorService';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    rpc: jest.fn(),
    from: jest.fn(),
  },
}));

describe('moderatorService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('denies moderator access when the database role check is false', async () => {
    supabase.rpc.mockResolvedValue({ data: false, error: null });

    await expect(checkModeratorAccess()).resolves.toBe(false);
    expect(supabase.rpc).toHaveBeenCalledWith('is_moderator');
  });

  it('calls the guarded RPC to remove a reported listing', async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: null });

    await removeReportedListing('listing-123');

    expect(supabase.rpc).toHaveBeenCalledWith('moderator_remove_listing', {
      p_listing_id: 'listing-123',
    });
  });

  it('rejects invalid report statuses before sending a database request', async () => {
    await expect(updateReportStatus('report-123', 'closed')).rejects.toThrow(
      'Statut de signalement invalide.'
    );
    expect(supabase.from).not.toHaveBeenCalled();
  });
});
