import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppButton } from '../components/common/AppButton';
import { AuthGate } from '../components/common/AuthGate';
import { CategoryChip } from '../components/common/CategoryChip';
import { AppTextInput } from '../components/common/AppTextInput';
import { PageHeading } from '../components/common/PageHeading';
import { Screen } from '../components/common/Screen';
import { colors } from '../constants/theme';
import { createReport } from '../services/reportService';
import { useAuth } from '../context/AuthContext';

const reasons = ['Contenu inapproprié', 'Fausse annonce', 'Autre'];

export default function ModerationScreen() {
  const { user, loading: authLoading } = useAuth();
  const { listingId } = useLocalSearchParams();
  const id = Array.isArray(listingId) ? listingId[0] : listingId;
  const [reason, setReason] = useState(reasons[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!user) return;
    if (!id) {
      Alert.alert('Annonce manquante', 'Revenez au détail de l’annonce et réessayez.');
      return;
    }
    setSubmitting(true);
    try {
      await createReport({ listingId: id, reason, details });
      Alert.alert('Signalement envoyé', 'Merci de nous aider à garder FindMe fiable.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Envoi impossible', error.message || 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return <Screen><Text style={styles.label}>Chargement de votre session…</Text></Screen>;
  }
  if (!user) {
    return (
      <AuthGate
        title="Signaler une annonce"
        description="La création d’un signalement nécessite un compte."
        returnTo={id ? `/moderation?listingId=${encodeURIComponent(id)}` : '/(tabs)'}
      />
    );
  }

  return (
    <Screen>
      <PageHeading title="Signaler une annonce" subtitle="Aidez-nous à garder FindMe fiable." back />
      <View style={styles.form}>
        <Text style={styles.label}>Motif du signalement</Text>
        <View style={styles.reasons}>
          {reasons.map((option) => (
            <CategoryChip
              key={option}
              label={option}
              selected={option === reason}
              onPress={() => setReason(option)}
            />
          ))}
        </View>
        <AppTextInput
          label="Précisions (facultatif)"
          multiline
          placeholder="Expliquez-nous le problème…"
          value={details}
          onChangeText={setDetails}
          maxLength={1000}
        />
        <AppButton
          title="Envoyer le signalement"
          onPress={submit}
          loading={submitting}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 18,
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  reasons: {
    gap: 8,
  },
});
