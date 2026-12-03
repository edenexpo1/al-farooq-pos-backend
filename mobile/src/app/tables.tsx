import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Fonts, Radius, Shadows } from '../theme';
import { tables } from '../data/tables';
import { useOrderStore } from '../store/orderStore';

export default function TablesScreen() {
  const router = useRouter();
  const { getTableOrder, createOrder } = useOrderStore();

  const nonAC = tables.filter(t => t.area === 'Non-AC');
  const ac = tables.filter(t => t.area === 'AC');

  const handleTablePress = (tableId: string, tableNumber: number) => {
    const existing = getTableOrder(tableId);
    if (existing) {
      router.push(`/order/${existing.id}`);
    } else {
      const id = createOrder('dine-in', { tableId, tableNumber });
      router.push(`/order/${id}`);
    }
  };

  const renderTable = ({ item }: { item: typeof tables[0] }) => {
    const order = getTableOrder(item.id);
    const busy = !!order;
    return (
      <TouchableOpacity
        style={[styles.tableCard, busy ? styles.tableBusy : styles.tableFree]}
        onPress={() => handleTablePress(item.id, item.number)}
        activeOpacity={0.8}
      >
        <Text style={[styles.tableNum, busy && { color: Colors.white }]}>
          {item.number}
        </Text>
        <Text style={[styles.tableArea, busy && { color: 'rgba(255,255,255,0.75)' }]}>
          {item.area}
        </Text>
        {busy && (
          <View style={styles.busyBadge}>
            <Text style={styles.busyText}>BUSY</Text>
          </View>
        )}
        <Text style={[styles.tableCap, busy && { color: 'rgba(255,255,255,0.6)' }]}>
          👥 {item.capacity}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Tables</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Non-AC Section</Text>
        <FlatList
          data={nonAC}
          renderItem={renderTable}
          keyExtractor={i => i.id}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.row}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>AC Section</Text>
        <FlatList
          data={ac}
          renderItem={renderTable}
          keyExtractor={i => i.id}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.row}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 24, color: Colors.ink },
  title: { fontFamily: Fonts.semiBold, fontSize: 18, color: Colors.ink },
  section: { padding: 16 },
  sectionTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.muted,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: { gap: 12, marginBottom: 12 },
  tableCard: {
    flex: 1,
    minHeight: 110,
    borderRadius: Radius.lg,
    padding: 16,
    justifyContent: 'space-between',
    ...Shadows.sm,
  },
  tableFree: { backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border },
  tableBusy: { backgroundColor: Colors.red },
  tableNum: { fontFamily: Fonts.bold, fontSize: 28, color: Colors.ink },
  tableArea: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted },
  busyBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  busyText: { fontFamily: Fonts.semiBold, fontSize: 10, color: Colors.white },
  tableCap: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.muted },
});
