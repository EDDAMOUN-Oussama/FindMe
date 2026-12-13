import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';

export function TabIcon({ name, color, focused }) {
  if (name === 'publish') {
    return (
      <View style={styles.publish}>
        <Text style={styles.plus}>+</Text>
      </View>
    );
  }

  if (name === 'home') {
    return (
      <View style={styles.home}>
        <View style={[styles.roof, { borderBottomColor: color }]} />
        <View style={[styles.house, { borderColor: color }]}>
          <View style={[styles.door, { backgroundColor: color }]} />
        </View>
      </View>
    );
  }

  if (name === 'announcements') {
    return (
      <View style={[styles.list, { borderColor: color }]}>
        <View style={[styles.line, { backgroundColor: color }]} />
        <View style={[styles.line, styles.shortLine, { backgroundColor: color }]} />
      </View>
    );
  }

  return (
    <View style={[styles.message, { borderColor: color, backgroundColor: focused ? colors.paleBlue : 'transparent' }]}>
      <View style={[styles.messageLine, { backgroundColor: color }]} />
      <View style={[styles.messageLine, styles.messageLineShort, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  home: {
    width: 26,
    height: 26,
    alignItems: 'center',
  },
  roof: {
    width: 0,
    height: 0,
    borderLeftWidth: 11,
    borderRightWidth: 11,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  house: {
    width: 17,
    height: 13,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: -1,
    borderWidth: 1.8,
    borderTopWidth: 0,
    borderRadius: 2,
  },
  door: {
    width: 4,
    height: 7,
  },
  publish: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -15,
    borderRadius: 20,
    backgroundColor: colors.accent,
  },
  plus: {
    marginTop: -2,
    color: colors.surface,
    fontSize: 31,
    fontWeight: '400',
    lineHeight: 36,
  },
  list: {
    width: 20,
    height: 22,
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 4,
    borderWidth: 1.8,
    borderRadius: 4,
  },
  line: {
    height: 1.5,
  },
  shortLine: {
    width: '70%',
  },
  message: {
    width: 22,
    height: 18,
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 4,
    borderWidth: 1.8,
    borderRadius: 6,
  },
  messageLine: {
    height: 1.5,
  },
  messageLineShort: {
    width: '65%',
  },
});
