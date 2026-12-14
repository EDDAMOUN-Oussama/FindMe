import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { CategoryChip } from '../../components/common/CategoryChip';
import { AuthGate } from '../../components/common/AuthGate';
import { ListingCard } from '../../components/common/ListingCard';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { getListings } from '../../services/listingService';

export default function AnnouncementsScreen() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [selectedFilter, setSelectedFilter] = useState('Toutes');
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading || !userId) return undefined;

    let active = true;
    getListings({ ownerId: userId, page: 0, includeResolved: true })
      .then((items) => {
        if (active) setMyListings(items);
      })
      .catch((fetchError) => {
        if (active) setError(fetchError.message || 'Impossible de charger vos annonces.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, userId]);

  const filteredListings = myListings.filter((listing) => (
    selectedFilter === 'Toutes' ||
    (selectedFilter === 'Perdues' && listing.status === 'Perdu') ||
    (selectedFilter === 'Retrouvées' && listing.status === 'Retrouvé')
  ));

  if (authLoading) {
    return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  }
  if (!user) {
    return (
      <AuthGate
        title="Mes annonces"
        description="Connectez-vous pour gérer vos annonces."
        returnTo="/(tabs)/announcements"
      />
    );
  }

  return (
    <Screen>
      <PageHeading title="Mes annonces" subtitle="Suivez les objets que vous avez signalés." />
      <View style={styles.filters}>
        {['Toutes', 'Perdues', 'Retrouvées'].map((filter) => (
          <CategoryChip
            key={filter}
            label={filter}
            selected={filter === selectedFilter}
            onPress={() => setSelectedFilter(filter)}
          />
        ))}
      </View>
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {!loading && error ? <Text style={styles.message}>{error}</Text> : null}
      {!loading && !error && !filteredListings.length ? (
        <Text style={styles.message}>Aucune annonce dans cette catégorie.</Text>
      ) : null}
      {!loading && !error ? (
        <View style={styles.list}>
          {filteredListings.map((listing) => (
            <ListingCard
              key={listing.id}
              {...listing}
              status={listing.is_resolved ? 'Restituée' : listing.status}
              location={`${listing.location} · ${listing.date}`}
              onPress={() => router.push(`/listing/${listing.id}`)}
            />
          ))}
        </View>
      ) : null}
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
  message: {
    color: colors.muted,
    textAlign: 'center',
  },
});
