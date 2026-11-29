import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { CustomerTabs } from '@/components/CustomerTabs';
import { MobileHeader } from '@/components/MobileHeader';
import { useLanguage } from '@/i18n/LanguageContext';
import { ApiError } from '@/services/api';
import { useApp, type CustomerOrder } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { formatIDR, formatCountdown, remainingPaymentMs } from '@/utils/format';

const methods = ['Bank transfer (demo)', 'E-wallet (demo)', 'Credit/Debit card (demo)'] as const;

export default function PaymentScreen() {
  const { orderId, method: methodParam } = useLocalSearchParams<{ orderId?: string; method?: string }>();
  const { t } = useLanguage();
  const { user, getOrder, payOrder } = useApp();
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [method, setMethod] = useState<(typeof methods)[number]>(methods.includes(methodParam as (typeof methods)[number]) ? methodParam as (typeof methods)[number] : methods[0]);
  const [payerName, setPayerName] = useState(user?.displayName || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const expiryRefreshStarted = useRef(false);

  async function refreshOrder() {
    if (!orderId) return;
    setRefreshing(true);
    try {
      const updated = await getOrder(String(orderId));
      setOrder(updated);
      setError('');
      setNow(Date.now());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t('Order could not be loaded'));
    } finally {
      setRefreshing(false);
      setInitialLoading(false);
    }
  }

  useEffect(() => { void refreshOrder(); }, [orderId]);
  useEffect(() => {
    if (!order || order.paymentStatus !== 'Unpaid' || order.status === 'Cancelled') return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [order]);

  const remaining = order ? remainingPaymentMs(order.createdAt, now) : 0;
  useEffect(() => {
    if (order && order.paymentStatus === 'Unpaid' && order.status !== 'Cancelled' && remaining === 0 && !expiryRefreshStarted.current) {
      expiryRefreshStarted.current = true;
      void refreshOrder();
    }
  }, [order, remaining]);

  async function completePayment() {
    if (!order) return;
    setError('');
    if (payerName.trim().length < 2) { setError(t('Enter payer name')); return; }
    if (method === 'Credit/Debit card (demo)') {
      if (cardNumber.replace(/[\s-]/g, '').length !== 16) { setError(t('Enter a 16-digit demo card number')); return; }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) { setError(t('Enter expiry in MM/YY format')); return; }
      if (!/^\d{3,4}$/.test(cardCvv)) { setError(t('Enter a 3- or 4-digit CVV')); return; }
    }
    setLoading(true);
    try {
      const updated = await payOrder(String(order.id), { method, payerName: payerName.trim(), cardNumber, cardExpiry, cardCvv });
      setOrder(updated);
      router.replace({ pathname: '/order/[id]', params: { id: String(updated.id) } });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t('Something went wrong. Please try again.'));
      if (requestError instanceof ApiError && (requestError.status === 400 || requestError.status === 402)) {
        try { setOrder(await getOrder(String(order.id))); } catch { /* Keep the payment response visible. */ }
      }
    } finally {
      setLoading(false);
    }
  }

  return <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
    <MobileHeader back />
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.kicker}>{t('Checkout')}</Text><Text style={styles.title}>{t('Payment')}</Text>
        {initialLoading ? <Text style={styles.body}>{t('Loading')}</Text> : !order ? <View style={styles.panel}><Text style={styles.body}>{error || t('Order could not be loaded')}</Text><ActionButton label={t('Refresh status')} onPress={() => void refreshOrder()} loading={refreshing} /></View> : <>
          <View style={styles.panel}>
            <View style={styles.summaryRow}><Text style={styles.codeLabel}>{t('Order code')}</Text><Text style={styles.code}>{order.orderCode}</Text></View>
            <Text style={styles.summaryTitle}>{t('Order summary')}</Text>
            {order.items.map((item, index) => <View key={`${item.name}-${index}`} style={styles.itemRow}><Text style={styles.itemName}>{item.name} × {item.quantity}</Text><Text style={styles.itemAmount}>{formatIDR(item.price * item.quantity)}</Text></View>)}
            <View style={styles.rule} /><View style={styles.summaryRow}><Text style={styles.totalLabel}>{t('Total')}</Text><Text style={styles.total}>{formatIDR(order.total)}</Text></View>
          </View>

          {order.paymentStatus === 'Unpaid' && order.status !== 'Cancelled' ? <>
            <View style={[styles.countdownPanel, remaining === 0 && styles.expiredPanel]}>
              <Text style={styles.countdownLabel}>{t(remaining === 0 ? 'Payment window expired' : 'Payment time left')}</Text>
              <Text style={styles.countdown}>{formatCountdown(remaining)}</Text>
              <Text style={styles.help}>{t('Orders are cancelled after the 15-minute payment window.')}</Text>
            </View>
            {remaining > 0 && <View style={styles.panel}>
              <Text style={styles.summaryTitle}>{t('Payment method')}</Text>
              {methods.map((option) => <Pressable accessibilityRole="radio" accessibilityState={{ selected: method === option }} onPress={() => setMethod(option)} key={option} style={[styles.methodOption, method === option && styles.methodSelected]}><Text style={styles.methodText}>{t(option)}{method === option ? '  ✓' : ''}</Text></Pressable>)}
              <Text style={styles.info}>{t('Demo payment only. No real payment is processed.')}</Text>
              <Text style={styles.label}>{t('Payer name')}</Text>
              <TextInput value={payerName} onChangeText={setPayerName} placeholder={t('Payer name')} placeholderTextColor="#817A70" style={styles.input} />
              {method === 'Credit/Debit card (demo)' && <>
                <Text style={styles.label}>{t('Card number')}</Text><TextInput value={cardNumber} onChangeText={setCardNumber} keyboardType="number-pad" placeholder="4242 4242 4242 4242" placeholderTextColor="#817A70" maxLength={19} style={styles.input} />
                <View style={styles.cardRow}>
                  <View style={styles.cardHalf}><Text style={styles.label}>{t('Card expiry (MM/YY)')}</Text><TextInput value={cardExpiry} onChangeText={setCardExpiry} placeholder="MM/YY" placeholderTextColor="#817A70" maxLength={5} style={styles.input} /></View>
                  <View style={styles.cardHalf}><Text style={styles.label}>{t('Security code (CVV)')}</Text><TextInput value={cardCvv} onChangeText={setCardCvv} keyboardType="number-pad" placeholder="CVV" placeholderTextColor="#817A70" maxLength={4} style={styles.input} /></View>
                </View>
                <Text style={styles.info}>Demo approved: 4242 4242 4242 4242 · Demo declined: 4000 0000 0000 0002</Text>
              </>}
            </View>}
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            {remaining > 0 && <ActionButton label={t('Complete demo payment')} loading={loading} onPress={() => void completePayment()} />}
          </> : <View style={styles.panel}><Text style={styles.status}>{t(order.status)}</Text><Text style={styles.body}>{t(order.paymentStatus)}</Text><ActionButton label={t('View order')} onPress={() => router.replace({ pathname: '/order/[id]', params: { id: String(order.id) } })} /></View>}
        </>}
      </ScrollView>
    </KeyboardAvoidingView>
    <CustomerTabs active="/cart" />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { padding: 18, paddingBottom: 28 },
  kicker: { marginTop: 4, color: colors.red, fontFamily: fonts.ui.bold, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { marginBottom: 13, color: colors.ink, fontFamily: fonts.decorative, fontSize: 29 },
  panel: { marginBottom: 13, padding: 14, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 19, borderBottomLeftRadius: 19, backgroundColor: '#FFFCF6' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  codeLabel: { color: colors.muted, fontFamily: fonts.ui.medium, fontSize: 11 },
  code: { color: colors.red, fontFamily: fonts.decorative, fontSize: 15 },
  summaryTitle: { marginTop: 10, marginBottom: 7, color: colors.ink, fontFamily: fonts.decorative, fontSize: 18 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, paddingVertical: 5 },
  itemName: { flex: 1, color: colors.ink, fontFamily: fonts.ui.regular, fontSize: 12 },
  itemAmount: { color: colors.ink, fontFamily: fonts.ui.medium, fontSize: 12 },
  rule: { marginTop: 7, borderTopWidth: 1, borderColor: colors.line },
  totalLabel: { marginTop: 9, color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 13 },
  total: { marginTop: 7, color: colors.red, fontFamily: fonts.decorative, fontSize: 18 },
  countdownPanel: { alignItems: 'center', marginBottom: 13, padding: 16, borderRadius: 5, borderTopRightRadius: 19, borderBottomLeftRadius: 19, backgroundColor: colors.ink },
  expiredPanel: { backgroundColor: '#7A2020' },
  countdownLabel: { color: colors.paper, fontFamily: fonts.ui.medium, fontSize: 12 },
  countdown: { marginVertical: 4, color: colors.paper, fontFamily: fonts.decorative, fontSize: 34 },
  help: { color: 'rgba(242,234,223,0.75)', fontFamily: fonts.ui.regular, fontSize: 11, textAlign: 'center' },
  methodOption: { minHeight: 42, justifyContent: 'center', marginTop: 5, paddingHorizontal: 10, borderWidth: 1, borderColor: colors.line, borderRadius: 10 },
  methodSelected: { borderColor: colors.red, backgroundColor: '#F8EDE8' },
  methodText: { color: colors.ink, fontFamily: fonts.ui.medium, fontSize: 12 },
  info: { marginTop: 7, marginBottom: 10, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 10, lineHeight: 16 },
  label: { marginTop: 9, marginBottom: 5, color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 12 },
  input: { minHeight: 45, paddingHorizontal: 12, borderRadius: 11, borderWidth: 1, borderColor: colors.line, color: colors.ink, backgroundColor: colors.paper, fontFamily: fonts.ui.regular, fontSize: 13 },
  cardRow: { flexDirection: 'row', gap: 9 },
  cardHalf: { flex: 1 },
  error: { marginBottom: 10, color: colors.redDark, fontFamily: fonts.ui.medium, fontSize: 12, lineHeight: 18 },
  status: { marginBottom: 7, color: colors.ink, fontFamily: fonts.decorative, fontSize: 21 },
  body: { marginBottom: 12, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 13 },
});
