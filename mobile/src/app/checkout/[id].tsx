import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Print from 'expo-print';
import * as Haptics from 'expo-haptics';
import { Colors, Fonts, Radius, Shadows } from '../../theme';
import { useOrderStore, calcSubtotal, calcTotal, PaymentMethod } from '../../store/orderStore';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';

const PAYMENT_METHODS: { id: PaymentMethod; label: string; emoji: string }[] = [
  { id: 'cash', label: 'Cash', emoji: '💵' },
  { id: 'card', label: 'Card', emoji: '💳' },
  { id: 'upi', label: 'UPI', emoji: '📱' },
];

export default function CheckoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getOrder, payOrder, setDiscount } = useOrderStore();
  const { token } = useAuthStore();
  const { addOrder } = useAppStore();
  const [payMethod, setPayMethod] = useState<PaymentMethod>('cash');
  const [discountInput, setDiscountInput] = useState('');

  const order = getOrder(id);
  if (!order) return null;

  const subtotal = calcSubtotal(order.items);
  const total = calcTotal(order.items, order.discount);

  const handlePay = async () => {
    payOrder(id, payMethod);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Sync to backend
    if (token && order) {
      const typeMap: Record<string, string> = { 'dine-in': 'Dine-in', 'takeaway': 'Takeaway', 'delivery': 'Delivery' };
      await addOrder(token, {
        type: typeMap[order.type] || order.type,
        table: order.tableNumber ? `Table ${order.tableNumber}` : undefined,
        customer: order.customerName || 'Walk-in',
        items: order.items.map(i => ({ menuItemId: i.menuItemId, name: i.name, quantity: i.qty, price: i.price })),
        total,
        status: 'Served',
        payment: 'Paid',
      });
    }

    Alert.alert('Payment Done!', `₹${total} received via ${payMethod.toUpperCase()}`, [
      { text: 'Print Receipt', onPress: () => printReceipt() },
      { text: 'Done', onPress: () => router.replace('/') },
    ]);
  };

  const printReceipt = async () => {
    const rows = order.items
      .map(i => `<tr><td>${i.name}</td><td>×${i.qty}</td><td>₹${i.price * i.qty}</td></tr>`)
      .join('');
    const html = `
      <html><body style="font-family:monospace;padding:16px;max-width:300px;margin:auto">
      <h2 style="text-align:center;color:#D92E2E">Al-Farooq Restaurant</h2>
      <p style="text-align:center;margin:0">Order #${id.slice(-6)}</p>
      <p style="text-align:center;margin:4px 0;font-size:12px">${new Date().toLocaleString()}</p>
      <hr/>
      <table width="100%"><thead><tr><th>Item</th><th>Qty</th><th>Amt</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <hr/>
      <p>Subtotal: ₹${subtotal}</p>
      ${order.discount > 0 ? `<p>Discount: -₹${order.discount}</p>` : ''}
      <p><strong>Total: ₹${total}</strong></p>
      <p>Payment: ${payMethod.toUpperCase()}</p>
      <hr/><p style="text-align:center;font-size:11px">Thank you for dining with us!</p>
      </body></html>
    `;
    await Print.printAsync({ html });
  };

  const applyDiscount = () => {
    const val = parseInt(discountInput, 10);
    if (!isNaN(val) && val >= 0 && val <= subtotal) {
      setDiscount(id, val);
    }
  };

  const orderLabel =
    order.type === 'dine-in' ? `Table ${order.tableNumber}` :
    order.type === 'takeaway' ? 'Takeaway' : 'Delivery';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Checkout</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderInfoLabel}>{orderLabel}</Text>
          <Text style={styles.orderInfoSub}>{order.items.length} items • #{id.slice(-6)}</Text>
        </View>

        {/* Items summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Summary</Text>
          {order.items.map(item => (
            <View key={item.id} style={styles.summaryRow}>
              <Text style={styles.summaryName}>{item.name}</Text>
              <Text style={styles.summaryQty}>×{item.qty}</Text>
              <Text style={styles.summaryAmt}>₹{item.price * item.qty}</Text>
            </View>
          ))}
        </View>

        {/* Payment method */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment Method</Text>
          <View style={styles.payRow}>
            {PAYMENT_METHODS.map(m => (
              <TouchableOpacity
                key={m.id}
                style={[styles.payBtn, payMethod === m.id && styles.payBtnActive]}
                onPress={() => setPayMethod(m.id)}
              >
                <Text style={styles.payEmoji}>{m.emoji}</Text>
                <Text style={[styles.payLabel, payMethod === m.id && styles.payLabelActive]}>
                  {m.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Totals */}
        <View style={styles.card}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>₹{subtotal}</Text>
          </View>
          {order.discount > 0 && (
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: Colors.success }]}>Discount</Text>
              <Text style={[styles.totalValue, { color: Colors.success }]}>−₹{order.discount}</Text>
            </View>
          )}
          <View style={[styles.totalRow, styles.totalFinal]}>
            <Text style={styles.totalFinalLabel}>Total</Text>
            <Text style={styles.totalFinalValue}>₹{total}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Pay button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.printBtn} onPress={printReceipt}>
          <Text style={styles.printBtnText}>🖨️ Print</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.payNowBtn} onPress={handlePay}>
          <Text style={styles.payNowText}>Pay ₹{total}</Text>
        </TouchableOpacity>
      </View>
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
  scroll: { padding: 16, gap: 12, paddingBottom: 100 },
  orderInfo: { alignItems: 'center', paddingVertical: 12 },
  orderInfoLabel: { fontFamily: Fonts.bold, fontSize: 22, color: Colors.ink },
  orderInfoSub: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.muted, marginTop: 4 },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    padding: 16, ...Shadows.sm,
  },
  cardTitle: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.ink, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  summaryName: { flex: 1, fontFamily: Fonts.regular, fontSize: 13, color: Colors.ink },
  summaryQty: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.muted, width: 36, textAlign: 'center' },
  summaryAmt: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.ink, minWidth: 60, textAlign: 'right' },
  payRow: { flexDirection: 'row', gap: 10 },
  payBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 14,
    borderRadius: Radius.md, backgroundColor: Colors.bg,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  payBtnActive: { borderColor: Colors.red, backgroundColor: Colors.redSoft },
  payEmoji: { fontSize: 24, marginBottom: 4 },
  payLabel: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.muted },
  payLabelActive: { color: Colors.red },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  totalLabel: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.muted },
  totalValue: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.ink },
  totalFinal: { marginTop: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.border },
  totalFinalLabel: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.ink },
  totalFinalValue: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.red },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: 10, padding: 16,
    backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border,
  },
  printBtn: {
    paddingHorizontal: 20, paddingVertical: 14,
    borderRadius: Radius.md, borderWidth: 1.5, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  printBtnText: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.ink },
  payNowBtn: {
    flex: 1, backgroundColor: Colors.red, borderRadius: Radius.md,
    paddingVertical: 14, alignItems: 'center', ...Shadows.sm,
  },
  payNowText: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.white },
});
