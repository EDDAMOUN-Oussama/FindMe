import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { AuthGate } from '../../components/common/AuthGate';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { getMyConversations } from '../../services/messageService';

export default function MessagesScreen() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading || !userId) return undefined;

    let active = true;
    getMyConversations(userId)
      .then((items) => {
        if (active) setConversations(items);
      })
      .catch((fetchError) => {
        if (active) setError(fetchError.message || 'Impossible de charger vos conversations.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, userId]);

  if (authLoading) {
    return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  }
  if (!user) {
    return (
      <AuthGate
        title="Messages"
        description="Connectez-vous pour accéder à vos conversations."
        returnTo="/(tabs)/messages"
      />
    );
  }

  return (
    <Screen>
      <PageHeading title="Messages" subtitle="Échangez au sujet de vos annonces." />
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {!loading && error ? <Text style={styles.feedback}>{error}</Text> : null}
      {!loading && !error && !conversations.length ? (
        <Text style={styles.feedback}>Vos conversations apparaîtront ici.</Text>
      ) : null}
      <View style={styles.list}>
        {!loading && !error && conversations.map((conversation) => (
          <Pressable
            key={conversation.id}
            accessibilityRole="button"
            onPress={() => router.push(`/conversation/${conversation.id}`)}
            style={styles.conversation}
          >
            <View style={styles.avatar}><Text style={styles.avatarText}>{conversation.otherName[0]}</Text></View>
            <View style={styles.copy}>
              <Text style={styles.name}>{conversation.otherName}</Text>
              <Text numberOfLines={1} style={styles.preview}>
                {conversation.listings?.title || 'Annonce FindMe'}
              </Text>
            </View>
            <Text style={styles.time}>
              {conversation.updated_at
                ? new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' }).format(new Date(conversation.updated_at))
                : ''}
            </Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  conversation: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  avatar: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: colors.paleBlue,
  },
  avatarText: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '800',
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  name: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  preview: {
    color: colors.muted,
    fontSize: 13,
  },
  time: {
    alignSelf: 'flex-start',
    color: colors.muted,
    fontSize: 11,
  },
  feedback: {
    color: colors.muted,
    textAlign: 'center',
  },
});
