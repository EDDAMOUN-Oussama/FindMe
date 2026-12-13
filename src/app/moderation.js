import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/common/AppButton';
import { CategoryChip } from '../components/common/CategoryChip';
import { AppTextInput } from '../components/common/AppTextInput';
import { PageHeading } from '../components/common/PageHeading';
import { Screen } from '../components/common/Screen';
import { colors } from '../constants/theme';

const reasons = ['Contenu inapproprié', 'Fausse annonce', 'Autre'];

export default function ModerationScreen() {
  return (
    <Screen>
      <PageHeading title="Signaler une annonce" subtitle="Aidez-nous à garder FindMe fiable." back />
      <View style={styles.form}>
        <Text style={styles.label}>Motif du signalement</Text>
        <View style={styles.reasons}>
          {reasons.map((reason, index) => (
            <CategoryChip key={reason} label={reason} selected={index === 0} />
          ))}
        </View>
        <AppTextInput label="Précisions (facultatif)" multiline placeholder="Expliquez-nous le problème…" />
        <AppButton
          title="Envoyer le signalement"
          onPress={() => Alert.alert('Signalement à venir', 'L’envoi de signalement sera activé prochainement.')}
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
