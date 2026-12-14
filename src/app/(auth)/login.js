import { Link, Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { AppTextInput } from '../../components/common/AppTextInput';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { signIn } from '../../services/authService';

export default function LoginScreen() {
  const { user, loading } = useAuth();
  const { returnTo: requestedReturnTo } = useLocalSearchParams();
  const returnTo = getSafeReturnTo(requestedReturnTo);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Redirect href={returnTo} />;

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Informations manquantes', 'Saisissez votre adresse e-mail et votre mot de passe.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      router.replace(returnTo);
    } catch (error) {
      Alert.alert('Connexion impossible', error.message || 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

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
          value={email}
          onChangeText={setEmail}
          autoComplete="email"
          textContentType="emailAddress"
        />
        <AppTextInput
          autoCapitalize="none"
          label="Mot de passe"
          placeholder="Votre mot de passe"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <AppButton title="Se connecter" onPress={submit} loading={submitting} />
        <Text style={styles.footer}>
          Pas encore de compte ?{' '}
          <Link
            href={{ pathname: '/(auth)/register', params: { returnTo } }}
            style={styles.link}
          >
            S’inscrire
          </Link>
        </Text>
      </View>
    </Screen>
  );
}

function getSafeReturnTo(value) {
  const path = Array.isArray(value) ? value[0] : value;
  if (
    typeof path === 'string' &&
    path.startsWith('/') &&
    !path.startsWith('//') &&
    !path.includes('\\')
  ) {
    return path;
  }
  return '/(tabs)';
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
