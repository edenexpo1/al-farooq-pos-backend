import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  FlatList, ScrollView, TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fonts, Radius, Shadows } from '../../theme';
import { useAppStore, BackendMenuItem } from '../../store/appStore';
import { useOrderStore, calcSubtotal, calcTotal, OrderItem } from '../../store/orderStore';
import { useThemeStore } from '../../store/themeStore';
import { DarkColors, LightColors } from '../../theme';

type MenuItem = BackendMenuItem & { variants?: any[]; diet?: string };

const DIET_COLOR: Record<string, string> = {
  Veg: '#22C55E',
  Egg: '#F59E0B',
  'Non-Veg': '#EF4444',
};

function ItemAvatar({ name, color }: { name: string; color: string }) {
  return (
    <View style={[avatarStyles.box, { backgroundColor: color + '33' }]}>
      <Text style={[avatarStyles.letter, { color }]}>{name[0]?.toUpperCase()}</Text>
    </View>
  );
}

const avatarStyles = StyleSheet.create({
  box: { width: 52, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  letter: { fontFamily: Fonts.bold, fontSize: 20 },
});

const CAT_COLORS = ['#D92E2E', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4', '#EF4444'];

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getOrder, addItem, updateItemQty, cancelOrder } = useOrderStore();
  const { menu: backendMenu } = useAppStore();
  const { isDark } = useThemeStore();
  const C = isDark ? DarkColors : LightColors;

  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');

  const order = getOrder(id);
  if (!order) return null;

  const menuItems: MenuItem[] = backendMenu.length > 0 ? backendMenu : [];
  const catNames = Array.from(new Set(menuItems.map(m => m.category)));
  const categories = [
    { id: 'all', name: 'All', emoji: '🍽️' },
    ...catNames.map((c, i) => ({ id: c, name: c, emoji: '', color: CAT_COLORS[i % CAT_COLORS.length] })),
  ];

  const filtered = menuItems.filter(m =>
    (activeCat === 'all' || m.category === activeCat) &&
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const subtotal = calcSubtotal(order.items);
  const total = calcTotal(order.items, order.discount);
  const itemCount = order.items.reduce((s, i) => s + i.qty, 0);

  const handleAdd = (item: MenuItem) => {
    addItem(id, { menuItemId: item.id, name: item.name, price: item.price, qty: 1 });
  };

  const getQtyInOrder = (menuItemId: string) =>
    order.items.find(i => i.menuItemId === menuItemId)?.qty ?? 0;

  const orderLabel =
    order.type === 'dine-in' ? `Table ${order.tableNumber}` :
    order.type === 'takeaway' ? 'Takeaway' : 'Delivery';

  const s = makeStyles(C);

  return (
    <SafeAreaView style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backText}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={s.title}>{orderLabel}</Text>
          <Text style={s.orderId}># {id.slice(-6)}</Text>
        </View>
        <TouchableOpacity
          onPress={() => { cancelOrder(id); router.back(); }}
          style={s.cancelBtn}
        >
          <Text style={s.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>

      <View style={s.body}>
        {/* LEFT: Category Sidebar */}
        <View style={s.sidebar}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {categories.map((cat, i) => {
              const active = activeCat === cat.id;
              const color = (cat as any).color || '#D92E2E';
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[s.sidebarItem, active && { borderLeftColor: color, borderLeftWidth: 3, backgroundColor: color + '22' }]}
                  onPress={() => setActiveCat(cat.id)}
                >
                  {cat.emoji
                    ? <Text style={s.sidebarEmoji}>{cat.emoji}</Text>
                    : <View style={[s.catDot, { backgroundColor: active ? color : C.muted }]} />
                  }
                  <Text style={[s.sidebarLabel, active && { color }]} numberOfLines={2}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* MIDDLE: Menu Items */}
        <View style={s.menuPanel}>
          <View style={s.searchBox}>
            <TextInput
              style={s.searchInput}
              placeholder="Search menu…"
              placeholderTextColor={C.muted}
              value={search}
              onChangeText={setSearch}
            />
          </View>

          <FlatList
            data={filtered}
            keyExtractor={i => i.id}
            contentContainerStyle={s.menuList}
            renderItem={({ item, index }) => {
              const qty = getQtyInOrder(item.id);
              const color = CAT_COLORS[catNames.indexOf(item.category) % CAT_COLORS.length] || '#D92E2E';
              return (
                <TouchableOpacity
                  style={[s.menuRow, qty > 0 && { borderColor: color, borderWidth: 1 }]}
                  onPress={() => handleAdd(item)}
                  activeOpacity={0.75}
                >
                  <ItemAvatar name={item.name} color={color} />
                  <View style={s.menuInfo}>
                    <Text style={s.menuName} numberOfLines={1}>{item.name}</Text>
                    <Text style={s.menuCat}>{item.category}</Text>
                    <Text style={s.menuPrice}>₹{item.price}</Text>
                  </View>
                  {qty > 0
                    ? (
                      <View style={s.qtyControl}>
                        <TouchableOpacity
                          style={s.qtyBtn}
                          onPress={() => updateItemQty(id, order.items.find(i => i.menuItemId === item.id)!.id, qty - 1)}
                        >
                          <Text style={s.qtyBtnText}>−</Text>
                        </TouchableOpacity>
                        <Text style={s.qtyNum}>{qty}</Text>
                        <TouchableOpacity style={[s.qtyBtn, { backgroundColor: color }]} onPress={() => handleAdd(item)}>
                          <Text style={[s.qtyBtnText, { color: '#fff' }]}>+</Text>
                        </TouchableOpacity>
                      </View>
                    )
                    : (
                      <TouchableOpacity style={[s.addBtn, { backgroundColor: color }]} onPress={() => handleAdd(item)}>
                        <Text style={s.addBtnText}>+</Text>
                      </TouchableOpacity>
                    )
                  }
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View style={s.empty}>
                <Text style={s.emptyText}>{backendMenu.length === 0 ? 'Loading menu…' : 'No items found'}</Text>
              </View>
            }
          />
        </View>

        {/* RIGHT: Order Panel */}
        <View style={s.orderPanel}>
          <Text style={s.orderPanelTitle}>
            Current order
            <Text style={s.orderPanelCount}> · {itemCount} items</Text>
          </Text>

          {order.items.length === 0
            ? <Text style={s.emptyOrder}>Tap a dish to add it to this order.</Text>
            : (
              <FlatList
                data={order.items}
                keyExtractor={i => i.id}
                style={s.orderList}
                renderItem={({ item }: { item: OrderItem }) => (
                  <View style={s.orderItem}>
                    <Text style={s.orderItemName} numberOfLines={2}>{item.name}</Text>
                    <View style={s.orderItemRow}>
                      <Text style={s.orderItemPrice}>₹{item.price * item.qty}</Text>
                      <View style={s.qtyControlSm}>
                        <TouchableOpacity style={s.qtyBtnSm} onPress={() => updateItemQty(id, item.id, item.qty - 1)}>
                          <Text style={s.qtyBtnSmText}>−</Text>
                        </TouchableOpacity>
                        <Text style={s.qtyNumSm}>{item.qty}</Text>
                        <TouchableOpacity style={[s.qtyBtnSm, { backgroundColor: '#D92E2E' }]} onPress={() => updateItemQty(id, item.id, item.qty + 1)}>
                          <Text style={[s.qtyBtnSmText, { color: '#fff' }]}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}
              />
            )
          }

          <View style={s.totals}>
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Total</Text>
              <Text style={s.totalValue}>₹{total}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[s.checkoutBtn, order.items.length === 0 && s.checkoutBtnDisabled]}
            onPress={() => order.items.length > 0 && router.push(`/checkout/${id}`)}
            activeOpacity={0.85}
          >
            <Text style={s.checkoutBtnText}>Done · View order ›</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

function makeStyles(C: typeof DarkColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: C.bg },
    header: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 14, paddingVertical: 10,
      backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.border,
    },
    backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    backText: { fontSize: 22, color: C.ink },
    title: { fontFamily: Fonts.semiBold, fontSize: 15, color: C.ink },
    orderId: { fontFamily: Fonts.regular, fontSize: 11, color: C.muted },
    cancelBtn: { paddingHorizontal: 10, paddingVertical: 6 },
    cancelText: { fontFamily: Fonts.medium, fontSize: 13, color: '#D92E2E' },
    body: { flex: 1, flexDirection: 'row' },

    // Left sidebar
    sidebar: { width: 72, backgroundColor: C.sidebar, borderRightWidth: 1, borderRightColor: C.border },
    sidebarItem: {
      alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4,
      borderLeftWidth: 3, borderLeftColor: 'transparent',
    },
    sidebarEmoji: { fontSize: 22, marginBottom: 4 },
    catDot: { width: 8, height: 8, borderRadius: 4, marginBottom: 6 },
    sidebarLabel: {
      fontFamily: Fonts.medium, fontSize: 10, color: C.muted,
      textAlign: 'center', lineHeight: 13,
    },

    // Menu panel
    menuPanel: { flex: 1.6, borderRightWidth: 1, borderRightColor: C.border },
    searchBox: { padding: 8, backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.border },
    searchInput: {
      backgroundColor: C.bg, borderRadius: Radius.md,
      paddingHorizontal: 12, paddingVertical: 8,
      fontFamily: Fonts.regular, fontSize: 13, color: C.ink,
    },
    menuList: { paddingVertical: 6 },
    menuRow: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 10, paddingVertical: 10,
      borderBottomWidth: 1, borderBottomColor: C.border,
      borderRadius: 0, borderColor: 'transparent',
      gap: 10,
    },
    menuInfo: { flex: 1 },
    menuName: { fontFamily: Fonts.semiBold, fontSize: 13, color: C.ink },
    menuCat: { fontFamily: Fonts.regular, fontSize: 10, color: C.muted, marginTop: 1 },
    menuPrice: { fontFamily: Fonts.semiBold, fontSize: 13, color: '#D92E2E', marginTop: 2 },
    addBtn: {
      width: 32, height: 32, borderRadius: 16,
      alignItems: 'center', justifyContent: 'center',
    },
    addBtnText: { fontFamily: Fonts.bold, fontSize: 20, color: '#fff', lineHeight: 24 },
    qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    qtyBtn: {
      width: 28, height: 28, borderRadius: 14,
      backgroundColor: C.border, alignItems: 'center', justifyContent: 'center',
    },
    qtyBtnText: { fontFamily: Fonts.bold, fontSize: 16, color: C.ink, lineHeight: 20 },
    qtyNum: { fontFamily: Fonts.semiBold, fontSize: 14, color: C.ink, minWidth: 20, textAlign: 'center' },
    empty: { alignItems: 'center', paddingVertical: 40 },
    emptyText: { fontFamily: Fonts.regular, fontSize: 13, color: C.muted },

    // Right order panel
    orderPanel: { flex: 1, padding: 10, backgroundColor: C.card },
    orderPanelTitle: { fontFamily: Fonts.semiBold, fontSize: 14, color: C.ink, marginBottom: 8 },
    orderPanelCount: { fontFamily: Fonts.regular, color: C.muted },
    emptyOrder: { fontFamily: Fonts.regular, fontSize: 12, color: C.muted, textAlign: 'center', marginTop: 20 },
    orderList: { flex: 1 },
    orderItem: {
      paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border,
    },
    orderItemName: { fontFamily: Fonts.medium, fontSize: 12, color: C.ink, marginBottom: 4 },
    orderItemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    orderItemPrice: { fontFamily: Fonts.semiBold, fontSize: 12, color: C.ink },
    qtyControlSm: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    qtyBtnSm: {
      width: 22, height: 22, borderRadius: 11,
      backgroundColor: C.border, alignItems: 'center', justifyContent: 'center',
    },
    qtyBtnSmText: { fontFamily: Fonts.bold, fontSize: 13, color: C.ink, lineHeight: 16 },
    qtyNumSm: { fontFamily: Fonts.semiBold, fontSize: 12, color: C.ink, minWidth: 16, textAlign: 'center' },
    totals: {
      borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10, marginTop: 8,
    },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
    totalLabel: { fontFamily: Fonts.semiBold, fontSize: 15, color: C.ink },
    totalValue: { fontFamily: Fonts.bold, fontSize: 15, color: '#D92E2E' },
    checkoutBtn: {
      marginTop: 10, backgroundColor: '#D92E2E', borderRadius: Radius.md,
      paddingVertical: 12, alignItems: 'center',
    },
    checkoutBtnDisabled: { backgroundColor: C.border },
    checkoutBtnText: { fontFamily: Fonts.semiBold, fontSize: 14, color: '#fff' },
  });
}
