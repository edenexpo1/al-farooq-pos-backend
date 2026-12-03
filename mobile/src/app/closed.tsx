import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Fonts, Radius, Shadows } from '../theme';
import { useOrderStore, calcTotal, Order } from '../store/orderStore';

export default function ClosedOrdersScreen() {
  const router = useRouter();
  const { getClosedOrders } = useOrderStore();
  const orders = getClosedOrders().sort((a, b) => (b.paidAt ?? b.createdAt) - (a.paidAt ?? a.createdAt));

  const orderLabel = (o: Order) => {
    if (o.type === 'dine-in') return `Table ${o.tableNumber}`;
    if (o.type === 'takeaway') return o.customerName ? `Takeaway – ${o.customerName}` : 'Takeaway';
    return o.customerName ? `Delivery – ${o.customerName}` : 'Delivery';
  };

  const renderOrder = ({ item: o }: { item: Order }) => {
    const total = calcTotal(o.items, o.discount);
    const isCancelled = o.status === 'cancelled';
    return (
      <View style={[styles.orderCard, isCancelled && styles.orderCancelled]}>
        <View style={styles.orderLeft}>
          <Text style={styles.orderLabel}>{orderLabel(o)}</Text>
          <Text style={styles.orderId}>#{o.id.slice(-6)}</Text>
          <Text style={styles.orderTime}>
            {new Date(o.paidAt ?? o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View style={styles.orderRight}>
          <View style={[styles.statusBadge, isCancelled ? styles.badgeCancelled : styles.badgePaid]}>
            <Text style={[styles.statusText, isCancelled ? styles.badgeCancelledText : styles.badgePaidText]}>
              {isCancelled ? 'Cancelled' : 'Paid'}
            </Text>
          </View>
          {!isCancelled && (
            <Text style={styles.orderTotal}>₹{total}</Text>
          )}
          {!isCancelled && o.paymentMethod && (
            <Text style={styles.payMethod}>{o.paymentMethod.toUpperCase()}</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Closed Orders</Text>
        <View style={{ width: 44 }} />
      </View>

      {orders.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyText}>No closed orders yet</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={o => o.id}
          renderItem={renderOrder}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 22, color: Colors.ink },
  title: { fontFamily: Fonts.semiBold, fontSize: 18, color: Colors.ink },
  list: { padding: 16, gap: 10 },
  orderCard: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    padding: 16, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', ...Shadows.sm,
  },
  orderCancelled: { opacity: 0.6 },
  orderLeft: { gap: 2 },
  orderLabel: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.ink },
  orderId: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted },
  orderTime: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted },
  orderRight: { alignItems: 'flex-end', gap: 4 },
  statusBadge: {
    paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: Radius.full, borderWidth: 1,
  },
  badgePaid: { backgroundColor: Colors.successBg, borderColor: Colors.success },
  badgeCancelled: { backgroundColor: Colors.bg, borderColor: Colors.border },
  statusText: { fontFamily: Fonts.semiBold, fontSize: 11 },
  badgePaidText: { color: Colors.success },
  badgeCancelledText: { color: Colors.muted },
  orderTotal: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.ink },
  payMethod: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.muted },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontFamily: Fonts.medium, fontSize: 16, color: Colors.muted },
});
