import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Modal,
  FlatList, ScrollView, TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Fonts, Radius, Shadows } from '../../theme';
import { useAppStore, BackendMenuItem } from '../../store/appStore';
type MenuItem = BackendMenuItem & { variants?: any[]; diet?: string };
import { useOrderStore, calcSubtotal, calcTotal, OrderItem } from '../../store/orderStore';

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getOrder, addItem, updateItemQty, removeItem, setDiscount, cancelOrder } = useOrderStore();
  const { menu: backendMenu } = useAppStore();
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [variantModal, setVariantModal] = useState<{ item: MenuItem; variant?: string } | null>(null);

  const order = getOrder(id);
  if (!order) return null;

  const menuItems: MenuItem[] = backendMenu.length > 0 ? backendMenu : [];
  const catNames = Array.from(new Set(menuItems.map(m => m.category)));
  const categories = [
    { id: 'all', name: 'All', emoji: '🍽️' },
    ...catNames.map(c => ({ id: c, name: c, emoji: '◈' })),
  ];

  const filtered = menuItems.filter(m =>
    (activeCat === 'all' || m.category === activeCat) &&
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const subtotal = calcSubtotal(order.items);
  const total = calcTotal(order.items, order.discount);
  const itemCount = order.items.reduce((s, i) => s + i.qty, 0);

  const handleAdd = (item: MenuItem) => {
    if (item.variants && item.variants.length > 0) {
      setVariantModal({ item });
    } else {
      addItem(id, { menuItemId: item.id, name: item.name, price: item.price, qty: 1 });
    }
  };

  const handleVariantSelect = (variantKey: string) => {
    if (!variantModal?.item) return;
    const item = variantModal.item;
    const variant = item.variants?.find(v => v.key === variantKey);
    if (!variant) return;

    const price = variant.price ?? variant.full ?? variant.half ?? item.price;
    addItem(id, {
      menuItemId: item.id,
      name: item.name,
      price,
      qty: 1,
      variant: variantKey,
    });
    setVariantModal(null);
  };

  const getQtyInOrder = (menuItemId: string) =>
    order.items.find(i => i.menuItemId === menuItemId)?.qty ?? 0;

  const orderLabel =
    order.type === 'dine-in'
      ? `Table ${order.tableNumber}`
      : order.type === 'takeaway'
      ? 'Takeaway'
      : 'Delivery';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>{orderLabel}</Text>
          <Text style={styles.orderId}># {id.slice(-6)}</Text>
        </View>
        <TouchableOpacity
          onPress={() => { cancelOrder(id); router.back(); }}
          style={styles.cancelBtn}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {/* Menu panel */}
        <View style={styles.menuPanel}>
          {/* Search */}
          <View style={styles.searchBox}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search menu…"
              placeholderTextColor={Colors.muted}
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* Categories */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catPill, activeCat === cat.id && styles.catPillActive]}
                onPress={() => setActiveCat(cat.id)}
              >
                <Text style={[styles.catText, activeCat === cat.id && styles.catTextActive]}>
                  {cat.emoji} {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Menu items */}
          <FlatList
            data={filtered}
            keyExtractor={i => i.id}
            numColumns={2}
            columnWrapperStyle={styles.menuRow}
            contentContainerStyle={styles.menuGrid}
            renderItem={({ item }) => {
              const qty = getQtyInOrder(item.id);
              return (
                <TouchableOpacity
                  style={[styles.menuCard, qty > 0 && styles.menuCardSelected]}
                  onPress={() => handleAdd(item)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.menuName} numberOfLines={2}>{item.name}</Text>
                  <View style={styles.menuBottom}>
                    <Text style={styles.menuPrice}>₹{item.price}</Text>
                    {qty > 0 && (
                      <View style={styles.qtyBadge}>
                        <Text style={styles.qtyText}>{qty}</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </View>

        {/* Order panel */}
        <View style={styles.orderPanel}>
          <Text style={styles.orderPanelTitle}>
            Order ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </Text>

          <FlatList
            data={order.items}
            keyExtractor={i => i.id}
            style={styles.orderList}
            renderItem={({ item }: { item: OrderItem }) => (
              <View style={styles.orderItem}>
                <View style={styles.orderItemInfo}>
                  <Text style={styles.orderItemName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.orderItemPrice}>₹{item.price * item.qty}</Text>
                </View>
                <View style={styles.qtyControl}>
                  <TouchableOpacity
                    onPress={() => updateItemQty(id, item.id, item.qty - 1)}
                    style={styles.qtyBtn}
                  >
                    <Text style={styles.qtyBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyNum}>{item.qty}</Text>
                  <TouchableOpacity
                    onPress={() => updateItemQty(id, item.id, item.qty + 1)}
                    style={styles.qtyBtn}
                  >
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No items added yet</Text>
            }
          />

          {/* Totals */}
          <View style={styles.totals}>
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

          <TouchableOpacity
            style={[styles.checkoutBtn, order.items.length === 0 && styles.checkoutBtnDisabled]}
            onPress={() => order.items.length > 0 && router.push(`/checkout/${id}`)}
            activeOpacity={0.85}
          >
            <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Variant Selection Modal */}
      <Modal visible={!!variantModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{variantModal?.item.name}</Text>
            <Text style={styles.modalSubtitle}>Choose a type</Text>
            <View style={styles.variantList}>
              {variantModal?.item.variants?.map((variant) => (
                <TouchableOpacity
                  key={variant.key}
                  style={styles.variantButton}
                  onPress={() => handleVariantSelect(variant.key)}
                >
                  <View style={styles.variantInfo}>
                    <Text style={styles.variantLabel}>{variant.label}</Text>
                    <Text style={styles.variantDiet}>{variant.diet}</Text>
                  </View>
                  <Text style={styles.variantPrice}>
                    ₹{variant.price ?? variant.full ?? variant.half ?? variantModal.item.price}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setVariantModal(null)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  title: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.ink },
  orderId: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted },
  cancelBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  cancelText: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.red },
  body: { flex: 1, flexDirection: 'row' },
  menuPanel: { flex: 1.4, borderRightWidth: 1, borderRightColor: Colors.border },
  searchBox: { padding: 10 },
  searchInput: {
    backgroundColor: Colors.bg, borderRadius: Radius.md,
    paddingHorizontal: 14, paddingVertical: 10,
    fontFamily: Fonts.regular, fontSize: 14, color: Colors.ink,
  },
  catScroll: { paddingHorizontal: 10, marginBottom: 8 },
  catPill: {
    paddingHorizontal: 14, paddingVertical: 8, marginRight: 8,
    borderRadius: Radius.full, backgroundColor: Colors.bg,
    borderWidth: 1, borderColor: Colors.border,
  },
  catPillActive: { backgroundColor: Colors.red, borderColor: Colors.red },
  catText: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink },
  catTextActive: { color: Colors.white },
  menuGrid: { paddingHorizontal: 10, paddingBottom: 20 },
  menuRow: { gap: 10, marginBottom: 10 },
  menuCard: {
    flex: 1, backgroundColor: Colors.white, borderRadius: Radius.md,
    padding: 12, minHeight: 80, justifyContent: 'space-between',
    borderWidth: 1.5, borderColor: 'transparent', ...Shadows.sm,
  },
  menuCardSelected: { borderColor: Colors.red },
  menuName: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink },
  menuBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  menuPrice: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.red },
  qtyBadge: {
    backgroundColor: Colors.red, borderRadius: Radius.full,
    minWidth: 22, height: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
  },
  qtyText: { fontFamily: Fonts.bold, fontSize: 11, color: Colors.white },
  orderPanel: { flex: 1, padding: 12 },
  orderPanelTitle: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.ink, marginBottom: 10 },
  orderList: { flex: 1 },
  orderItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  orderItemInfo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  orderItemName: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink, flex: 1, marginRight: 8 },
  orderItemPrice: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.ink },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 28, height: 28, borderRadius: Radius.full,
    backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  qtyBtnText: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.ink },
  qtyNum: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.ink, minWidth: 20, textAlign: 'center' },
  emptyText: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.muted, textAlign: 'center', marginTop: 24 },
  totals: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 12, marginTop: 8, gap: 6 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.muted },
  totalValue: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink },
  totalFinal: { marginTop: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: Colors.border },
  totalFinalLabel: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.ink },
  totalFinalValue: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.red },
  checkoutBtn: {
    marginTop: 12, backgroundColor: Colors.red, borderRadius: Radius.md,
    paddingVertical: 14, alignItems: 'center', ...Shadows.sm,
  },
  checkoutBtnDisabled: { backgroundColor: Colors.border },
  checkoutBtnText: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.white },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: 20,
    width: '85%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 18,
    color: Colors.ink,
    marginBottom: 4,
  },
  modalSubtitle: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.muted,
    marginBottom: 16,
  },
  variantList: {
    marginBottom: 16,
  },
  variantButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  variantInfo: {
    gap: 2,
  },
  variantLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.ink,
  },
  variantDiet: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.muted,
  },
  variantPrice: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.red,
  },
  modalCloseBtn: {
    backgroundColor: Colors.border,
    paddingVertical: 12,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  modalCloseText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.ink,
  },
});
