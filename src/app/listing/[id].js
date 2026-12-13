import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams();

  return (
    <Screen>
      <PageHeading title="Détail de l’annonce" back />
      <View style={styles.image} />
      <View style={styles.details}>
        <Text style={styles.category}>Bagages · {id === '2' ? 'Retrouvé' : 'Perdu'}</Text>
        <Text style={styles.title}>Sac à dos noir</Text>
        <Text style={styles.location}>Bibliothèque centrale · Aujourd’hui</Text>
        <Text style={styles.description}>
          Sac à dos noir aperçu près de la bibliothèque. Contactez l’auteur de l’annonce si vous avez des informations.
        </Text>
      </View>
      <AppButton title="Envoyer un message" onPress={() => router.push(`/conversation/${id}`)} />
      <AppButton
        title="Signaler cette annonce"
        onPress={() => router.push('/moderation')}
        variant="secondary"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: {
    height: 220,
    borderRadius: 22,
    backgroundColor: colors.paleBlue,
  },
  details: {
    gap: 10,
    padding: 18,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  category: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  location: {
    color: colors.muted,
    fontSize: 13,
  },
  description: {
    marginTop: 4,
    color: colors.text,
    fontSize: 14,
    lineHeight: 22,
  },
});
