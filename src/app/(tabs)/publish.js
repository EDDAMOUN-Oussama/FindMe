import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../components/common/AppButton';
import { AppTextInput } from '../../components/common/AppTextInput';
import { AuthGate } from '../../components/common/AuthGate';
import { CategoryChip } from '../../components/common/CategoryChip';
import { PageHeading } from '../../components/common/PageHeading';
import { Screen } from '../../components/common/Screen';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { createListing } from '../../services/listingService';

const categories = ['Électronique', 'Bagages', 'Vêtements', 'Clés', 'Autre'];

export default function PublishScreen() {
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState('Perdu');
  const [category, setCategory] = useState(categories[0]);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const choosePhoto = (asset) => {
    const mimeType = asset.mimeType || 'image/jpeg';
    const maxSize = 5 * 1024 * 1024;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
      Alert.alert('Format non accepté', 'Choisissez une image JPEG, PNG ou WebP.');
      return;
    }
    if (asset.fileSize && asset.fileSize > maxSize) {
      Alert.alert('Photo trop volumineuse', 'La taille maximale autorisée est de 5 Mo.');
      return;
    }
    setPhoto({ uri: asset.uri, mimeType, fileSize: asset.fileSize });
  };

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Autorisation requise', 'Accordez l’accès à vos photos pour ajouter une image.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) choosePhoto(result.assets[0]);
    } catch (error) {
      Alert.alert('Galerie indisponible', error.message || 'Impossible d’ouvrir vos photos.');
    }
  };

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Autorisation requise', 'Autorisez la caméra pour prendre une photo.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) choosePhoto(result.assets[0]);
    } catch (error) {
      Alert.alert('Caméra indisponible', error.message || 'Impossible d’ouvrir la caméra.');
    }
  };

  const publish = async () => {
    if (!user) return;
    setSubmitting(true);
    try {
      const listing = await createListing({
        title,
        category,
        location,
        status,
        description,
        photo,
        userId: user.id,
      });
      setTitle('');
      setLocation('');
      setDescription('');
      setPhoto(null);
      setStatus('Perdu');
      setCategory(categories[0]);
      Alert.alert('Annonce publiée', 'Votre annonce est maintenant visible.', [
        { text: 'Voir l’annonce', onPress: () => router.replace(`/listing/${listing.id}`) },
      ]);
    } catch (error) {
      Alert.alert('Publication impossible', error.message || 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return <Screen><Text style={styles.notice}>Chargement de votre session…</Text></Screen>;
  }
  if (!user) {
    return (
      <AuthGate
        title="Publier une annonce"
        description="La publication est réservée aux membres."
        returnTo="/(tabs)/publish"
      />
    );
  }

  return (
    <Screen>
      <PageHeading title="Publier une annonce" subtitle="Aidez quelqu’un à retrouver son objet." />
      <View style={styles.field}>
        <Text style={styles.label}>Type d’annonce *</Text>
        <View style={styles.chips}>
          {['Perdu', 'Retrouvé'].map((option) => (
            <CategoryChip
              key={option}
              label={option}
              selected={option === status}
              onPress={() => setStatus(option)}
            />
          ))}
        </View>
      </View>
      {photo ? (
        <Pressable accessibilityRole="button" onPress={pickImage}>
          <Image source={{ uri: photo.uri }} style={styles.photoPreview} />
        </Pressable>
      ) : (
        <View style={styles.photoBox}>
          <Text style={styles.photoTitle}>Ajouter une photo *</Text>
          <Text style={styles.photoHint}>Une photo claire facilite les recherches.</Text>
        </View>
      )}
      <View style={styles.photoActions}>
        <Pressable accessibilityRole="button" onPress={pickImage} style={styles.photoButton}>
          <Text style={styles.photoButtonText}>Galerie</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={takePhoto} style={styles.photoButton}>
          <Text style={styles.photoButtonText}>Prendre une photo</Text>
        </Pressable>
      </View>
      <AppTextInput
        label="Titre de l’annonce"
        placeholder="Ex. : Sac à dos noir"
        value={title}
        onChangeText={setTitle}
        maxLength={120}
      />
      <View style={styles.field}>
        <Text style={styles.label}>Catégorie *</Text>
        <View style={styles.chips}>
          {categories.map((option) => (
            <CategoryChip
              key={option}
              label={option}
              selected={option === category}
              onPress={() => setCategory(option)}
            />
          ))}
        </View>
      </View>
      <AppTextInput
        label="Lieu *"
        placeholder="Ex. : Amphi A"
        value={location}
        onChangeText={setLocation}
        maxLength={200}
      />
      <AppTextInput
        label="Description"
        multiline
        placeholder="Décrivez l’objet et les circonstances…"
        value={description}
        onChangeText={setDescription}
        maxLength={2000}
      />
      <AppButton title="Publier" onPress={publish} loading={submitting} />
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
  photoPreview: {
    width: '100%',
    height: 220,
    borderRadius: 18,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
  },
  photoButton: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.paleBlue,
  },
  photoButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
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
