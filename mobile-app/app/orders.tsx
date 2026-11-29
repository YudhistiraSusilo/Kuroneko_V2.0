import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { CustomerTabs } from '@/components/CustomerTabs';
import { KuroIcon } from '@/components/KuroIcon';
import { MobileHeader } from '@/components/MobileHeader';
import { useLanguage } from '@/i18n/LanguageContext';
import { useApp } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { formatIDR } from '@/utils/format';

export default function OrdersScreen() {
  const { t } = useLanguage();
  const { user, orders, ordersError, refreshOrders } = useApp();
  useEffect(() => { if (user) void refreshOrders(); }, [user?.id]);
  return <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
    <MobileHeader />
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.kicker}>{t('Account')}</Text><Text style={styles.title}>{t('Order history')}</Text>
      {!user ? <View style={styles.empty}><Text style={styles.body}>{t('Please sign in to continue')}</Text><ActionButton label={t('Sign in')} onPress={() => router.push('/')} /></View> : ordersError ? <View style={styles.empty}><Text style={styles.body}>{ordersError}</Text><ActionButton label={t('Refresh status')} onPress={() => void refreshOrders()} /></View> : orders.length === 0 ? <View style={styles.empty}><Text style={styles.emptyTitle}>{t('No orders yet')}</Text><Text style={styles.body}>{t('A little piece of Japan, prepared with care.')}</Text><ActionButton label={t('Browse menu')} onPress={() => router.replace('/menu')} /></View> : orders.map((order) => <Pressable accessibilityRole="button" key={String(order.id)} onPress={() => router.push({ pathname: '/order/[id]', params: { id: String(order.id) } })} style={styles.card}>
        <View style={styles.top}><Text style={styles.code}>{order.orderCode}</Text><Text style={styles.status}>{t(order.status)}</Text></View>
        <Text style={styles.date}>{new Date(order.createdAt).toLocaleDateString()}</Text>
        <Text numberOfLines={1} style={styles.body}>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(' · ')}</Text>
        <View style={styles.bottom}><Text style={styles.amount}>{formatIDR(order.total)}</Text><Text style={styles.payment}>{t(order.paymentStatus)}</Text></View>
        <View style={styles.link}><Text style={styles.linkText}>{t('View order')}</Text><KuroIcon name="chevronRight" color={colors.red} size={15} /></View>
      </Pressable>)}
    </ScrollView><CustomerTabs active="/orders" />
  </SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.paper }, scroll: { padding: 18, paddingBottom: 28 }, kicker: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' }, title: { marginBottom: 15, color: colors.ink, fontFamily: fonts.decorative, fontSize: 29 }, card: { marginBottom: 12, padding: 14, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 18, borderBottomLeftRadius: 18, backgroundColor: '#FFFCF6' }, top: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 }, code: { flexShrink: 1, color: colors.red, fontFamily: fonts.decorative, fontSize: 17 }, status: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 11 }, date: { marginTop: 5, marginBottom: 7, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 11 }, body: { color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 12, lineHeight: 19 }, bottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }, amount: { color: colors.ink, fontFamily: fonts.decorative, fontSize: 17 }, payment: { color: colors.muted, fontFamily: fonts.ui.medium, fontSize: 11 }, link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 2, marginTop: 9 }, linkText: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 12 }, empty: { alignItems: 'center', padding: 22, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 20, borderBottomLeftRadius: 20 }, emptyTitle: { marginBottom: 6, color: colors.ink, fontFamily: fonts.decorative, fontSize: 21 } });
