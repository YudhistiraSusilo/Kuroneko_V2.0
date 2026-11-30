import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { CustomerTabs } from '@/components/CustomerTabs';
import { FavoriteHeartButton } from '@/components/FavoriteHeartButton';
import { KuroIcon } from '@/components/KuroIcon';
import { MobileHeader } from '@/components/MobileHeader';
import { useLanguage } from '@/i18n/LanguageContext';
import { useApp } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { formatIDR } from '@/utils/format';

export default function DishDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useLanguage();
  const { menu, addToCart, favoriteIds, toggleFavorite } = useApp();
  const dish = menu.find((item) => item.id === String(id));
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState('');

  if (!dish) return <SafeAreaView style={styles.safe}><MobileHeader back /><View style={styles.message}><Text style={styles.title}>{t('Dish details')}</Text><Text style={styles.body}>{t('Order could not be loaded')}</Text></View></SafeAreaView>;

  const favorite = favoriteIds.includes(dish.id);
  return <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
    <MobileHeader back />
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.imageFrame}>
        {dish.image ? <Image source={dish.image} resizeMode="cover" style={styles.image} accessibilityLabel={dish.name} /> : <View style={styles.placeholder}><Text style={styles.placeholderText} lang="ja">和</Text></View>}
        <FavoriteHeartButton favorite={favorite} onToggleFavorite={() => toggleFavorite(dish.id).catch((error) => { setNotice(error.message || t('Something went wrong. Please try again.')); throw error; })} label={t(favorite ? 'Remove {dish} from favorites' : 'Add {dish} to favorites', { dish: dish.name })} iconSize={24} style={styles.heart} />
      </View>
      <Text style={styles.category}>{t(dish.category)} · {t('Japanese kitchen')}</Text>
      <Text style={styles.title}>{dish.name}</Text>
      <Text style={styles.price}>{formatIDR(dish.price)}</Text>
      <Text style={styles.body}>{dish.description}</Text>
      {Boolean(notice) && <Text style={styles.notice}>{notice}</Text>}
      <View style={styles.quantityRow}>
        <Text style={styles.label}>{t('Quantity')}</Text>
        <View style={styles.stepper}>
          <Pressable onPress={() => setQuantity((value) => Math.max(1, value - 1))} accessibilityRole="button" accessibilityLabel={t('Decrease quantity')} style={styles.stepButton}><KuroIcon name="minus" color={colors.red} size={16} /></Pressable>
          <Text style={styles.quantity}>{quantity}</Text>
          <Pressable onPress={() => setQuantity((value) => value + 1)} accessibilityRole="button" accessibilityLabel={t('Increase quantity')} style={styles.stepButton}><KuroIcon name="plus" color={colors.red} size={16} /></Pressable>
        </View>
      </View>
      <ActionButton label={t('Add to cart')} onPress={() => { for (let index = 0; index < quantity; index += 1) addToCart(dish.id); setNotice(t('Added to your bag')); }} />
      <Pressable onPress={() => router.push('/cart')} accessibilityRole="link" style={styles.cartLink}><Text style={styles.cartLinkText}>{t('Your bag')}</Text><KuroIcon name="chevronRight" color={colors.red} size={17} /></Pressable>
    </ScrollView>
    <CustomerTabs active="/menu" />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { padding: 18, paddingBottom: 28 },
  imageFrame: { position: 'relative', overflow: 'hidden', width: '100%', aspectRatio: 1.15, marginBottom: 16, borderTopRightRadius: 30, borderBottomLeftRadius: 30, backgroundColor: '#E9DCCB' },
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  placeholderText: { color: colors.muted, fontFamily: fonts.decorative, fontSize: 48 },
  heart: { position: 'absolute', top: 12, right: 12, width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: '#FFFCF6' },
  category: { color: colors.matcha, fontFamily: fonts.ui.bold, fontSize: 11, letterSpacing: 0.5 },
  title: { marginTop: 4, color: colors.ink, fontFamily: fonts.decorative, fontSize: 29, lineHeight: 36 },
  price: { marginTop: 7, color: colors.red, fontFamily: fonts.decorative, fontSize: 20 },
  body: { marginTop: 12, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 14, lineHeight: 21 },
  notice: { marginTop: 10, color: colors.matcha, fontFamily: fonts.ui.medium, fontSize: 13 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 15, paddingVertical: 11, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  label: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 14 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  stepButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: 'rgba(191,44,44,0.1)' },
  quantity: { minWidth: 20, color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 15, textAlign: 'center' },
  cartLink: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'center', padding: 12 },
  cartLinkText: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 13 },
  message: { flex: 1, justifyContent: 'center', padding: 24 },
});
