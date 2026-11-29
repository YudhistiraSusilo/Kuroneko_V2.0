import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Brand } from '@/components/Brand';
import { CartBagIcon } from '@/components/CartBagIcon';
import { KuroIcon } from '@/components/KuroIcon';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useApp } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { useLanguage } from '@/i18n/LanguageContext';

export function MobileHeader({ back = false }: { back?: boolean }) {
  const { cart } = useApp();
  const { t } = useLanguage();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <View style={styles.bar}>
      {back && <Pressable onPress={() => router.canGoBack() ? router.back() : router.replace('/menu')} accessibilityRole="button" accessibilityLabel={t('Back')} style={styles.backButton}><KuroIcon name="back" color={colors.paper} size={22} /></Pressable>}
      <Brand layout="horizontal" />
      <View style={styles.actions}>
        <LanguageSwitcher inverse />
        <Pressable onPress={() => router.push('/cart')} accessibilityRole="button" accessibilityLabel={`${t('Your bag')}: ${count}`} style={styles.bag}>
          <CartBagIcon color={colors.paper} size={19} /><Text style={styles.count}>{String(count)}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { minHeight: 66, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7, paddingHorizontal: 12, backgroundColor: colors.ink },
  backButton: { width: 28, height: 42, justifyContent: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bag: { minWidth: 38, height: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 6, borderRadius: 12, backgroundColor: 'rgba(242,234,223,0.12)' },
  count: { color: colors.paper, fontFamily: fonts.ui.bold, fontSize: 11 },
});
