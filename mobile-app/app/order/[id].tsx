import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { CustomerTabs } from '@/components/CustomerTabs';
import { MobileHeader } from '@/components/MobileHeader';
import { useLanguage } from '@/i18n/LanguageContext';
import { useApp, type CustomerOrder } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { formatIDR, remainingPaymentMs } from '@/utils/format';

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useLanguage();
  const { getOrder, cancelOrder } = useApp();
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [now, setNow] = useState(Date.now());
  const refresh = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try { setOrder(await getOrder(String(id))); setError(''); setNow(Date.now()); }
    catch (e) { setError(e instanceof Error ? e.message : t('Order could not be loaded')); }
    finally { setLoading(false); }
  }, [id, getOrder, t]);
  useEffect(() => { void refresh(); }, [refresh]);
  const remaining = order ? remainingPaymentMs(order.createdAt, now) : 0;
  const canCancel = order?.status === 'Pending' && order.paymentStatus !== 'Paid';
  function confirmCancellation() {
    Alert.alert(t('Cancel order?'), t('Only pending unpaid orders can be cancelled.'), [
      { text: t('Keep order'), style: 'cancel' },
      { text: t('Cancel order'), style: 'destructive', onPress: () => { void performCancellation(); } },
    ]);
  }
  async function performCancellation() {
    if (!order) return;
    setCancelling(true);
    setActionError('');
    try { setOrder(await cancelOrder(String(order.id))); }
    catch (e) { setActionError(e instanceof Error ? e.message : t('Could not cancel this order.')); }
    finally { setCancelling(false); }
  }
  useEffect(() => {
    if (!order || order.paymentStatus !== 'Unpaid' || order.status === 'Cancelled') return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [order]);
  return <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
    <MobileHeader back />
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.kicker}>{t('Order confirmation')}</Text><Text style={styles.title}>{t('Track order')}</Text>
      {loading ? <Text style={styles.body}>{t('Loading')}</Text> : error ? <View style={styles.panel}><Text style={styles.body}>{error}</Text><ActionButton label={t('Refresh status')} onPress={() => void refresh()} /></View> : order && <>
        <View style={styles.hero}><Text style={styles.codeLabel}>{t('Order code')}</Text><Text style={styles.code}>{order.orderCode}</Text><Text style={styles.orderStatus}>{t(order.status)}</Text></View>
        <View style={styles.panel}><Text style={styles.heading}>{t('Current status')}</Text><Text style={styles.body}>{t(order.status)}</Text><Text style={styles.heading}>{t('Payment status')}</Text><Text style={styles.body}>{t(order.paymentStatus)}{order.paymentMethod ? ` · ${t(order.paymentMethod)}` : ''}</Text><Text style={styles.heading}>{t('Fulfillment')}</Text><Text style={styles.body}>{t(order.serviceType || 'Pickup')}{order.address ? ` · ${order.address}` : ''}</Text></View>
        <View style={styles.panel}><Text style={styles.heading}>{t('Order summary')}</Text>{order.items.map((item, index) => <View key={`${item.name}-${index}`} style={styles.row}><Text style={styles.body}>{item.name} × {item.quantity}</Text><Text style={styles.amount}>{formatIDR(item.price * item.quantity)}</Text></View>)}<View style={styles.row}><Text style={styles.totalLabel}>{t('Total')}</Text><Text style={styles.total}>{formatIDR(order.total)}</Text></View></View>
        {order.paymentStatus === 'Unpaid' && order.status !== 'Cancelled' && remaining > 0 && <ActionButton label={t('Continue payment')} onPress={() => router.push({ pathname: '/payment', params: { orderId: String(order.id) } })} />}
        {canCancel && <ActionButton label={t('Cancel order')} secondary loading={cancelling} onPress={confirmCancellation} />}
        {Boolean(actionError) && <Text accessibilityRole="alert" style={styles.error}>{actionError}</Text>}
        <ActionButton label={t('Refresh status')} secondary onPress={() => void refresh()} />
      </>}
    </ScrollView><CustomerTabs active="/orders" />
  </SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.paper }, scroll: { padding: 18, paddingBottom: 24, gap: 9 }, kicker: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' }, title: { marginBottom: 14, color: colors.ink, fontFamily: fonts.decorative, fontSize: 29 }, hero: { alignItems: 'center', marginBottom: 13, padding: 20, borderTopRightRadius: 22, borderBottomLeftRadius: 22, backgroundColor: colors.ink }, codeLabel: { color: colors.paper, fontFamily: fonts.ui.medium, fontSize: 12 }, code: { marginVertical: 5, color: colors.paper, fontFamily: fonts.decorative, fontSize: 25 }, orderStatus: { color: '#E8B4A7', fontFamily: fonts.ui.bold, fontSize: 13 }, panel: { marginBottom: 13, padding: 15, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 18, borderBottomLeftRadius: 18, backgroundColor: '#FFFCF6' }, heading: { marginTop: 5, marginBottom: 4, color: colors.ink, fontFamily: fonts.decorative, fontSize: 18 }, body: { flex: 1, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 13, lineHeight: 20 }, error: { color: colors.redDark, fontFamily: fonts.ui.medium, fontSize: 12, lineHeight: 18 }, row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, paddingVertical: 5 }, amount: { color: colors.ink, fontFamily: fonts.ui.medium, fontSize: 12 }, totalLabel: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 13 }, total: { color: colors.red, fontFamily: fonts.decorative, fontSize: 17 } });
