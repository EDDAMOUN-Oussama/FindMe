import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function AuthCallbackScreen() {
  const { user, loading, initializationError } = useAuth();

  useEffect(() => {
    if (!loading && user) router.replace('/(tabs)');
  }, [loading, user]);

  return (
    <Screen>
      <View style={styles.content}>
        {loading ? <ActivityIndicator color={colors.primary} /> : null}
        <Text style={styles.message}>
          {initializationError
            ? `La vérification a échoué : ${initializationError}`
            : user
              ? 'Adresse vérifiée. Redirection…'
              : 'Vérification de votre lien…'}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  message: {
    color: colors.text,
    textAlign: 'center',
  },
});
