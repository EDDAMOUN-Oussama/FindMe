import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { CategoryChip } from '../../components/common/CategoryChip';
import { ListingCard } from '../../components/common/ListingCard';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';

const myListings = [
  { id: '3', title: 'Portefeuille marron', category: 'Accessoires', location: 'Cafétéria · hier', status: 'Perdu' },
  { id: '4', title: 'Clés avec porte-clés bleu', category: 'Clés', location: 'Campus nord · 12 juin', status: 'Retrouvé' },
];

export default function AnnouncementsScreen() {
  return (
    <Screen>
      <PageHeading title="Mes annonces" subtitle="Suivez les objets que vous avez signalés." />
      <View style={styles.filters}>
        <CategoryChip label="Toutes" selected />
        <CategoryChip label="Perdues" />
        <CategoryChip label="Retrouvées" />
      </View>
      <View style={styles.list}>
        {myListings.map((listing) => (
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
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  list: {
    gap: 12,
  },
});
