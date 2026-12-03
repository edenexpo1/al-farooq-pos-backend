import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Fonts, Radius, Shadows } from '../theme';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Al-Farooq</Text>
        <Text style={styles.subtitle}>Restaurant POS</Text>
      </View>

      <View style={styles.grid}>
        <TouchableOpacity
          style={[styles.card, styles.cardRed]}
          onPress={() => router.push('/tables')}
          activeOpacity={0.8}
        >
          <Text style={styles.cardEmoji}>🍽️</Text>
          <Text style={styles.cardTitle}>Dine In</Text>
          <Text style={styles.cardDesc}>Table orders</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, styles.cardDark]}
          onPress={() => router.push({ pathname: '/new-order', params: { type: 'takeaway' } })}
          activeOpacity={0.8}
        >
          <Text style={styles.cardEmoji}>🥡</Text>
          <Text style={[styles.cardTitle, { color: Colors.white }]}>Takeaway</Text>
          <Text style={[styles.cardDesc, { color: 'rgba(255,255,255,0.7)' }]}>Pack & go</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, styles.cardOutline]}
          onPress={() => router.push({ pathname: '/new-order', params: { type: 'delivery' } })}
          activeOpacity={0.8}
        >
          <Text style={styles.cardEmoji}>🛵</Text>
          <Text style={styles.cardTitle}>Delivery</Text>
          <Text style={styles.cardDesc}>Home delivery</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, styles.cardOutline]}
          onPress={() => router.push('/closed')}
          activeOpacity={0.8}
        >
          <Text style={styles.cardEmoji}>📋</Text>
          <Text style={styles.cardTitle}>Closed</Text>
          <Text style={styles.cardDesc}>Order history</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    alignItems: 'center',
  },
  logo: {
    fontFamily: Fonts.bold,
    fontSize: 32,
    color: Colors.red,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: Fonts.medium,
    fontSize: 14,
    color: Colors.muted,
    marginTop: 2,
  },
  grid: {
    flex: 1,
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    alignContent: 'flex-start',
  },
  card: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: Radius.lg,
    padding: 20,
    justifyContent: 'flex-end',
    ...Shadows.md,
  },
  cardRed: {
    backgroundColor: Colors.red,
  },
  cardDark: {
    backgroundColor: Colors.ink,
  },
  cardOutline: {
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  cardEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  cardTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 18,
    color: Colors.white,
  },
  cardDesc: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
});
