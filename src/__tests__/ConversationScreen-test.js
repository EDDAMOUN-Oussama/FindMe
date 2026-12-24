import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import ConversationScreen from '../app/conversation/[id]';
import { supabase } from '../lib/supabase';
import { getConversationMessages, markConversationRead, sendMessage } from '../services/messageService';

jest.mock('expo-router', () => ({
  Redirect: () => null,
  router: { back: jest.fn() },
  useLocalSearchParams: () => ({ id: 'conversation-1' }),
}));

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-1' }, loading: false }),
}));

jest.mock('../lib/supabase', () => ({
  supabase: {
    channel: jest.fn(),
    removeChannel: jest.fn(),
  },
}));

jest.mock('../services/messageService', () => ({
  getConversationMessages: jest.fn(),
  markConversationRead: jest.fn(),
  sendMessage: jest.fn(),
}));

describe('ConversationScreen', () => {
  let channel;
  let warn;

  beforeEach(() => {
    jest.resetAllMocks();
    channel = { on: jest.fn().mockReturnThis(), subscribe: jest.fn().mockReturnThis() };
    supabase.channel.mockReturnValue(channel);
    supabase.removeChannel.mockResolvedValue('ok');
    getConversationMessages.mockResolvedValue([{ id: 'm1', sender_id: 'user-2', content: 'Bonjour' }]);
    markConversationRead.mockResolvedValue(undefined);
    sendMessage.mockResolvedValue(undefined);
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  it('loads messages, marks them read and subscribes for realtime updates', async () => {
    const view = await render(<ConversationScreen />);
    expect(await view.findByText('Bonjour')).toBeTruthy();
    expect(markConversationRead).toHaveBeenCalledWith('conversation-1', 'user-1');
    expect(supabase.channel).toHaveBeenCalledWith('conversation-conversation-1');
    expect(channel.on).toHaveBeenCalledWith(
      'postgres_changes', expect.objectContaining({ filter: 'conversation_id=eq.conversation-1' }), expect.any(Function)
    );
    getConversationMessages.mockResolvedValue([{ id: 'm2', sender_id: 'user-2', content: 'Nouveau message' }]);
    await act(async () => { channel.on.mock.calls[0][2](); });
    expect(await view.findByText('Nouveau message')).toBeTruthy();
    await view.unmount();
    expect(supabase.removeChannel).toHaveBeenCalledWith(channel);
    expect(warn).not.toHaveBeenCalled();
  });

  it('shows message loading failures without crashing', async () => {
    getConversationMessages.mockRejectedValue(new Error('Chargement refusé'));
    const view = await render(<ConversationScreen />);
    expect(await view.findByText('Chargement refusé')).toBeTruthy();
  });

  it('shows a mark-as-read failure', async () => {
    markConversationRead.mockRejectedValue(new Error('Lecture refusée'));
    const view = await render(<ConversationScreen />);
    expect(await view.findByText('Lecture refusée')).toBeTruthy();
  });

  it('writes a message and reloads the conversation', async () => {
    const view = await render(<ConversationScreen />);
    await view.findByText('Bonjour');
    await fireEvent.changeText(view.getByPlaceholderText('Écrire un message…'), 'Merci');
    await fireEvent.press(view.getByText('Envoyer'));
    expect(sendMessage).toHaveBeenCalledWith('conversation-1', 'Merci');
    expect(getConversationMessages).toHaveBeenCalledTimes(2);
    expect(view.getByPlaceholderText('Écrire un message…').props.value).toBe('');
  });

  it('displays errors on a failed message send', async () => {
    sendMessage.mockRejectedValue(new Error('Envoi refusé'));
    const view = await render(<ConversationScreen />);
    await view.findByText('Bonjour');
    await fireEvent.changeText(view.getByPlaceholderText('Écrire un message…'), 'Merci');
    await fireEvent.press(view.getByText('Envoyer'));
    expect(await view.findByText('Envoi refusé')).toBeTruthy();
    expect(view.getByPlaceholderText('Écrire un message…').props.value).toBe('Merci');
  });

  it.each(['error', 'timed out'])('handles a channel cleanup status of %s', async (status) => {
    supabase.removeChannel.mockResolvedValue(status);
    const view = await render(<ConversationScreen />);
    await view.findByText('Bonjour');
    await view.unmount();
    await waitFor(() => expect(warn).toHaveBeenCalledWith(
      'Impossible de fermer le canal de conversation.', status
    ));
  });

  it('handles a rejected channel cleanup promise', async () => {
    const error = new Error('Connection closed');
    supabase.removeChannel.mockRejectedValue(error);
    const view = await render(<ConversationScreen />);
    await view.findByText('Bonjour');
    await view.unmount();
    await waitFor(() => expect(warn).toHaveBeenCalledWith(
      'Impossible de fermer le canal de conversation.', error
    ));
  });
});
