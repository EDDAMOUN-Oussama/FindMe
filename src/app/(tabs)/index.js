import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { AppTextInput } from '../../components/common/AppTextInput';
import { CategoryChip } from '../../components/common/CategoryChip';
import { ListingCard } from '../../components/common/ListingCard';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { SectionTitle } from '../../components/common/SectionTitle';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { getListings } from '../../services/listingService';
import { checkModeratorAccess } from '../../services/moderatorService';

const categories = ['Tout', 'Électronique', 'Bagages', 'Vêtements', 'Clés'];
const statuses = ['Tout', 'Perdu', 'Retrouvé'];

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const userId = user?.id;
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tout');
  const [selectedStatus, setSelectedStatus] = useState('Tout');
  const [listings, setListings] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');
  const [moderator, setModerator] = useState(false);
  const [moderatorError, setModeratorError] = useState('');

  useEffect(() => {
    let active = true;
    if (!userId) {
      return () => {
        active = false;
      };
    }

    checkModeratorAccess()
      .then((allowed) => {
        if (active) {
          setModerator(allowed);
          setModeratorError('');
        }
      })
      .catch((roleError) => {
        if (active) {
          setModerator(false);
          setModeratorError(roleError.message || 'Impossible de vérifier le rôle modérateur.');
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const results = await getListings({
          search,
          category: selectedCategory,
          status: selectedStatus === 'Tout' ? null : selectedStatus,
          page: 0,
        });
        if (active) {
          setListings(results);
          setPage(0);
          setHasMore(results.length === 20);
        }
      } catch (fetchError) {
        if (active) setError(fetchError.message || 'Impossible de charger les annonces.');
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, selectedCategory, selectedStatus]);

  const loadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    setError('');
    try {
      const results = await getListings({
        search,
        category: selectedCategory,
        status: selectedStatus === 'Tout' ? null : selectedStatus,
        page: nextPage,
      });
      setListings((current) => [...current, ...results]);
      setPage(nextPage);
      setHasMore(results.length === 20);
    } catch (fetchError) {
      setError(fetchError.message || 'Impossible de charger plus d’annonces.');
    } finally {
      setLoadingMore(false);
    }
  };

  const logout = async () => {
    try {
      const { error: logoutError } = await signOut();
      if (logoutError) Alert.alert('Déconnexion impossible', logoutError.message);
    } catch (logoutError) {
      Alert.alert('Déconnexion impossible', logoutError.message || 'Une erreur est survenue.');
    }
  };

  return (
    <Screen>
      <PageHeading
        title="Trouvez vos objets"
        subtitle="La communauté vous aide à les retrouver."
        action={
          <View style={styles.headerActions}>
            {user && moderator ? (
              <Pressable accessibilityRole="button" onPress={() => router.push('/moderator')}>
                <Text style={styles.logout}>Modération</Text>
              </Pressable>
            ) : null}
            {user ? (
              <Pressable accessibilityRole="button" onPress={logout} hitSlop={8}>
                <Text style={styles.logout}>Quitter</Text>
              </Pressable>
            ) : (
              <Link href="/(auth)/login" style={styles.logout}>Connexion</Link>
            )}
          </View>
        }
      />
      {user && moderatorError ? <Text style={styles.error}>{moderatorError}</Text> : null}
      <AppTextInput
        placeholder="Rechercher un objet ou un lieu"
        value={search}
        onChangeText={setSearch}
      />
      <View style={styles.location}>
        <View style={styles.locationDot} />
        <Text style={styles.locationText}>Annonces publiques FindMe</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
        {categories.map((category) => (
          <CategoryChip
            key={category}
            label={category}
            selected={category === selectedCategory}
            onPress={() => setSelectedCategory(category)}
          />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
        {statuses.map((status) => (
          <CategoryChip
            key={status}
            label={status}
            selected={status === selectedStatus}
            onPress={() => setSelectedStatus(status)}
          />
        ))}
      </ScrollView>
      <SectionTitle title="Annonces récentes" />
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Erreur de chargement</Text>
          <Text style={styles.emptyText}>{error}</Text>
        </View>
      ) : listings.length > 0 ? (
        <View style={styles.list}>
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              {...listing}
              location={`${listing.location} · ${listing.date}`}
              onPress={() => router.push(`/listing/${listing.id}`)}
            />
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Aucune annonce trouvée</Text>
          <Text style={styles.emptyText}>Essayez une autre recherche ou catégorie.</Text>
        </View>
      )}
      {!loading && !error && listings.length > 0 && hasMore ? (
        <AppButton
          title="Afficher plus"
          variant="secondary"
          onPress={loadMore}
          loading={loadingMore}
        />
      ) : null}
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
  categories: {
    gap: 8,
    paddingVertical: 2,
  },
  list: {
    gap: 12,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 6,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
  },
  logout: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
  },
});
