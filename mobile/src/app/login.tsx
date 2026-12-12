import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Fonts, Radius, Shadows } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { apiRequest } from '../services/api';

export default function LoginScreen() {
  const router = useRouter();
  const { setToken } = useAuthStore();
  const { loadState } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest<{ token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      await loadState(data.token);
      router.replace('/');
    } catch (e: any) {
      setError(e.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        <View style={styles.brand}>
          <Text style={styles.logo}>Al-Farooq</Text>
          <Text style={styles.brandSub}>RESTAURANT ADMIN</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.sub}>Sign in to manage restaurant operations.</Text>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Admin email</Text>
            <TextInput
              style={styles.input}
              placeholder="admin@email.com"
              placeholderTextColor={Colors.muted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={Colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnLoading]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color={Colors.white} />
              : <Text style={styles.btnText}>Sign in →</Text>
            }
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  inner: { flex: 1, justifyContent: 'center', padding: 24 },
  brand: { alignItems: 'center', marginBottom: 32 },
  logo: {
    fontFamily: Fonts.bold,
    fontSize: 36,
    color: Colors.red,
    letterSpacing: -0.5,
  },
  brandSub: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.muted,
    letterSpacing: 2,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: 24,
    ...Shadows.md,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    color: Colors.ink,
    marginBottom: 4,
  },
  sub: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.muted,
    marginBottom: 24,
  },
  field: { marginBottom: 16 },
  fieldLabel: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.ink,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.ink,
    backgroundColor: Colors.bg,
  },
  error: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.red,
    marginBottom: 12,
    textAlign: 'center',
  },
  btn: {
    backgroundColor: Colors.red,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    ...Shadows.sm,
  },
  btnLoading: { opacity: 0.7 },
  btnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.white,
  },
});
