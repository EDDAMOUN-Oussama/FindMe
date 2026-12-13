import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { AppTextInput } from '../../components/common/AppTextInput';
import { CategoryChip } from '../../components/common/CategoryChip';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';

const categories = ['Électronique', 'Bagages', 'Vêtements', 'Clés', 'Autre'];

export default function PublishScreen() {
  return (
    <Screen>
      <PageHeading title="Publier une annonce" subtitle="Aidez quelqu’un à retrouver son objet." />
      <View style={styles.photoBox}>
        <Text style={styles.photoTitle}>Ajouter une photo</Text>
        <Text style={styles.photoHint}>Une photo claire facilite les recherches.</Text>
      </View>
      <AppTextInput label="Titre de l’annonce" placeholder="Ex. : Sac à dos noir" />
      <View style={styles.field}>
        <Text style={styles.label}>Catégorie *</Text>
        <View style={styles.chips}>
          {categories.map((category, index) => (
            <CategoryChip key={category} label={category} selected={index === 0} />
          ))}
        </View>
      </View>
      <AppTextInput label="Lieu *" placeholder="Ex. : Amphi A" />
      <AppTextInput label="Description" multiline placeholder="Décrivez l’objet et les circonstances…" />
      <AppButton
        title="Publier"
        onPress={() => Alert.alert('Publication à venir', 'La création d’annonce sera activée prochainement.')}
      />
      <Text style={styles.notice}>Ne publiez pas de documents d’identité ni d’informations personnelles.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photoBox: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  photoTitle: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  photoHint: {
    color: colors.muted,
    fontSize: 12,
  },
  field: {
    gap: 10,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  notice: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});
