import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppTextInput } from '../../components/common/AppTextInput';
import { CategoryChip } from '../../components/common/CategoryChip';
import { ListingCard } from '../../components/common/ListingCard';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { SectionTitle } from '../../components/common/SectionTitle';
import { colors } from '../../constants/theme';

const categories = ['Tout', 'Électronique', 'Bagages', 'Vêtements', 'Clés'];
const listings = [
  { id: '1', title: 'Sac à dos noir', category: 'Bagages', location: 'Bibliothèque centrale', status: 'Perdu' },
  { id: '2', title: 'Écouteurs sans fil', category: 'Électronique', location: 'Amphi A · il y a 2 h', status: 'Retrouvé' },
];

export default function HomeScreen() {
  return (
    <Screen>
      <PageHeading title="Trouvez vos objets" subtitle="La communauté vous aide à les retrouver." />
      <AppTextInput placeholder="Rechercher un objet ou un lieu" />
      <View style={styles.location}>
        <View style={styles.locationDot} />
        <Text style={styles.locationText}>Annonces près de vous</Text>
        <Text style={styles.locationLink}>Modifier</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
        {categories.map((category, index) => (
          <CategoryChip key={category} label={category} selected={index === 0} />
        ))}
      </ScrollView>
      <SectionTitle title="Annonces récentes" />
      <View style={styles.list}>
        {listings.map((listing) => (
          <ListingCard
            key={listing.id}
            {...listing}
            onPress={() => router.push(`/listing/${listing.id}`)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  location: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.paleBlue,
  },
  locationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  locationText: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  locationLink: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  categories: {
    gap: 8,
    paddingVertical: 2,
  },
  list: {
    gap: 12,
  },
});
