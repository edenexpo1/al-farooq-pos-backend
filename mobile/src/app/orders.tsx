import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, Alert } from 'react-native';
import { Redirect } from 'expo-router';
import { Colors, Fonts, Radius, Shadows } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { BottomNav } from '../components/bottom-nav';

const FILTERS = ['All', 'Dine-in', 'Takeaway', 'Delivery'];
const STATUSES = ['Received', 'Preparing', 'Ready', 'Served', 'Delivered', 'Cancelled'];

export default function OrdersScreen() {
  const { token } = useAuthStore();
  const { orders, updateOrder } = useAppStore();
  const [filter, setFilter] = useState('All');

  if (!token) return <Redirect href="/login" />;

  const money = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN');

  const filtered = orders.filter(o =>
    filter === 'All' || o.type.toLowerCase() === filter.toLowerCase()
  );

  const handleMarkPaid = (id: string) => {
    Alert.alert('Mark as Paid', 'Mark this order as paid?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Mark Paid', onPress: () => updateOrder(token, id, { payment: 'Paid' }) },
    ]);
  };

  const handleUpdateStatus = (id: string, currentStatus: string) => {
    Alert.alert('Update Status', 'Choose new status:', [
      ...STATUSES.map(s => ({
        text: s,
        onPress: () => updateOrder(token, id, { status: s }),
      })),
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const renderOrder = ({ item: o }: { item: typeof orders[0] }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderId}>#{o.id}</Text>
          <Text style={styles.orderMeta}>
            {o.type}{o.table ? ' · ' + o.table : ''}{o.customer ? ' · ' + o.customer : ''}
          </Text>
        </View>
        <Text style={styles.orderTotal}>{money(o.total)}</Text>
      </View>

      <View style={styles.orderItems}>
        {(o.items || []).map((item, i) => (
          <Text key={i} style={styles.itemText}>
            {item.name} × {item.quantity}
          </Text>
        ))}
      </View>

      <View style={styles.orderFooter}>
        <View style={[styles.badge, o.payment === 'Paid' ? styles.badgePaid : styles.badgePending]}>
          <Text style={styles.badgeText}>{o.payment}</Text>
        </View>
        <View style={[styles.badge, o.status === 'Delivered' ? styles.badgePaid : styles.badgeStatus]}>
          <Text style={styles.badgeText}>{o.status}</Text>
        </View>
        <View style={styles.actions}>
          {o.payment !== 'Paid' && (
            <TouchableOpacity style={styles.actionBtn} onPress={() => handleMarkPaid(o.id)}>
              <Text style={styles.actionBtnText}>Pay</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnOutline]} onPress={() => handleUpdateStatus(o.id, o.status)}>
            <Text style={[styles.actionBtnText, { color: Colors.ink }]}>Status</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Orders</Text>
        <Text style={styles.count}>{filtered.length} orders</Text>
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={o => o.id}
        renderItem={renderOrder}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No orders yet.</Text>
          </View>
        }
      />

      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  title: { fontFamily: Fonts.bold, fontSize: 20, color: Colors.ink },
  count: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.muted },
  filterRow: {
    flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: 8,
  },
  filterBtn: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: Radius.full, backgroundColor: Colors.bg,
    borderWidth: 1, borderColor: Colors.border,
  },
  filterBtnActive: { backgroundColor: Colors.red, borderColor: Colors.red },
  filterText: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink },
  filterTextActive: { color: Colors.white },
  list: { padding: 12, gap: 10 },
  orderCard: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    padding: 14, ...Shadows.sm,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  orderId: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.ink },
  orderMeta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted, marginTop: 2 },
  orderTotal: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.ink },
  orderItems: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 8, marginBottom: 10, gap: 2 },
  itemText: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted },
  orderFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  badge: { borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 3 },
  badgePaid: { backgroundColor: Colors.successBg },
  badgePending: { backgroundColor: Colors.warningBg },
  badgeStatus: { backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.border },
  badgeText: { fontFamily: Fonts.medium, fontSize: 11, color: Colors.ink },
  actions: { flexDirection: 'row', gap: 8, marginLeft: 'auto' },
  actionBtn: {
    backgroundColor: Colors.red, borderRadius: Radius.sm,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  actionBtnOutline: { backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.border },
  actionBtnText: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.white },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.muted },
});
