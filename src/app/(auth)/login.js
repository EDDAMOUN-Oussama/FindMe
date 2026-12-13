import { Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { AppTextInput } from '../../components/common/AppTextInput';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';

export default function LoginScreen() {
  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.brand}>
        <View style={styles.logo}><Text style={styles.logoText}>F</Text></View>
        <Text style={styles.title}>FindMe</Text>
        <Text style={styles.subtitle}>Retrouvez ce qui compte.</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.formTitle}>Connexion</Text>
        <AppTextInput
          autoCapitalize="none"
          keyboardType="email-address"
          label="Adresse e-mail"
          placeholder="nom@exemple.com"
        />
        <AppTextInput
          autoCapitalize="none"
          label="Mot de passe"
          placeholder="Votre mot de passe"
          secureTextEntry
        />
        <AppButton title="Se connecter" onPress={() => router.replace('/(tabs)')} />
        <Text style={styles.footer}>
          Pas encore de compte ?{' '}
          <Link href="/(auth)/register" style={styles.link}>S’inscrire</Link>
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
    gap: 36,
  },
  brand: {
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    borderRadius: 19,
    backgroundColor: colors.primary,
  },
  logoText: {
    color: colors.surface,
    fontSize: 34,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
  },
  form: {
    gap: 18,
    padding: 20,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
  formTitle: {
    marginBottom: 2,
    color: colors.text,
    fontSize: 21,
    fontWeight: '800',
  },
  footer: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: 14,
  },
  link: {
    color: colors.primary,
    fontWeight: '700',
  },
});
