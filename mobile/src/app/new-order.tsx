import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Fonts, Radius, Shadows } from '../theme';
import { useOrderStore, OrderType } from '../store/orderStore';

export default function NewOrderScreen() {
  const { type } = useLocalSearchParams<{ type: OrderType }>();
  const router = useRouter();
  const { createOrder } = useOrderStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const isDelivery = type === 'delivery';

  const handleStart = () => {
    const id = createOrder(type, {
      customerName: name || undefined,
      customerPhone: phone || undefined,
      customerAddress: isDelivery ? address : undefined,
    });
    router.replace(`/order/${id}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>
            {type === 'takeaway' ? '🥡 Takeaway' : '🛵 Delivery'}
          </Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.form}>
          <Text style={styles.formLabel}>Customer Name (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter customer name"
            placeholderTextColor={Colors.muted}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.formLabel}>Phone Number (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter phone number"
            placeholderTextColor={Colors.muted}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          {isDelivery && (
            <>
              <Text style={styles.formLabel}>Delivery Address</Text>
              <TextInput
                style={[styles.input, styles.inputMulti]}
                placeholder="Enter delivery address"
                placeholderTextColor={Colors.muted}
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
              />
            </>
          )}

          <TouchableOpacity
            style={[styles.startBtn, isDelivery && !address && styles.startBtnDisabled]}
            onPress={handleStart}
            disabled={isDelivery && !address}
            activeOpacity={0.85}
          >
            <Text style={styles.startBtnText}>Start Order →</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  backText: { fontSize: 18, color: Colors.muted },
  title: { fontFamily: Fonts.semiBold, fontSize: 18, color: Colors.ink },
  form: { flex: 1, padding: 24, gap: 6 },
  formLabel: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.muted, marginTop: 12 },
  input: {
    backgroundColor: Colors.white, borderRadius: Radius.md, padding: 14,
    fontFamily: Fonts.regular, fontSize: 15, color: Colors.ink,
    borderWidth: 1.5, borderColor: Colors.border, marginTop: 6,
  },
  inputMulti: { minHeight: 90, textAlignVertical: 'top' },
  startBtn: {
    marginTop: 32, backgroundColor: Colors.red, borderRadius: Radius.md,
    paddingVertical: 16, alignItems: 'center', ...Shadows.md,
  },
  startBtnDisabled: { backgroundColor: Colors.border },
  startBtnText: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.white },
});
