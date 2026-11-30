import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { CustomerTabs } from '@/components/CustomerTabs';
import { KuroIcon } from '@/components/KuroIcon';
import { KeyboardAwareScrollView } from '@/components/KeyboardAwareScrollView';
import { MobileHeader } from '@/components/MobileHeader';
import { useLanguage } from '@/i18n/LanguageContext';
import { useApp } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { formatIDR } from '@/utils/format';

export default function CartScreen() {
  const { t } = useLanguage();
  const { cart, menu, setCartQuantity, removeFromCart, user } = useApp();
  const savedAddresses = user?.addresses || [];
  const initialAddress = savedAddresses.find((address) => address.id === user?.defaultAddressId) || savedAddresses[0];
  const [fulfillment, setFulfillment] = useState<'Pickup' | 'Delivery'>('Pickup');
  const [addressId, setAddressId] = useState(initialAddress?.id || 'custom');
  const [customAddress, setCustomAddress] = useState('');

  const rows = useMemo(() => cart.map((entry) => ({ entry, dish: menu.find((item) => item.id === entry.menuItemId) })).filter((row): row is { entry: typeof cart[number]; dish: NonNullable<typeof row.dish> } => Boolean(row.dish)), [cart, menu]);
  const subtotal = rows.reduce((sum, row) => sum + row.dish.price * row.entry.quantity, 0);
  const selectedAddress = savedAddresses.find((address) => address.id === addressId);
  const deliveryAddress = selectedAddress?.address || customAddress.trim();

  function continueCheckout() {
    if (!rows.length) return;
    if (!user) { router.push('/'); return; }
    if (fulfillment === 'Delivery' && !deliveryAddress) return;
    router.push({ pathname: '/checkout', params: { fulfillment, address: fulfillment === 'Delivery' ? deliveryAddress : '' } });
  }

  return <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
    <MobileHeader back />
    <KeyboardAwareScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.kicker}>{t('Your bag')}</Text><Text style={styles.title}>{t('Cart')}</Text>
      {rows.length === 0 ? <View style={styles.empty}><Text style={styles.emptyMark} lang="ja">和</Text><Text style={styles.emptyTitle}>{t('Cart is empty')}</Text><ActionButton label={t('Browse menu')} onPress={() => router.replace('/menu')} /></View> : <>
        {rows.map(({ entry, dish }) => <View key={entry.menuItemId} style={styles.item}>
          {dish.image ? <Image source={dish.image} style={styles.thumb} resizeMode="cover" /> : <View style={[styles.thumb, styles.thumbBlank]}><Text style={styles.placeholderMark} lang="ja">和</Text></View>}
          <View style={styles.itemBody}>
            <Text style={styles.dishName} numberOfLines={2}>{dish.name}</Text>
            <Text style={styles.price}>{formatIDR(dish.price)}</Text>
            <View style={styles.itemActions}>
              <View style={styles.stepper}>
                <Pressable onPress={() => setCartQuantity(entry.menuItemId, entry.quantity - 1)} accessibilityRole="button" accessibilityLabel={`${t('Decrease quantity')}: ${dish.name}`} style={styles.stepButton}><KuroIcon name="minus" color={colors.red} size={15} /></Pressable>
                <Text style={styles.quantity}>{entry.quantity}</Text>
                <Pressable onPress={() => setCartQuantity(entry.menuItemId, entry.quantity + 1)} accessibilityRole="button" accessibilityLabel={`${t('Increase quantity')}: ${dish.name}`} style={styles.stepButton}><KuroIcon name="plus" color={colors.red} size={15} /></Pressable>
              </View>
              <Pressable onPress={() => removeFromCart(entry.menuItemId)} accessibilityRole="button" style={styles.remove}><Text style={styles.removeText}>{t('Remove')}</Text></Pressable>
            </View>
          </View>
        </View>)}

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>{t('Fulfillment')}</Text>
          <View style={styles.choiceRow}>
            {(['Pickup', 'Delivery'] as const).map((option) => <Pressable key={option} onPress={() => setFulfillment(option)} accessibilityRole="radio" accessibilityState={{ selected: fulfillment === option }} style={[styles.choice, fulfillment === option && styles.choiceSelected]}><Text style={[styles.choiceText, fulfillment === option && styles.choiceTextSelected]}>{t(option)}</Text></Pressable>)}
          </View>
          {fulfillment === 'Delivery' && <View style={styles.addressSection}>
            <Text style={styles.fieldLabel}>{t('Choose delivery address')}</Text>
            {savedAddresses.map((address) => <Pressable key={address.id} onPress={() => setAddressId(address.id)} accessibilityRole="radio" accessibilityState={{ selected: address.id === addressId }} style={[styles.addressChoice, address.id === addressId && styles.addressSelected]}>
              <Text style={styles.addressLabel}>{address.label}{address.id === user?.defaultAddressId ? ` · ${t('Default address')}` : ''}</Text><Text style={styles.addressText}>{address.address}</Text>
            </Pressable>)}
            {(!savedAddresses.length || addressId === 'custom') && <TextInput value={customAddress} onChangeText={setCustomAddress} placeholder={t('Enter a delivery address')} placeholderTextColor="#817A70" multiline style={styles.addressInput} />}
            {savedAddresses.length > 0 && <Pressable onPress={() => setAddressId('custom')} style={styles.otherAddress}><Text style={styles.otherAddressText}>{t('Enter a delivery address')}</Text></Pressable>}
            <Pressable onPress={() => router.push('/profile')} style={styles.profileLink}><Text style={styles.profileLinkText}>{t('Add an address')}</Text><KuroIcon name="chevronRight" color={colors.red} size={14} /></Pressable>
          </View>}
        </View>

        <View style={styles.totalRow}><Text style={styles.totalLabel}>{t('Subtotal')}</Text><Text style={styles.total}>{formatIDR(subtotal)}</Text></View>
        {!user && <Text style={styles.signInNote}>{t('Please sign in to continue')}</Text>}
        <ActionButton label={t('Continue to checkout')} disabled={!rows.length || (fulfillment === 'Delivery' && !deliveryAddress)} onPress={continueCheckout} />
      </>}
    </KeyboardAwareScrollView>
    <CustomerTabs active="/cart" />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { padding: 18, paddingBottom: 28 },
  kicker: { marginTop: 4, color: colors.red, fontFamily: fonts.ui.bold, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { marginBottom: 14, color: colors.ink, fontFamily: fonts.decorative, fontSize: 29 },
  empty: { gap: 12, paddingVertical: 50 },
  emptyMark: { alignSelf: 'center', color: colors.red, fontFamily: fonts.decorative, fontSize: 30 },
  emptyTitle: { marginBottom: 4, color: colors.ink, fontFamily: fonts.decorative, fontSize: 20, textAlign: 'center' },
  item: { flexDirection: 'row', gap: 12, marginBottom: 12, padding: 10, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 18, borderBottomLeftRadius: 18, backgroundColor: '#FFFCF6' },
  thumb: { width: 92, height: 92, borderRadius: 10, backgroundColor: '#E9DCCB' },
  thumbBlank: { alignItems: 'center', justifyContent: 'center' },
  placeholderMark: { color: colors.muted, fontFamily: fonts.decorative, fontSize: 23 },
  itemBody: { flex: 1, justifyContent: 'center', minWidth: 0 },
  dishName: { color: colors.ink, fontFamily: fonts.decorative, fontSize: 17, lineHeight: 22 },
  price: { marginTop: 3, color: colors.red, fontFamily: fonts.decorative, fontSize: 13 },
  itemActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: 'rgba(191,44,44,0.1)' },
  quantity: { minWidth: 15, color: colors.ink, fontFamily: fonts.ui.bold, textAlign: 'center' },
  remove: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 5 },
  removeText: { color: colors.muted, fontFamily: fonts.ui.medium, fontSize: 11 },
  panel: { marginTop: 7, marginBottom: 15, padding: 14, borderRadius: 5, borderTopRightRadius: 19, borderBottomLeftRadius: 19, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFCF6' },
  sectionTitle: { marginBottom: 10, color: colors.ink, fontFamily: fonts.decorative, fontSize: 19 },
  choiceRow: { flexDirection: 'row', gap: 8 },
  choice: { flex: 1, minHeight: 43, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.line },
  choiceSelected: { borderColor: colors.red, backgroundColor: colors.red },
  choiceText: { color: colors.ink, fontFamily: fonts.ui.medium, fontSize: 12 },
  choiceTextSelected: { color: colors.paper, fontFamily: fonts.ui.bold },
  addressSection: { marginTop: 13, gap: 8 },
  fieldLabel: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 12 },
  addressChoice: { padding: 10, borderRadius: 11, borderWidth: 1, borderColor: colors.line },
  addressSelected: { borderColor: colors.red, backgroundColor: 'rgba(191,44,44,0.06)' },
  addressLabel: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 12 },
  addressText: { marginTop: 3, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 11, lineHeight: 16 },
  addressInput: { minHeight: 70, padding: 12, borderRadius: 11, borderWidth: 1, borderColor: colors.line, color: colors.ink, backgroundColor: colors.paper, fontFamily: fonts.ui.regular, fontSize: 13, textAlignVertical: 'top' },
  otherAddress: { minHeight: 34, justifyContent: 'center' },
  otherAddressText: { color: colors.red, fontFamily: fonts.ui.medium, fontSize: 11 },
  profileLink: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  profileLinkText: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 11 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14, paddingVertical: 12, borderTopWidth: 1, borderColor: colors.line },
  totalLabel: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 14 },
  total: { color: colors.red, fontFamily: fonts.decorative, fontSize: 18 },
  signInNote: { marginBottom: 10, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 12, textAlign: 'center' },
});
