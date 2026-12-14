import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { startConversation } from '../../services/messageService';
import { getListing, updateListing } from '../../services/listingService';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const listingId = Array.isArray(id) ? id[0] : id;
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    let active = true;
    getListing(listingId)
      .then((result) => {
        if (active) setListing(result);
      })
      .catch((fetchError) => {
        if (active) setError(fetchError.message || 'Impossible de charger cette annonce.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [listingId]);

  const messageOwner = async () => {
    if (!user) {
      router.push({
        pathname: '/(auth)/login',
        params: { returnTo: `/listing/${listing.id}` },
      });
      return;
    }

    setSubmitting(true);
    try {
      const conversationId = await startConversation(listing.id);
      router.push(`/conversation/${conversationId}`);
    } catch (requestError) {
      Alert.alert('Conversation impossible', requestError.message || 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  const markAsReturned = async () => {
    if (!user || listing.owner_id !== user.id || listing.is_resolved) return;
    setResolving(true);
    try {
      const updated = await updateListing(listing.id, { is_resolved: true }, user.id);
      setListing(updated);
      Alert.alert('Annonce mise à jour', 'L’objet est marqué comme restitué.');
    } catch (updateError) {
      Alert.alert('Mise à jour impossible', updateError.message || 'Une erreur est survenue.');
    } finally {
      setResolving(false);
    }
  };

  if (loading) {
    return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  }

  if (!listing) {
    return (
      <Screen>
        <PageHeading title="Annonce introuvable" back />
        <Text style={styles.notFound}>
          {error || 'Cette annonce n’existe pas ou n’est plus disponible.'}
        </Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeading title="Détail de l’annonce" back />
      <Image source={{ uri: listing.photo_url }} style={styles.image} />
      <View style={styles.details}>
        <Text style={styles.category}>
          {listing.category} · {listing.status}{listing.is_resolved ? ' · Restituée' : ''}
        </Text>
        <Text style={styles.title}>{listing.title}</Text>
        <Text style={styles.location}>{listing.location} · {listing.date}</Text>
        <Text style={styles.description}>{listing.description}</Text>
      </View>
      {listing.owner_id === user?.id ? (
        listing.is_resolved ? (
          <Text style={styles.resolved}>Cette annonce est marquée comme restituée.</Text>
        ) : (
          <AppButton
            title="Marquer comme restituée"
            onPress={markAsReturned}
            loading={resolving}
            variant="secondary"
          />
        )
      ) : (
        <>
          <AppButton
            title={user ? 'Envoyer un message' : 'Se connecter pour contacter'}
            onPress={messageOwner}
            loading={submitting}
          />
          <AppButton
            title="Signaler cette annonce"
            onPress={() => (
              user
                ? router.push({ pathname: '/moderation', params: { listingId: listing.id } })
                : router.push({
                    pathname: '/(auth)/login',
                    params: {
                      returnTo: `/moderation?listingId=${encodeURIComponent(listing.id)}`,
                    },
                  })
            )}
            variant="secondary"
          />
        </>
      )}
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
  notFound: {
    color: colors.muted,
    fontSize: 14,
  },
  resolved: {
    color: colors.success,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});
