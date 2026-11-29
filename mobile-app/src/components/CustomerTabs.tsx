import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { KuroIcon, type KuroIconName } from '@/components/KuroIcon';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';

const tabs: { path: '/menu' | '/cart' | '/orders' | '/profile'; label: string; icon: KuroIconName }[] = [
  { path: '/menu', label: 'Menu', icon: 'menu' },
  { path: '/cart', label: 'Cart', icon: 'cart' },
  { path: '/orders', label: 'Orders', icon: 'orders' },
  { path: '/profile', label: 'Profile', icon: 'profile' },
];

export function CustomerTabs({ active }: { active: (typeof tabs)[number]['path'] }) {
  const { t } = useLanguage();
  return (
    <View style={styles.bar}>
      {tabs.map((tab) => {
        const selected = tab.path === active;
        const iconColor = selected ? colors.red : colors.muted;
        return <Pressable key={tab.path} onPress={() => router.replace(tab.path)} accessibilityRole="button" accessibilityState={{ selected }} accessibilityLabel={t(tab.label)} style={styles.tab}>
          <KuroIcon name={tab.icon} color={iconColor} size={21} />
          <Text style={[styles.label, selected && styles.selectedLabel]}>{t(tab.label)}</Text>
        </Pressable>;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 8, borderTopWidth: 1, borderColor: colors.line, backgroundColor: '#FFFCF6' },
  tab: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { color: colors.muted, fontFamily: fonts.ui.medium, fontSize: 10 },
  selectedLabel: { color: colors.red, fontFamily: fonts.ui.bold },
});
