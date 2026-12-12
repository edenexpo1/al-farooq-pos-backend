import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Colors, Fonts } from '../theme';

const TABS = [
  { path: '/', label: 'Home', icon: '⊞' },
  { path: '/orders', label: 'Orders', icon: '▤' },
  { path: '/menu-mgmt', label: 'Menu', icon: '◈' },
  { path: '/inventory', label: 'Stock', icon: '▧' },
];

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      {TABS.map(tab => {
        const active = pathname === tab.path;
        return (
          <TouchableOpacity
            key={tab.path}
            style={styles.tab}
            onPress={() => router.push(tab.path as any)}
            activeOpacity={0.7}
          >
            <Text style={[styles.icon, active && styles.activeIcon]}>{tab.icon}</Text>
            <Text style={[styles.label, active && styles.activeLabel]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    gap: 2,
  },
  icon: {
    fontSize: 20,
    color: Colors.muted,
  },
  activeIcon: {
    color: Colors.red,
  },
  label: {
    fontFamily: Fonts.medium,
    fontSize: 10,
    color: Colors.muted,
  },
  activeLabel: {
    color: Colors.red,
  },
});
