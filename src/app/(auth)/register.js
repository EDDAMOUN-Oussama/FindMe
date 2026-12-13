import { Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { AppTextInput } from '../../components/common/AppTextInput';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';

export default function RegisterScreen() {
  return (
    <Screen>
      <PageHeading title="Créer un compte" subtitle="Rejoignez la communauté FindMe" back />
      <View style={styles.form}>
        <AppTextInput label="Nom complet" placeholder="Votre nom" />
        <AppTextInput
          autoCapitalize="none"
          keyboardType="email-address"
          label="Adresse e-mail"
          placeholder="nom@exemple.com"
        />
        <AppTextInput
          autoCapitalize="none"
          label="Mot de passe"
          placeholder="Au moins 8 caractères"
          secureTextEntry
        />
        <AppButton title="Créer mon compte" onPress={() => router.replace('/(tabs)')} />
      </View>
      <Text style={styles.footer}>
        Déjà inscrit ? <Link href="/(auth)/login" style={styles.link}>Se connecter</Link>
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 18,
    padding: 20,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
  footer: {
    color: colors.muted,
    textAlign: 'center',
  },
  link: {
    color: colors.primary,
    fontWeight: '700',
  },
});
