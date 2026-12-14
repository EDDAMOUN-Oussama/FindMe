import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';

export function ListingCard({ title, category, location, status, photoUri, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${status}, ${location}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <View style={styles.imageMark} />
        </View>
      )}
      <View style={styles.details}>
        <Text style={styles.category}>{category}</Text>
        <Text numberOfLines={1} style={styles.title}>{title}</Text>
        <Text numberOfLines={1} style={styles.location}>{location}</Text>
      </View>
      <View style={[styles.status, ['Retrouvé', 'Restituée'].includes(status) && styles.foundStatus]}>
        <Text style={[styles.statusText, ['Retrouvé', 'Restituée'].includes(status) && styles.foundStatusText]}>
          {status}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.8,
  },
  imagePlaceholder: {
    width: 72,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.paleBlue,
  },
  image: {
    width: 72,
    height: 76,
    borderRadius: 14,
  },
  imageMark: {
    width: 24,
    height: 30,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 6,
  },
  details: {
    flex: 1,
    gap: 5,
  },
  category: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  location: {
    color: colors.muted,
    fontSize: 12,
  },
  status: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: colors.paleBlue,
  },
  foundStatus: {
    backgroundColor: '#E7F5ED',
  },
  statusText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  foundStatusText: {
    color: colors.success,
  },
});
