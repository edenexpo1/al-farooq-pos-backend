import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList,
  Modal, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { Redirect } from 'expo-router';
import { Colors, Fonts, Radius, Shadows } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useAppStore, InventoryItem } from '../store/appStore';
import { BottomNav } from '../components/bottom-nav';

export default function InventoryScreen() {
  const { token } = useAuthStore();
  const { inventory, updateInventory, addInventoryItem, deleteInventoryItem } = useAppStore();
  const [modal, setModal] = useState(false);
  const [restockModal, setRestockModal] = useState<InventoryItem | null>(null);
  const [restockQty, setRestockQty] = useState('');
  const [form, setForm] = useState({ name: '', quantity: '', unit: 'kg', reorderLevel: '5', cost: '' });
  const [saving, setSaving] = useState(false);

  if (!token) return <Redirect href="/login" />;

  const money = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN');

  const handleAddStock = async () => {
    if (!restockModal) return;
    const qty = Number(restockQty);
    if (isNaN(qty) || qty <= 0) { Alert.alert('Error', 'Enter a valid quantity'); return; }
    setSaving(true);
    try {
      await updateInventory(token, restockModal.id, { quantity: restockModal.quantity + qty });
      setRestockModal(null);
      setRestockQty('');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNew = async () => {
    if (!form.name || !form.quantity) { Alert.alert('Error', 'Please fill name and quantity'); return; }
    setSaving(true);
    try {
      await addInventoryItem(token, {
        name: form.name,
        quantity: Number(form.quantity),
        unit: form.unit,
        reorderLevel: Number(form.reorderLevel),
        cost: Number(form.cost),
      });
      setModal(false);
      setForm({ name: '', quantity: '', unit: 'kg', reorderLevel: '5', cost: '' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: InventoryItem) => {
    Alert.alert('Delete', `Delete "${item.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteInventoryItem(token, item.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Inventory</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModal(true)}>
          <Text style={styles.addBtnText}>+ Add stock</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={inventory}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const low = item.quantity <= item.reorderLevel;
          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemMeta}>Reorder at {item.reorderLevel} {item.unit} · {money(item.cost)}/unit</Text>
                </View>
                <View style={styles.cardRight}>
                  <View style={[styles.qtyBadge, low && styles.qtyBadgeLow]}>
                    <Text style={[styles.qtyText, low && styles.qtyTextLow]}>
                      {item.quantity} {item.unit}
                    </Text>
                  </View>
                  {low && <Text style={styles.lowLabel}>LOW STOCK</Text>}
                </View>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.restockBtn} onPress={() => { setRestockModal(item); setRestockQty(''); }}>
                  <Text style={styles.restockBtnText}>+ Add Stock</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(item)}>
                  <Text style={styles.delBtnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No inventory items yet.</Text>
          </View>
        }
      />

      {/* Restock Modal */}
      <Modal visible={!!restockModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Stock</Text>
            <Text style={styles.modalSub}>{restockModal?.name} · currently {restockModal?.quantity} {restockModal?.unit}</Text>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Quantity received</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 10"
                placeholderTextColor={Colors.muted}
                value={restockQty}
                onChangeText={setRestockQty}
                keyboardType="numeric"
                autoFocus
              />
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setRestockModal(null)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.7 }]} onPress={handleAddStock} disabled={saving}>
                {saving ? <ActivityIndicator color={Colors.white} size="small" /> : <Text style={styles.saveBtnText}>Update Stock</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add New Item Modal */}
      <Modal visible={modal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Inventory Item</Text>
            {[
              { label: 'Ingredient name', key: 'name', placeholder: 'e.g. Tomatoes' },
              { label: 'Quantity', key: 'quantity', placeholder: 'e.g. 20', numeric: true },
              { label: 'Unit', key: 'unit', placeholder: 'e.g. kg' },
              { label: 'Reorder level', key: 'reorderLevel', placeholder: 'e.g. 5', numeric: true },
              { label: 'Cost per unit (₹)', key: 'cost', placeholder: 'e.g. 50', numeric: true },
            ].map(f => (
              <View key={f.key} style={styles.field}>
                <Text style={styles.fieldLabel}>{f.label}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={f.placeholder}
                  placeholderTextColor={Colors.muted}
                  value={(form as any)[f.key]}
                  onChangeText={v => setForm(prev => ({ ...prev, [f.key]: v }))}
                  keyboardType={f.numeric ? 'numeric' : 'default'}
                />
              </View>
            ))}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.7 }]} onPress={handleSaveNew} disabled={saving}>
                {saving ? <ActivityIndicator color={Colors.white} size="small" /> : <Text style={styles.saveBtnText}>Save</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  addBtn: { backgroundColor: Colors.red, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.white },
  list: { padding: 12, gap: 10 },
  card: { backgroundColor: Colors.white, borderRadius: Radius.lg, padding: 14, ...Shadows.sm },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  cardInfo: { flex: 1 },
  itemName: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.ink },
  itemMeta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted, marginTop: 2 },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  qtyBadge: {
    backgroundColor: Colors.successBg, borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  qtyBadgeLow: { backgroundColor: Colors.warningBg },
  qtyText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.success },
  qtyTextLow: { color: Colors.warning },
  lowLabel: { fontFamily: Fonts.semiBold, fontSize: 9, color: Colors.red, letterSpacing: 0.5 },
  cardActions: { flexDirection: 'row', gap: 8, borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 10 },
  restockBtn: {
    flex: 1, backgroundColor: Colors.red, borderRadius: Radius.sm,
    paddingVertical: 8, alignItems: 'center',
  },
  restockBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.white },
  delBtn: {
    backgroundColor: Colors.redSoft, borderRadius: Radius.sm,
    paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center',
  },
  delBtnText: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.red },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.muted },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.white, borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl, padding: 24, paddingBottom: 36,
  },
  modalTitle: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.ink, marginBottom: 4 },
  modalSub: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.muted, marginBottom: 20 },
  field: { marginBottom: 12 },
  fieldLabel: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md,
    paddingHorizontal: 14, paddingVertical: 12,
    fontFamily: Fonts.regular, fontSize: 14, color: Colors.ink,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1, backgroundColor: Colors.bg, borderRadius: Radius.md,
    paddingVertical: 14, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  cancelBtnText: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.ink },
  saveBtn: {
    flex: 1, backgroundColor: Colors.red, borderRadius: Radius.md,
    paddingVertical: 14, alignItems: 'center', ...Shadows.sm,
  },
  saveBtnText: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.white },
});
