import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { CustomerTabs } from '@/components/CustomerTabs';
import { KeyboardAwareScrollView } from '@/components/KeyboardAwareScrollView';
import { MobileHeader } from '@/components/MobileHeader';
import { useLanguage } from '@/i18n/LanguageContext';
import { useApp } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { formatIDR } from '@/utils/format';

const methods = ['Bank transfer (demo)', 'E-wallet (demo)', 'Credit/Debit card (demo)'] as const;

export default function CheckoutScreen() {
  const { fulfillment: serviceParam, address: addressParam } = useLocalSearchParams<{ fulfillment?: string; address?: string }>();
  const fulfillment = serviceParam === 'Delivery' ? 'Delivery' : 'Pickup';
  const address = typeof addressParam === 'string' ? addressParam : '';
  const { t } = useLanguage();
  const { user, cart, menu, placeOrder } = useApp();
  const [method, setMethod] = useState<(typeof methods)[number]>('Bank transfer (demo)');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const items = useMemo(() => cart.flatMap((entry) => {
    const dish = menu.find((item) => item.id === entry.menuItemId);
    return dish ? [{ dish, quantity: entry.quantity }] : [];
  }), [cart, menu]);
  const total = items.reduce((sum, row) => sum + row.dish.price * row.quantity, 0);

  async function submitOrder() {
    setError('');
    if (!user) { setError(t('Please sign in to continue')); return; }
    if (!items.length) { setError(t('Cart is empty')); return; }
    if (fulfillment === 'Delivery' && address.trim().length < 8) { setError(t('Enter a delivery address')); return; }
    setLoading(true);
    try {
      const order = await placeOrder(fulfillment, address, notes.trim());
      router.replace({ pathname: '/payment', params: { orderId: String(order.id), method } });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t('Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  }

  return <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
    <MobileHeader back />
    <KeyboardAwareScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.kicker}>{t('Order summary')}</Text><Text style={styles.title}>{t('Checkout')}</Text>
      <View style={styles.panel}>
        {items.map(({ dish, quantity }) => <View key={dish.id} style={styles.itemRow}><View style={styles.itemInfo}><Text style={styles.dishName}>{dish.name}</Text><Text style={styles.quantity}>× {quantity}</Text></View><Text style={styles.amount}>{formatIDR(dish.price * quantity)}</Text></View>)}
        <View style={styles.rule} />
        <View style={styles.totalRow}><Text style={styles.totalLabel}>{t('Total')}</Text><Text style={styles.total}>{formatIDR(total)}</Text></View>
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>{t('Fulfillment')}</Text>
        <Text style={styles.infoText}>{t(fulfillment)}</Text>
        {fulfillment === 'Delivery' && <><Text style={[styles.sectionTitle, styles.addressHeading]}>{t('Delivery')}</Text><Text style={styles.infoText}>{address}</Text></>}
        <Text style={[styles.sectionTitle, styles.addressHeading]}>{t('Order notes')} · {t('Optional')}</Text>
        <TextInput value={notes} onChangeText={setNotes} placeholder={t('Order notes')} placeholderTextColor="#817A70" multiline style={styles.notesInput} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>{t('Payment method')}</Text>
        <Text style={styles.help}>{t('Demo payment only. No real payment is processed.')}</Text>
        {methods.map((option) => <Pressable key={option} onPress={() => setMethod(option)} accessibilityRole="radio" accessibilityState={{ selected: method === option }} style={[styles.method, method === option && styles.methodSelected]}>
          <View style={[styles.radio, method === option && styles.radioSelected]} />
          <Text style={styles.methodText}>{t(option)}</Text>
        </Pressable>)}
      </View>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <ActionButton label={t('Place order')} loading={loading} disabled={!items.length} onPress={() => void submitOrder()} />
    </KeyboardAwareScrollView>
    <CustomerTabs active="/cart" />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { padding: 18, paddingBottom: 28 },
  kicker: { marginTop: 4, color: colors.red, fontFamily: fonts.ui.bold, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { marginBottom: 14, color: colors.ink, fontFamily: fonts.decorative, fontSize: 29 },
  panel: { marginBottom: 13, padding: 14, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 19, borderBottomLeftRadius: 19, backgroundColor: '#FFFCF6' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, paddingVertical: 8 },
  itemInfo: { flex: 1, flexDirection: 'row', gap: 8 },
  dishName: { flexShrink: 1, color: colors.ink, fontFamily: fonts.decorative, fontSize: 15 },
  quantity: { color: colors.muted, fontFamily: fonts.ui.medium, fontSize: 12 },
  amount: { color: colors.ink, fontFamily: fonts.ui.medium, fontSize: 12 },
  rule: { marginTop: 6, borderTopWidth: 1, borderColor: colors.line },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12 },
  totalLabel: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 14 },
  total: { color: colors.red, fontFamily: fonts.decorative, fontSize: 18 },
  sectionTitle: { marginBottom: 7, color: colors.ink, fontFamily: fonts.decorative, fontSize: 18 },
  addressHeading: { marginTop: 14 },
  infoText: { color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 13, lineHeight: 19 },
  notesInput: { minHeight: 66, padding: 11, borderRadius: 11, borderWidth: 1, borderColor: colors.line, color: colors.ink, fontFamily: fonts.ui.regular, fontSize: 13, textAlignVertical: 'top' },
  help: { marginBottom: 7, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 11, lineHeight: 16 },
  method: { minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 7, borderRadius: 9 },
  methodSelected: { backgroundColor: 'rgba(191,44,44,0.08)' },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: colors.muted },
  radioSelected: { borderWidth: 5, borderColor: colors.red },
  methodText: { flex: 1, color: colors.ink, fontFamily: fonts.ui.medium, fontSize: 12 },
  error: { marginBottom: 11, color: colors.redDark, fontFamily: fonts.ui.medium, fontSize: 12, lineHeight: 18 },
});
