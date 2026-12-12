import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList,
  Modal, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { Redirect } from 'expo-router';
import { Colors, Fonts, Radius, Shadows } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useAppStore, BackendMenuItem } from '../store/appStore';
import { BottomNav } from '../components/bottom-nav';

type FormState = { name: string; category: string; price: string };

export default function MenuScreen() {
  const { token } = useAuthStore();
  const { menu, addMenuItem, updateMenuItem, deleteMenuItem } = useAppStore();
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<BackendMenuItem | null>(null);
  const [form, setForm] = useState<FormState>({ name: '', category: '', price: '' });
  const [saving, setSaving] = useState(false);

  if (!token) return <Redirect href="/login" />;

  const filtered = menu.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.category.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', category: 'Main Course', price: '' });
    setModal(true);
  };

  const openEdit = (item: BackendMenuItem) => {
    setEditing(item);
    setForm({ name: item.name, category: item.category, price: String(item.price) });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) {
      Alert.alert('Error', 'Please fill name and price');
      return;
    }
    const price = Number(form.price);
    if (isNaN(price) || price <= 0) {
      Alert.alert('Error', 'Enter a valid price');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateMenuItem(token, editing.id, { name: form.name, category: form.category, price });
      } else {
        await addMenuItem(token, { name: form.name, category: form.category, price });
      }
      setModal(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: BackendMenuItem) => {
    Alert.alert('Delete Item', `Delete "${item.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMenuItem(token, item.id) },
    ]);
  };

  const money = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Menu</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
          <Text style={styles.addBtnText}>+ Add item</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search menu…"
          placeholderTextColor={Colors.muted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={m => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.menuCard}>
            <View style={styles.menuInfo}>
              <Text style={styles.menuName}>{item.name}</Text>
              <Text style={styles.menuCat}>{item.category}</Text>
            </View>
            <View style={styles.menuRight}>
              <Text style={styles.menuPrice}>{money(item.price)}</Text>
              <View style={styles.menuActions}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(item)}>
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(item)}>
                  <Text style={styles.delBtnText}>Del</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No menu items yet.</Text>
          </View>
        }
      />

      {/* Add/Edit Modal */}
      <Modal visible={modal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editing ? 'Edit' : 'Add'} Menu Item</Text>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Dish name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Butter Chicken"
                placeholderTextColor={Colors.muted}
                value={form.name}
                onChangeText={v => setForm(f => ({ ...f, name: v }))}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Category</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Main Course"
                placeholderTextColor={Colors.muted}
                value={form.category}
                onChangeText={v => setForm(f => ({ ...f, category: v }))}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Price (₹)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 250"
                placeholderTextColor={Colors.muted}
                value={form.price}
                onChangeText={v => setForm(f => ({ ...f, price: v }))}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.7 }]} onPress={handleSave} disabled={saving}>
                {saving
                  ? <ActivityIndicator color={Colors.white} size="small" />
                  : <Text style={styles.saveBtnText}>Save</Text>
                }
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
  addBtn: {
    backgroundColor: Colors.red, borderRadius: Radius.md,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  addBtnText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.white },
  searchBox: { padding: 12, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  searchInput: {
    backgroundColor: Colors.bg, borderRadius: Radius.md,
    paddingHorizontal: 14, paddingVertical: 10,
    fontFamily: Fonts.regular, fontSize: 14, color: Colors.ink,
  },
  list: { padding: 12, gap: 8 },
  menuCard: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    padding: 14, flexDirection: 'row',
    alignItems: 'center', ...Shadows.sm,
  },
  menuInfo: { flex: 1 },
  menuName: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.ink },
  menuCat: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted, marginTop: 2 },
  menuRight: { alignItems: 'flex-end', gap: 8 },
  menuPrice: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.red },
  menuActions: { flexDirection: 'row', gap: 6 },
  editBtn: {
    backgroundColor: Colors.bg, borderRadius: Radius.sm,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: Colors.border,
  },
  editBtnText: { fontFamily: Fonts.medium, fontSize: 11, color: Colors.ink },
  delBtn: {
    backgroundColor: Colors.redSoft, borderRadius: Radius.sm,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  delBtnText: { fontFamily: Fonts.medium, fontSize: 11, color: Colors.red },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.muted },
  modalOverlay: {
    flex: 1, backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white, borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl, padding: 24, paddingBottom: 36,
  },
  modalTitle: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.ink, marginBottom: 20 },
  field: { marginBottom: 14 },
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
