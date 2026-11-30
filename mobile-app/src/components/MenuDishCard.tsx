
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { MenuItem } from '@/data/menuItems';
import { FavoriteHeartButton } from '@/components/FavoriteHeartButton';
import { KuroIcon } from '@/components/KuroIcon';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';

type Props = {
  item: MenuItem;
  favorite: boolean;
  onToggleFavorite: () => void | Promise<void>;
  onAdd: () => void;
  onViewDetails: () => void;
};

export function MenuDishCard({ item, favorite, onToggleFavorite, onAdd, onViewDetails }: Props) {
  const { t } = useLanguage();
  const price = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.price);

  return (
    <View style={styles.card}>
      <View style={styles.imageFrame}>
        {item.image
          ? <Image source={item.image} style={styles.image} resizeMode="cover" accessibilityLabel={item.name} />
          : <View style={styles.placeholder}><Text style={styles.placeholderMark} lang="ja">和</Text></View>}
        <FavoriteHeartButton
          favorite={favorite}
          onToggleFavorite={onToggleFavorite}
          label={t(favorite ? 'Remove {dish} from favorites' : 'Add {dish} to favorites', { dish: item.name })}
          style={styles.favorite}
        />
      </View>
      <View style={styles.body}>
        <Text style={styles.category}>{t(item.category)}{' · '}{t('Japanese kitchen')}</Text>
        <Pressable onPress={onViewDetails} accessibilityRole="link" accessibilityLabel={`${t('Details')}: ${item.name}`}>
          <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        </Pressable>
        <View style={styles.bottom}>
          <Text style={styles.price}>{price}</Text>
          <Pressable onPress={onAdd} accessibilityRole="button" accessibilityLabel={`${t('Add to cart')}: ${item.name}`} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
            <KuroIcon name="plus" color={colors.paper} size={19} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, height: 260, overflow: 'hidden', borderRadius: 5, borderTopRightRadius: 19, borderBottomLeftRadius: 19, backgroundColor: '#FFFCF6', borderWidth: 1, borderColor: colors.line },
  imageFrame: { width: '100%', height: 124, overflow: 'hidden', borderTopRightRadius: 19, borderTopLeftRadius: 5, backgroundColor: '#E9DCCB' },
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E9DCCB' },
  placeholderMark: { color: 'rgba(39,38,43,0.58)', fontFamily: fonts.decorative, fontSize: 34 },
  favorite: { position: 'absolute', top: 9, right: 9, width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: 'rgba(255,252,246,0.94)' },
  body: { height: 134, justifyContent: 'space-between', padding: 10 },
  category: { height: 24, color: colors.matcha, fontFamily: fonts.ui.medium, fontSize: 10, lineHeight: 12, marginBottom: 2 },
  name: { height: 42, color: colors.ink, fontFamily: fonts.decorative, fontSize: 17, lineHeight: 21 },
  bottom: { height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  price: { flexShrink: 1, color: colors.red, fontFamily: fonts.decorative, fontSize: 13 },
  addButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.red },
  pressed: { opacity: 0.78 },
});
