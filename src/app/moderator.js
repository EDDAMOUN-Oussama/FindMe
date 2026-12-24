import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/common/AppButton';
import { AuthGate } from '../components/common/AuthGate';
import { PageHeading } from '../components/common/PageHeading';
import { Screen } from '../components/common/Screen';
import { colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import {
  checkModeratorAccess,
  getReports,
  removeReportedListing,
  updateReportStatus,
} from '../services/moderatorService';

export default function ModeratorScreen() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [allowed, setAllowed] = useState(false);
  const [roleCheckedUserId, setRoleCheckedUserId] = useState(null);
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);
  const [confirmRemovalId, setConfirmRemovalId] = useState(null);

  const loadReports = useCallback(async () => {
    setLoadingReports(true);
    setError('');
    try {
      setReports(await getReports());
    } catch (loadError) {
      setError(loadError.message || 'Impossible de charger les signalements.');
    } finally {
      setLoadingReports(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (authLoading || !userId) return undefined;
    checkModeratorAccess()
      .then((result) => {
        if (active) {
          setAllowed(result);
          if (result) void loadReports();
        }
      })
      .catch((roleError) => {
        if (active) {
          setAllowed(false);
          setError(roleError.message || 'Impossible de vérifier votre rôle.');
        }
      })
      .finally(() => {
        if (active) setRoleCheckedUserId(userId);
      });

    return () => {
      active = false;
    };
  }, [authLoading, loadReports, userId]);

  const changeReportStatus = async (reportId, status) => {
    setActionId(reportId);
    setError('');
    try {
      await updateReportStatus(reportId, status);
      await loadReports();
    } catch (actionError) {
      setError(actionError.message || 'Impossible de mettre à jour le signalement.');
    } finally {
      setActionId(null);
    }
  };

  const removeListing = async (listingId) => {
    setActionId(listingId);
    setError('');
    try {
      await removeReportedListing(listingId);
      setConfirmRemovalId(null);
      await loadReports();
    } catch (actionError) {
      setError(actionError.message || 'Impossible de retirer l’annonce.');
    } finally {
      setActionId(null);
    }
  };

  if (authLoading) return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  if (!user) {
    return (
      <AuthGate
        title="Modération"
        description="Connectez-vous avec un compte modérateur."
        returnTo="/moderator"
      />
    );
  }
  if (roleCheckedUserId !== userId) {
    return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  }
  if (!allowed) {
    return (
      <Screen>
        <PageHeading title="Accès réservé" subtitle="Ce compte n’a pas le rôle modérateur." back />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeading title="Modération" subtitle="Examinez les signalements reçus." back />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loadingReports ? <ActivityIndicator color={colors.primary} /> : null}
      {!loadingReports && !error && !reports.length ? (
        <Text style={styles.empty}>Aucun signalement pour le moment.</Text>
      ) : null}
      {!loadingReports ? reports.map((report) => {
        const listing = report.listings;
        const title = listing?.title || 'Annonce indisponible';
        const isConfirmingRemoval = confirmRemovalId === report.id;

        return (
          <View key={report.id} style={styles.card}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.meta}>Motif : {report.reason} · {report.status}</Text>
            {report.details ? <Text style={styles.details}>{report.details}</Text> : null}
            <Text style={styles.meta}>
              Reçu le {new Date(report.created_at).toLocaleDateString('fr-FR')}
            </Text>
            {report.status === 'pending' ? (
              <View style={styles.actions}>
                <AppButton
                  title="Traité"
                  variant="secondary"
                  loading={actionId === report.id}
                  onPress={() => changeReportStatus(report.id, 'reviewed')}
                />
                <AppButton
                  title="Rejeter"
                  variant="secondary"
                  loading={actionId === report.id}
                  onPress={() => changeReportStatus(report.id, 'rejected')}
                />
              </View>
            ) : null}
            {listing && !listing.deleted_at ? (
              isConfirmingRemoval ? (
                <View style={styles.actions}>
                  <AppButton
                    title="Confirmer le retrait"
                    loading={actionId === listing.id}
                    onPress={() => removeListing(listing.id)}
                  />
                  <AppButton
                    title="Annuler"
                    variant="secondary"
                    onPress={() => setConfirmRemovalId(null)}
                  />
                </View>
              ) : (
                <AppButton
                  title="Retirer l’annonce"
                  variant="secondary"
                  onPress={() => setConfirmRemovalId(report.id)}
                />
              )
            ) : (
              <Text style={styles.removed}>Annonce déjà retirée ou indisponible.</Text>
            )}
          </View>
        );
      }) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
  },
  details: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    gap: 8,
  },
  error: {
    color: colors.danger,
  },
  empty: {
    color: colors.muted,
    textAlign: 'center',
  },
  removed: {
    color: colors.success,
    fontSize: 13,
  },
});
