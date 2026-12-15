import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { supabase } from '../../lib/supabase';
import { getListings, updateListing } from '../listingService';

jest.mock('../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

describe('updateListing', () => {
  let query;

  beforeEach(() => {
    jest.clearAllMocks();
    query = {
      update: jest.fn(),
      eq: jest.fn(),
      select: jest.fn(),
      is: jest.fn(),
      order: jest.fn(),
      range: jest.fn(),
      or: jest.fn(),
      single: jest.fn(),
    };
    query.update.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    query.select.mockReturnValue(query);
    query.is.mockReturnValue(query);
    query.order.mockReturnValue(query);
    query.range.mockResolvedValue({ data: [], error: null });
    query.or.mockReturnValue(query);
    query.single.mockResolvedValue({
      data: { id: 'listing-123', title: 'Objet retrouvé', created_at: null },
      error: null,
    });
    supabase.from.mockReturnValue(query);
  });

  it('limits updates to supported fields and scopes them to the owner', async () => {
    await updateListing(
      'listing-123',
      {
        is_resolved: true,
        owner_id: 'another-user',
        deleted_at: '2026-01-01T00:00:00.000Z',
      },
      'owner-123'
    );

    expect(supabase.from).toHaveBeenCalledWith('listings');
    expect(query.update).toHaveBeenCalledWith({ is_resolved: true });
    expect(query.eq).toHaveBeenNthCalledWith(1, 'id', 'listing-123');
    expect(query.eq).toHaveBeenNthCalledWith(2, 'owner_id', 'owner-123');
  });

  it('surfaces Supabase update errors', async () => {
    query.single.mockResolvedValue({
      data: null,
      error: new Error('Permission denied'),
    });

    await expect(
      updateListing('listing-123', { is_resolved: true }, 'owner-123')
    ).rejects.toThrow('Permission denied');
  });
});

describe('getListings', () => {
  let query;

  beforeEach(() => {
    jest.clearAllMocks();
    query = {
      select: jest.fn(),
      is: jest.fn(),
      order: jest.fn(),
      range: jest.fn(),
      eq: jest.fn(),
      then: jest.fn((resolve) => resolve({ data: [], error: null })),
    };
    query.select.mockReturnValue(query);
    query.is.mockReturnValue(query);
    query.order.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    query.range.mockReturnValue(query);
    supabase.from.mockReturnValue(query);
  });

  it('loads non-deleted, unresolved listings for the public feed', async () => {
    await getListings();

    expect(query.is).toHaveBeenCalledWith('deleted_at', null);
    expect(query.eq).toHaveBeenCalledWith('is_resolved', false);
  });
});
