import { Link, Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { AppTextInput } from '../../components/common/AppTextInput';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { signUp } from '../../services/authService';

export default function RegisterScreen() {
  const { user, loading } = useAuth();
  const { returnTo: requestedReturnTo } = useLocalSearchParams();
  const returnTo = getSafeReturnTo(requestedReturnTo);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Redirect href={returnTo} />;

  const submit = async () => {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    if (!cleanName || cleanName.length > 100) {
      Alert.alert('Nom invalide', 'Saisissez votre nom (100 caractères maximum).');
      return;
    }
    const at = cleanEmail.indexOf('@');
    const dot = cleanEmail.indexOf('.', at + 2);
    if (
      /\s/.test(cleanEmail) ||
      at <= 0 ||
      at !== cleanEmail.lastIndexOf('@') ||
      dot === -1 ||
      dot === cleanEmail.length - 1
    ) {
      Alert.alert('Adresse e-mail invalide', 'Vérifiez votre adresse e-mail.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Mot de passe trop court', 'Utilisez au moins 8 caractères.');
      return;
    }

    setSubmitting(true);
    try {
      const { session } = await signUp({ fullName: cleanName, email: cleanEmail, password });
      if (session) {
        router.replace(returnTo);
      } else {
        Alert.alert(
          'Vérifiez votre e-mail',
          'Votre compte a été créé. Suivez le lien reçu par e-mail pour activer votre compte, puis connectez-vous.'
        );
        router.replace({ pathname: '/(auth)/login', params: { returnTo } });
      }
    } catch (error) {
      Alert.alert('Inscription impossible', error.message || 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return null;

  return (
    <Screen>
      <PageHeading title="Créer un compte" subtitle="Rejoignez la communauté FindMe" back />
      <View style={styles.form}>
        <AppTextInput
          label="Nom complet"
          placeholder="Votre nom"
          value={fullName}
          onChangeText={setFullName}
          autoComplete="name"
          textContentType="name"
          maxLength={100}
        />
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
          placeholder="Au moins 8 caractères"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          autoComplete="new-password"
          textContentType="newPassword"
          maxLength={72}
        />
        <AppButton title="Créer mon compte" onPress={submit} loading={submitting} />
      </View>
      <Text style={styles.footer}>
        Déjà inscrit ? (
          <Link
            href={{ pathname: '/(auth)/login', params: { returnTo } }}
            style={styles.link}
          >
            Se connecter
          </Link>
        )
      </Text>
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
