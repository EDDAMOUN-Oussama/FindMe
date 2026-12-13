import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppTextInput } from '../../components/common/AppTextInput';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams();

  return (
    <Screen contentStyle={styles.content}>
      <PageHeading title="Yassine B." subtitle={`Conversation liée à l’annonce #${id}`} back />
      <View style={styles.messages}>
        <Text style={styles.received}>Bonjour, je pense avoir retrouvé votre sac près de la bibliothèque.</Text>
        <Text style={styles.sent}>Merci beaucoup ! Pouvez-vous me préciser où vous l’avez déposé ?</Text>
      </View>
      <AppTextInput placeholder="Écrire un message…" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
  },
  messages: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: 12,
    paddingVertical: 20,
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
