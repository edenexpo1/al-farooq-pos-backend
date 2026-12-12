import { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter, Redirect } from 'expo-router';
import { Fonts, Radius, Shadows, DarkColors, LightColors } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { useThemeStore } from '../store/themeStore';
import { BottomNav } from '../components/bottom-nav';

export default function HomeScreen() {
  const router = useRouter();
  const { token, logout } = useAuthStore();
  const { orders, inventory, loading, loadState } = useAppStore();
  const { isDark, toggle } = useThemeStore();
  const C = isDark ? DarkColors : LightColors;

  if (!token) return <Redirect href="/login" />;

  useEffect(() => {
    if (token) loadState(token);
  }, [token]);

  const today = new Date().toDateString();
  const todayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === today);
  const todaySales = todayOrders.filter(o => o.payment === 'Paid').reduce((s, o) => s + o.total, 0);
  const unpaidTotal = orders.filter(o => o.payment !== 'Paid').reduce((s, o) => s + o.total, 0);
  const lowStock = inventory.filter(i => i.quantity <= i.reorderLevel).length;
  const activeOrders = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled' && o.payment !== 'Paid');

  const money = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN');

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: C.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: C.card, borderBottomColor: C.border }]}>
        <View>
          <Text style={[styles.logo, { color: C.red }]}>Al-Farooq</Text>
          <Text style={[styles.branch, { color: C.muted }]}>Main Branch · Restaurant POS</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={toggle} style={styles.logoutBtn}>
            <Text style={{ fontSize: 20 }}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={[styles.logoutText, { color: C.muted }]}>↪</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={Colors.red} size="large" />
          <Text style={styles.loadingText}>Loading restaurant data…</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Metrics */}
          <View style={styles.metricsGrid}>
            <View style={[styles.metric, styles.metricRed]}>
              <Text style={styles.metricLabel}>Today's Sales</Text>
              <Text style={styles.metricValue}>{money(todaySales)}</Text>
            </View>
            <View style={styles.metric}>
              <Text style={[styles.metricLabel, { color: Colors.muted }]}>Orders Today</Text>
              <Text style={[styles.metricValue, { color: Colors.ink }]}>{todayOrders.length}</Text>
            </View>
            <View style={styles.metric}>
              <Text style={[styles.metricLabel, { color: Colors.muted }]}>Unpaid Bills</Text>
              <Text style={[styles.metricValue, { color: Colors.warning }]}>{money(unpaidTotal)}</Text>
            </View>
            <View style={styles.metric}>
              <Text style={[styles.metricLabel, { color: Colors.muted }]}>Low Stock</Text>
              <Text style={[styles.metricValue, { color: lowStock > 0 ? Colors.red : Colors.success }]}>{lowStock}</Text>
            </View>
          </View>

          {/* POS Actions */}
          <Text style={styles.sectionTitle}>NEW ORDER</Text>
          <View style={styles.posGrid}>
            <TouchableOpacity style={[styles.posCard, styles.posCardRed]} onPress={() => router.push('/tables')} activeOpacity={0.8}>
              <Text style={styles.posEmoji}>🍽️</Text>
              <Text style={styles.posTitle}>Dine In</Text>
              <Text style={styles.posSub}>Table orders</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.posCard, styles.posCardDark]} onPress={() => router.push({ pathname: '/new-order', params: { type: 'takeaway' } })} activeOpacity={0.8}>
              <Text style={styles.posEmoji}>🥡</Text>
              <Text style={[styles.posTitle, { color: Colors.white }]}>Takeaway</Text>
              <Text style={[styles.posSub, { color: 'rgba(255,255,255,0.7)' }]}>Pack & go</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.posCard, styles.posCardOutline]} onPress={() => router.push({ pathname: '/new-order', params: { type: 'delivery' } })} activeOpacity={0.8}>
              <Text style={styles.posEmoji}>🛵</Text>
              <Text style={[styles.posTitle, { color: Colors.ink }]}>Delivery</Text>
              <Text style={[styles.posSub, { color: Colors.muted }]}>Home delivery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.posCard, styles.posCardOutline]} onPress={() => router.push('/closed')} activeOpacity={0.8}>
              <Text style={styles.posEmoji}>📋</Text>
              <Text style={[styles.posTitle, { color: Colors.ink }]}>Closed</Text>
              <Text style={[styles.posSub, { color: Colors.muted }]}>Order history</Text>
            </TouchableOpacity>
          </View>

          {/* Active orders from backend */}
          {activeOrders.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>ACTIVE ORDERS</Text>
              <View style={styles.orderList}>
                {activeOrders.slice(0, 5).map(o => (
                  <View key={o.id} style={styles.orderRow}>
                    <View style={styles.orderInfo}>
                      <Text style={styles.orderId}>#{o.id}</Text>
                      <Text style={styles.orderMeta}>{o.type}{o.table ? ' · ' + o.table : ''}</Text>
                    </View>
                    <View style={styles.orderRight}>
                      <Text style={styles.orderTotal}>{money(o.total)}</Text>
                      <View style={[styles.badge, o.payment === 'Paid' ? styles.badgePaid : styles.badgePending]}>
                        <Text style={styles.badgeText}>{o.payment}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Low stock alerts */}
          {lowStock > 0 && (
            <>
              <Text style={styles.sectionTitle}>STOCK ALERTS</Text>
              <View style={styles.orderList}>
                {inventory.filter(i => i.quantity <= i.reorderLevel).map(i => (
                  <View key={i.id} style={styles.orderRow}>
                    <Text style={styles.orderMeta}>{i.name}</Text>
                    <View style={[styles.badge, styles.badgePending]}>
                      <Text style={styles.badgeText}>{i.quantity} {i.unit} left</Text>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}

          <View style={{ height: 20 }} />
        </ScrollView>
      )}

      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  logo: { fontFamily: Fonts.bold, fontSize: 20, color: Colors.red },
  branch: { fontFamily: Fonts.regular, fontSize: 11, color: Colors.muted, marginTop: 1 },
  logoutBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  logoutText: { fontSize: 20, color: Colors.muted },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.muted },
  scroll: { padding: 16, gap: 8 },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  metric: {
    flex: 1, minWidth: '45%', backgroundColor: Colors.white,
    borderRadius: Radius.lg, padding: 14, ...Shadows.sm,
  },
  metricRed: { backgroundColor: Colors.red },
  metricLabel: { fontFamily: Fonts.regular, fontSize: 11, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  metricValue: { fontFamily: Fonts.bold, fontSize: 20, color: Colors.white },
  sectionTitle: {
    fontFamily: Fonts.semiBold, fontSize: 11, color: Colors.muted,
    letterSpacing: 1, marginTop: 8, marginBottom: 6,
  },
  posGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  posCard: {
    width: '47%', aspectRatio: 1.2, borderRadius: Radius.lg,
    padding: 16, justifyContent: 'flex-end', ...Shadows.sm,
  },
  posCardRed: { backgroundColor: Colors.red },
  posCardDark: { backgroundColor: Colors.ink },
  posCardOutline: { backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border },
  posEmoji: { fontSize: 28, marginBottom: 6 },
  posTitle: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.white },
  posSub: { fontFamily: Fonts.regular, fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  orderList: { backgroundColor: Colors.white, borderRadius: Radius.lg, ...Shadows.sm, marginBottom: 8 },
  orderRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  orderInfo: { flex: 1 },
  orderId: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.ink },
  orderMeta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted, marginTop: 2 },
  orderRight: { alignItems: 'flex-end', gap: 4 },
  orderTotal: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.ink },
  badge: { borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  badgePaid: { backgroundColor: Colors.successBg },
  badgePending: { backgroundColor: Colors.warningBg },
  badgeText: { fontFamily: Fonts.medium, fontSize: 10, color: Colors.ink },
});
