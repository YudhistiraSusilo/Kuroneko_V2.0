import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Brand } from '@/components/Brand';
import { CartBagIcon } from '@/components/CartBagIcon';
import { KuroIcon } from '@/components/KuroIcon';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { MenuDishCard } from '@/components/MenuDishCard';
import { menuCategories, type MenuFilter } from '@/data/menuItems';
import { useLanguage } from '@/i18n/LanguageContext';
import { useApp } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';

export default function MenuScreen() {
  const { t } = useLanguage();
  const { menu, cart, favoriteIds, addToCart, toggleFavorite } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<MenuFilter>('All dishes');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return menu.filter((item) => {
      const matchesCategory = selectedCategory === 'All dishes' || item.category === selectedCategory;
      const matchesSearch = !query || `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [menu, search, selectedCategory]);

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  function addDishToCart(id: string, name: string) {
    addToCart(id);
    setNotice(`${t('Added to your bag')}: ${name}`);
    setTimeout(() => setNotice(''), 2200);
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.topBar}>
        <Brand layout="horizontal" />
        <View style={styles.topActions}>
          <LanguageSwitcher inverse />
          <Pressable onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel={t('Profile')} style={styles.profileButton}>
            <KuroIcon name="profile" color={colors.paper} size={19} />
          </Pressable>
        </View>
      </View>

      <View style={styles.intro}>
        <Text style={styles.eyebrow}>{t('Japanese kitchen')}</Text>
        <Text style={styles.heading}>{t('Made fresh for you')}</Text>
        <Text style={styles.subtitle}>{t('A little piece of Japan, prepared with care.')}</Text>
      </View>

      <View style={styles.searchBox}>
        <KuroIcon name="search" color={colors.muted} size={20} />
        <TextInput value={search} onChangeText={setSearch} placeholder={t('Search sushi, ramen, drinks')} placeholderTextColor="#817A70" accessibilityLabel={t('Search sushi, ramen, drinks')} returnKeyType="search" style={styles.searchInput} />
        {Boolean(search) && <Pressable onPress={() => setSearch('')} accessibilityRole="button" accessibilityLabel="Clear search" style={styles.clearButton}><KuroIcon name="close" color={colors.muted} size={16} /></Pressable>}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        {menuCategories.map((category) => {
          const selected = category === selectedCategory;
          return <Pressable key={category} onPress={() => setSelectedCategory(category)} accessibilityRole="button" accessibilityState={{ selected }} style={[styles.category, selected && styles.categorySelected]}>
            <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{t(category)}</Text>
          </Pressable>;
        })}
      </ScrollView>

      <View style={styles.resultBar}>
        <View><Text style={styles.resultTitle}>{t('Our menu')}</Text><Text style={styles.resultCount}>{visibleItems.length} {t('menu items')}</Text></View>
        <Pressable onPress={() => router.push('/cart')} accessibilityRole="button" accessibilityLabel={`${t('Your bag')}: ${cartCount}`} hitSlop={8} style={styles.bagBadge}>
          <CartBagIcon color={colors.red} size={20} />
          <Text style={styles.bagCount}>{String(cartCount)}</Text>
        </Pressable>
      </View>

      {Boolean(notice) && <View accessibilityRole="alert" style={styles.notice}><Text style={styles.noticeText}>{notice}</Text></View>}
      {visibleItems.length === 0
        ? <View style={styles.emptyState}><Text style={styles.emptyMark} lang="ja">料理</Text><Text style={styles.emptyTitle}>{t('No dishes found')}</Text><Text style={styles.emptyText}>{t('Try a different search or category.')}</Text></View>
        : <FlatList
            data={visibleItems}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.cardRow}
            contentContainerStyle={styles.menuList}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => <MenuDishCard
              item={item}
              favorite={favoriteIds.includes(item.id)}
              onToggleFavorite={() => { void toggleFavorite(item.id).catch((error) => setNotice(error.message || t('Something went wrong. Please try again.'))); }}
              onAdd={() => addDishToCart(item.id, item.name)}
              onViewDetails={() => router.push({ pathname: '/dish/[id]', params: { id: item.id } })}
            />}
          />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  topBar: { minHeight: 70, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 16, backgroundColor: colors.ink },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  profileButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: 'rgba(242,234,223,0.1)' },
  intro: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 13 },
  eyebrow: { marginBottom: 2, color: colors.red, fontFamily: fonts.ui.bold, fontSize: 10, letterSpacing: 1.3, textTransform: 'uppercase' },
  heading: { color: colors.ink, fontFamily: fonts.decorative, fontSize: 27, lineHeight: 34 },
  subtitle: { marginTop: 2, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 12, lineHeight: 18 },
  searchBox: { minHeight: 48, flexDirection: 'row', alignItems: 'center', marginHorizontal: 18, paddingHorizontal: 13, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFCF6' },
  searchInput: { flex: 1, minHeight: 45, marginLeft: 8, color: colors.ink, fontFamily: fonts.ui.regular, fontSize: 13 },
  clearButton: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
  categoryRow: { gap: 8, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 22 },
  category: { minHeight: 39, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, borderRadius: 13, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFCF6' },
  categorySelected: { borderColor: colors.red, backgroundColor: colors.red },
  categoryText: { color: colors.ink, fontFamily: fonts.ui.medium, fontSize: 12 },
  categoryTextSelected: { color: colors.paper, fontFamily: fonts.ui.bold },
  resultBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 19, marginBottom: 10, paddingTop: 4, borderTopWidth: 1, borderColor: colors.line },
  resultTitle: { color: colors.ink, fontFamily: fonts.decorative, fontSize: 20, lineHeight: 26 },
  resultCount: { color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 10 },
  bagBadge: { minWidth: 48, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 10, borderRadius: 13, backgroundColor: 'rgba(191,44,44,0.1)' },
  bagIcon: { color: colors.red, fontSize: 18 },
  bagCount: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 12 },
  notice: { marginHorizontal: 18, marginBottom: 7, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 11, backgroundColor: '#E3E5D9' },
  noticeText: { color: colors.ink, fontFamily: fonts.ui.medium, fontSize: 11 },
  menuList: { paddingHorizontal: 16, paddingBottom: 28 },
  cardRow: { gap: 12, marginBottom: 12 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyMark: { marginBottom: 8, color: colors.red, fontFamily: fonts.decorative, fontSize: 22 },
  emptyTitle: { color: colors.ink, fontFamily: fonts.decorative, fontSize: 21 },
  emptyText: { marginTop: 5, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 13, textAlign: 'center' },
});
