import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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

const statuses = ['All', 'Pending', 'Preparing', 'Ready', 'Done', 'Cancelled'];
const fulfillments = ['All', 'Pickup', 'Delivery'];

export default function OrdersScreen() {
  const { t } = useLanguage();
  const { user, orders, ordersError, refreshOrders, cancelOrder } = useApp();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [status, setStatus] = useState('All');
  const [fulfillment, setFulfillment] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  useEffect(() => { if (user) void refreshOrders(); }, [user?.id]);

  const filteredOrders = useMemo(() => orders
    .filter((order) => {
      const day = order.createdAt.slice(0, 10);
      return (status === 'All' || order.status === status)
        && (fulfillment === 'All' || order.serviceType === fulfillment)
        && (!fromDate || day >= fromDate)
        && (!toDate || day <= toDate);
    })
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
  [orders, status, fulfillment, fromDate, toDate]);
  const hasFilters = status !== 'All' || fulfillment !== 'All' || Boolean(fromDate || toDate);
  const clearFilters = () => { setStatus('All'); setFulfillment('All'); setFromDate(''); setToDate(''); };
  function confirmCancellation(orderId: string) {
    Alert.alert(t('Cancel order?'), t('Only pending unpaid orders can be cancelled.'), [
      { text: t('Keep order'), style: 'cancel' },
      { text: t('Cancel order'), style: 'destructive', onPress: () => {
        setCancellingId(orderId);
        void cancelOrder(orderId).catch((error) => Alert.alert(t('Could not cancel this order.'), error instanceof Error ? error.message : undefined)).finally(() => setCancellingId(null));
      } },
    ]);
  }

  return <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
    <MobileHeader />
    <KeyboardAwareScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.kicker}>{t('Account')}</Text><Text style={styles.title}>{t('Order history')}</Text>
      {!user ? <View style={styles.empty}><Text style={styles.body}>{t('Please sign in to continue')}</Text><ActionButton label={t('Sign in')} onPress={() => router.push('/')} /></View> : ordersError ? <View style={styles.empty}><Text style={styles.body}>{ordersError}</Text><ActionButton label={t('Refresh status')} onPress={() => void refreshOrders()} /></View> : <>
        <View style={styles.filters}>
          <Text style={styles.filterLabel}>{t('Status')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {statuses.map((value) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: status === value }} onPress={() => setStatus(value)} style={[styles.chip, status === value && styles.chipSelected]}><Text style={[styles.chipText, status === value && styles.chipTextSelected]}>{t(value)}</Text></Pressable>)}
          </ScrollView>
          <Text style={styles.filterLabel}>{t('Fulfillment')}</Text>
          <View style={styles.chips}>
            {fulfillments.map((value) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: fulfillment === value }} onPress={() => setFulfillment(value)} style={[styles.chip, fulfillment === value && styles.chipSelected]}><Text style={[styles.chipText, fulfillment === value && styles.chipTextSelected]}>{t(value)}</Text></Pressable>)}
          </View>
          <View style={styles.dateRow}>
            <View style={styles.dateField}><Text style={styles.filterLabel}>{t('From date')}</Text><TextInput value={fromDate} onChangeText={setFromDate} placeholder="YYYY-MM-DD" placeholderTextColor="#817A70" keyboardType="numbers-and-punctuation" maxLength={10} accessibilityLabel={t('From date')} style={styles.dateInput} /></View>
            <View style={styles.dateField}><Text style={styles.filterLabel}>{t('To date')}</Text><TextInput value={toDate} onChangeText={setToDate} placeholder="YYYY-MM-DD" placeholderTextColor="#817A70" keyboardType="numbers-and-punctuation" maxLength={10} accessibilityLabel={t('To date')} style={styles.dateInput} /></View>
          </View>
          {hasFilters && <Pressable onPress={clearFilters} accessibilityRole="button" style={styles.clear}><Text style={styles.clearText}>{t('Clear filters')}</Text></Pressable>}
        </View>
        {orders.length === 0 ? <View style={styles.empty}><Text style={styles.emptyTitle}>{t('No orders yet')}</Text><Text style={styles.body}>{t('A little piece of Japan, prepared with care.')}</Text><ActionButton label={t('Browse menu')} onPress={() => router.replace('/menu')} /></View>
          : filteredOrders.length === 0 ? <View style={styles.empty}><Text style={styles.emptyTitle}>{t('No orders match these filters')}</Text><ActionButton label={t('Clear filters')} secondary onPress={clearFilters} /></View>
            : filteredOrders.map((order) => <View key={String(order.id)} style={styles.card}>
              <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/order/[id]', params: { id: String(order.id) } })}>
              <View style={styles.top}><Text style={styles.code}>{order.orderCode}</Text><Text style={styles.status}>{t(order.status)}</Text></View>
              <Text style={styles.date}>{new Date(order.createdAt).toLocaleDateString()}</Text>
              <Text numberOfLines={1} style={styles.body}>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(' · ')}</Text>
              <View style={styles.bottom}><Text style={styles.amount}>{formatIDR(order.total)}</Text><Text style={styles.payment}>{t(order.paymentStatus)}</Text></View>
              <View style={styles.link}><Text style={styles.linkText}>{t('View order')}</Text><KuroIcon name="chevronRight" color={colors.red} size={15} /></View>
              </Pressable>
              {order.status === 'Pending' && order.paymentStatus !== 'Paid' && <ActionButton label={t('Cancel order')} secondary loading={cancellingId === String(order.id)} onPress={() => confirmCancellation(String(order.id))} />}
            </View>)}
      </>}
    </KeyboardAwareScrollView><CustomerTabs active="/orders" />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper }, scroll: { padding: 18, paddingBottom: 28 },
  kicker: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { marginBottom: 13, color: colors.ink, fontFamily: fonts.decorative, fontSize: 29 },
  filters: { marginBottom: 14, padding: 12, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 16, borderBottomLeftRadius: 16, backgroundColor: '#FFFCF6' },
  filterLabel: { marginBottom: 6, color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 11 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingBottom: 9 }, chip: { minHeight: 32, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 11, borderRadius: 16, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper }, chipSelected: { borderColor: colors.red, backgroundColor: colors.red }, chipText: { color: colors.ink, fontFamily: fonts.ui.medium, fontSize: 10 }, chipTextSelected: { color: '#fff', fontFamily: fonts.ui.bold },
  dateRow: { flexDirection: 'row', gap: 9 }, dateField: { flex: 1 }, dateInput: { height: 40, paddingHorizontal: 9, borderWidth: 1, borderColor: colors.line, borderRadius: 9, color: colors.ink, backgroundColor: '#fff', fontFamily: fonts.ui.regular, fontSize: 11 },
  clear: { alignSelf: 'flex-end', paddingTop: 8 }, clearText: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 11 },
  card: { marginBottom: 12, padding: 14, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 18, borderBottomLeftRadius: 18, backgroundColor: '#FFFCF6' }, top: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 }, code: { flexShrink: 1, color: colors.red, fontFamily: fonts.decorative, fontSize: 17 }, status: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 11 }, date: { marginTop: 5, marginBottom: 7, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 11 }, body: { color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 12, lineHeight: 19 }, bottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }, amount: { color: colors.ink, fontFamily: fonts.decorative, fontSize: 17 }, payment: { color: colors.muted, fontFamily: fonts.ui.medium, fontSize: 11 }, link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 2, marginTop: 9 }, linkText: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 12 }, empty: { alignItems: 'center', gap: 8, padding: 22, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 20, borderBottomLeftRadius: 20 }, emptyTitle: { marginBottom: 6, color: colors.ink, fontFamily: fonts.decorative, fontSize: 21 },
});
