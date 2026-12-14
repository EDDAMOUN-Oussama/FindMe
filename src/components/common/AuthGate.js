import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from './AppButton';
import { PageHeading } from './PageHeading';
import { Screen } from './Screen';
import { colors } from '../../constants/theme';

export function AuthGate({ title, description, returnTo }) {
  const signIn = () => {
    router.push({
      pathname: '/(auth)/login',
      params: returnTo ? { returnTo } : {},
    });
  };

  return (
    <Screen>
      <PageHeading title={title} subtitle={description} back />
      <View style={styles.content}>
        <Text style={styles.message}>Connectez-vous ou créez un compte pour continuer.</Text>
        <AppButton title="Se connecter" onPress={signIn} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 14,
    padding: 18,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  message: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
});
