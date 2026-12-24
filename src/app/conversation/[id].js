import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { AppTextInput } from '../../components/common/AppTextInput';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { getConversationMessages, markConversationRead, sendMessage } from '../../services/messageService';
import { supabase } from '../../lib/supabase';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams();
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const conversationId = Array.isArray(id) ? id[0] : id;
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadMessages = useCallback(async () => {
    const items = await getConversationMessages(conversationId);
    setMessages(items);
  }, [conversationId]);

  useEffect(() => {
    if (authLoading || !userId) return undefined;
    let active = true;
    const load = async () => {
      try {
        const items = await getConversationMessages(conversationId);
        if (active) setMessages(items);
        await markConversationRead(conversationId, userId);
      } catch (loadError) {
        if (active) setError(loadError.message || 'Impossible de charger cette conversation.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();

    const channel = supabase
      .channel(`conversation-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => {
          loadMessages().catch((loadError) => {
            if (active) setError(loadError.message || 'Impossible d’actualiser les messages.');
          });
        }
      )
      .subscribe((status) => {
        if (active && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
          setError('La mise à jour en temps réel est momentanément indisponible.');
        }
      });

    return () => {
      active = false;
      supabase.removeChannel(channel)
        .then((status) => {
          if (status !== 'ok') {
            console.warn('Impossible de fermer le canal de conversation.', status);
          }
        })
        .catch((cleanupError) => {
          console.warn('Impossible de fermer le canal de conversation.', cleanupError);
        });
    };
  }, [authLoading, conversationId, loadMessages, userId]);

  const submitMessage = async () => {
    if (!user || !draft.trim()) return;
    setSending(true);
    try {
      await sendMessage(conversationId, draft);
      setDraft('');
      await loadMessages();
    } catch (sendError) {
      setError(sendError.message || 'Impossible d’envoyer le message.');
    } finally {
      setSending(false);
    }
  };

  if (authLoading) return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  if (!user) {
    return (
      <Redirect
        href={{
          pathname: '/(auth)/login',
          params: { returnTo: `/conversation/${conversationId}` },
        }}
      />
    );
  }

  return (
    <Screen scroll={false} contentStyle={styles.content}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <PageHeading title="Conversation" subtitle="Échangez au sujet de l’annonce." back />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <ScrollView contentContainerStyle={styles.messages}>
            {messages.map((message) => (
              <Text
                key={message.id}
                style={message.sender_id === user.id ? styles.sent : styles.received}
              >
                {message.content}
              </Text>
            ))}
            {!messages.length ? <Text style={styles.empty}>Aucun message. Envoyez le premier.</Text> : null}
          </ScrollView>
        )}
        <View style={styles.composer}>
          <AppTextInput
            placeholder="Écrire un message…"
            value={draft}
            onChangeText={setDraft}
            maxLength={4000}
            returnKeyType="send"
            onSubmitEditing={submitMessage}
          />
          <AppButton title="Envoyer" onPress={submitMessage} loading={sending} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  keyboard: {
    flex: 1,
  },
  messages: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    gap: 12,
    paddingVertical: 20,
  },
  composer: {
    gap: 8,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
  empty: {
    alignSelf: 'center',
    color: colors.muted,
  },
  received: {
    alignSelf: 'flex-start',
    maxWidth: '84%',
    padding: 14,
    borderRadius: 18,
    borderBottomLeftRadius: 5,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  sent: {
    alignSelf: 'flex-end',
    maxWidth: '84%',
    padding: 14,
    borderRadius: 18,
    borderBottomRightRadius: 5,
    backgroundColor: colors.primary,
    color: colors.surface,
    fontSize: 14,
    lineHeight: 20,
  },
});
