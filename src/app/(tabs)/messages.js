import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';

const conversations = [
  { id: '1', name: 'Yassine B.', preview: 'Bonjour, je pense avoir retrouvé votre sac.', time: '10:42' },
  { id: '2', name: 'Amira K.', preview: 'Merci pour votre réponse !', time: 'Hier' },
];

export default function MessagesScreen() {
  return (
    <Screen>
      <PageHeading title="Messages" subtitle="Échangez au sujet de vos annonces." />
      <View style={styles.list}>
        {conversations.map((conversation) => (
          <Pressable
            key={conversation.id}
            accessibilityRole="button"
            onPress={() => router.push(`/conversation/${conversation.id}`)}
            style={styles.conversation}
          >
            <View style={styles.avatar}><Text style={styles.avatarText}>{conversation.name[0]}</Text></View>
            <View style={styles.copy}>
              <Text style={styles.name}>{conversation.name}</Text>
              <Text numberOfLines={1} style={styles.preview}>{conversation.preview}</Text>
            </View>
            <Text style={styles.time}>{conversation.time}</Text>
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
});
