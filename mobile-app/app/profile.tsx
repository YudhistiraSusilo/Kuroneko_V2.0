import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ActionButton } from '@/components/ActionButton';
import { CustomerTabs } from '@/components/CustomerTabs';
import { FavoriteHeartButton } from '@/components/FavoriteHeartButton';
import { KeyboardAwareScrollView } from '@/components/KeyboardAwareScrollView';
import { MobileHeader } from '@/components/MobileHeader';
import { KuroIcon } from '@/components/KuroIcon';
import { useLanguage } from '@/i18n/LanguageContext';
import { useApp, type CustomerAddress } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { formatIDR } from '@/utils/format';

const blankAddress = (): CustomerAddress => ({ id: '', label: '', recipient: '', phone: '', address: '' });
export default function ProfileScreen() {
  const { t } = useLanguage();
  const { user, menu, favoriteIds, toggleFavorite, updateProfile, signOut } = useApp();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [addresses, setAddresses] = useState<CustomerAddress[]>(user?.addresses || []);
  const [defaultId, setDefaultId] = useState(user?.defaultAddressId || '');
  const [draft, setDraft] = useState<CustomerAddress | null>(null);
  const [removingFavoriteIds, setRemovingFavoriteIds] = useState<Set<string>>(() => new Set());
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { setDisplayName(user?.displayName || ''); setEmail(user?.email || ''); setPhone(user?.phone || ''); setAddresses(user?.addresses || []); setDefaultId(user?.defaultAddressId || ''); }, [user]);
  if (!user) return <SafeAreaView edges={['top', 'bottom']} style={styles.safe}><MobileHeader back /><View style={styles.guest}><Text style={styles.title}>{t('Profile')}</Text><Text style={styles.body}>{t('Please sign in to continue')}</Text><ActionButton label={t('Sign in')} onPress={() => router.replace('/')} /></View><CustomerTabs active="/profile" /></SafeAreaView>;
  async function saveProfile() {
    setSaving(true); setMessage('');
    try { await updateProfile({ displayName: displayName.trim(), email: email.trim(), phone: phone.trim(), addresses, defaultAddressId: defaultId }); setMessage(t('Profile updated')); }
    catch (e) { setMessage(e instanceof Error ? e.message : t('Something went wrong. Please try again.')); }
    finally { setSaving(false); }
  }
  async function saveAddress() {
    if (!draft) return;
    if (!draft.label.trim() || !draft.recipient.trim() || !draft.address.trim()) { setMessage(t('Please complete the address fields')); return; }
    const id = draft.id || `address-${Date.now()}`;
    const next = [...addresses.filter((item) => item.id !== id), { ...draft, id }];
    const nextDefault = defaultId || id;
    setSaving(true); setMessage('');
    try { await updateProfile({ addresses: next, defaultAddressId: nextDefault }); setAddresses(next); setDefaultId(nextDefault); setDraft(null); setMessage(t('Address saved')); }
    catch (e) { setMessage(e instanceof Error ? e.message : t('Something went wrong. Please try again.')); }
    finally { setSaving(false); }
  }
  async function removeAddress(id: string) {
    const next = addresses.filter((item) => item.id !== id);
    const nextDefault = defaultId === id ? (next[0]?.id || '') : defaultId;
    try { await updateProfile({ addresses: next, defaultAddressId: nextDefault }); setAddresses(next); setDefaultId(nextDefault); setMessage(t('Address removed')); }
    catch (e) { setMessage(e instanceof Error ? e.message : t('Something went wrong. Please try again.')); }
  }
  async function setDefault(id: string) {
    setDefaultId(id);
    try { await updateProfile({ defaultAddressId: id }); }
    catch (e) { setMessage(e instanceof Error ? e.message : t('Something went wrong. Please try again.')); }
  }
  async function removeFavorite(id: string) {
    setRemovingFavoriteIds((current) => new Set(current).add(id));
    try {
      await toggleFavorite(id);
      setTimeout(() => setRemovingFavoriteIds((current) => { const next = new Set(current); next.delete(id); return next; }), 380);
    } catch (error) {
      setRemovingFavoriteIds((current) => { const next = new Set(current); next.delete(id); return next; });
      setMessage(error instanceof Error ? error.message : t('Something went wrong. Please try again.'));
      throw error;
    }
  }
  const favoriteDishes = menu.filter((dish) => favoriteIds.includes(String(dish.id)) || favoriteIds.includes(dish.name) || removingFavoriteIds.has(String(dish.id)));
  return <SafeAreaView edges={['top', 'bottom']} style={styles.safe}><MobileHeader />
    <KeyboardAwareScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.kicker}>{t('Account')}</Text><Text style={styles.title}>{t('Profile')}</Text>
      <View style={styles.panel}><Text style={styles.heading}>{t('Profile information')}</Text><Text style={styles.label}>{t('Full name')}</Text><TextInput value={displayName} onChangeText={setDisplayName} style={styles.input} placeholderTextColor={colors.muted} /><Text style={styles.label}>{t('Email')}</Text><TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" style={styles.input} placeholderTextColor={colors.muted} /><Text style={styles.label}>{t('Phone')}</Text><TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.input} placeholderTextColor={colors.muted} /><Text style={styles.meta}>@{user.username}</Text><ActionButton label={t('Save profile')} onPress={() => void saveProfile()} loading={saving} /></View>
      <View style={styles.panel}><Text style={styles.heading}>{t('Addresses')}</Text>{addresses.map((address) => <View key={address.id} style={styles.addressCard}><View style={styles.addressTop}><Text style={styles.addressLabel}>{address.label}{defaultId === address.id ? ` · ${t('Default address')}` : ''}</Text><Pressable onPress={() => setDraft(address)}><Text style={styles.link}>{t('Edit address')}</Text></Pressable></View><Text style={styles.body}>{address.recipient} · {address.phone}</Text><Text style={styles.body}>{address.address}</Text><View style={styles.addressActions}>{defaultId !== address.id && <Pressable onPress={() => void setDefault(address.id)}><Text style={styles.link}>{t('Set as default')}</Text></Pressable>}<Pressable onPress={() => Alert.alert(t('Delete'), t('Remove this address?'), [{ text: t('Cancel'), style: 'cancel' }, { text: t('Delete'), style: 'destructive', onPress: () => void removeAddress(address.id) }])}><Text style={styles.delete}>{t('Delete')}</Text></Pressable></View></View>)}
        {!draft ? <ActionButton label={t('Add address')} secondary onPress={() => setDraft(blankAddress())} /> : <View style={styles.editor}><Text style={styles.heading}>{t(draft.id ? 'Edit address' : 'Add address')}</Text>{([['label', 'Label'], ['recipient', 'Recipient name'], ['phone', 'Phone'], ['address', 'Full address']] as const).map(([key, label]) => <View key={key}><Text style={styles.label}>{t(label)}</Text><TextInput value={draft[key]} onChangeText={(value) => setDraft({ ...draft, [key]: value })} multiline={key === 'address'} style={[styles.input, key === 'address' && styles.multiline]} placeholderTextColor={colors.muted} /></View>)}<ActionButton label={t('Save address')} onPress={() => void saveAddress()} loading={saving} /><Pressable onPress={() => setDraft(null)} style={styles.cancel}><Text style={styles.link}>{t('Cancel')}</Text></Pressable></View>}</View>
      <View style={styles.panel}><Text style={styles.heading}>{t('Favorites')}</Text>{favoriteDishes.length ? favoriteDishes.map((dish) => { const id = String(dish.id); return <View key={dish.id} style={styles.favoriteRow}><Pressable style={styles.favoriteInfo} onPress={() => router.push({ pathname: '/dish/[id]', params: { id: dish.id } })}><Text style={styles.favoriteName}>{dish.name}</Text><Text style={styles.meta}>{formatIDR(dish.price)}</Text></Pressable><FavoriteHeartButton favorite={!removingFavoriteIds.has(id)} disabled={removingFavoriteIds.has(id)} onToggleFavorite={() => removeFavorite(id)} label={t('Remove {dish} from favorites', { dish: dish.name })} style={styles.favoriteButton} /></View>; }) : <Text style={styles.body}>{t('No favorites yet')}</Text>}</View>
      {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}<ActionButton label={t('Sign out')} secondary onPress={() => void signOut().then(() => router.replace('/'))} />
    </KeyboardAwareScrollView><CustomerTabs active="/profile" />
  </SafeAreaView>;
}
const styles = StyleSheet.create({ flex: { flex: 1 }, safe: { flex: 1, backgroundColor: colors.paper }, scroll: { padding: 18, paddingBottom: 30 }, guest: { flex: 1, justifyContent: 'center', padding: 22, gap: 12 }, kicker: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' }, title: { marginBottom: 14, color: colors.ink, fontFamily: fonts.decorative, fontSize: 29 }, panel: { marginBottom: 13, padding: 14, borderWidth: 1, borderColor: colors.line, borderTopRightRadius: 18, borderBottomLeftRadius: 18, backgroundColor: '#FFFCF6' }, heading: { marginBottom: 8, color: colors.ink, fontFamily: fonts.decorative, fontSize: 19 }, label: { marginTop: 9, marginBottom: 5, color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 12 }, input: { minHeight: 45, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.line, borderRadius: 10, color: colors.ink, fontFamily: fonts.ui.regular, fontSize: 13, backgroundColor: colors.paper }, multiline: { minHeight: 76, paddingTop: 10, textAlignVertical: 'top' }, meta: { marginTop: 6, marginBottom: 11, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 11 }, body: { color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 12, lineHeight: 19 }, message: { marginBottom: 10, color: colors.red, fontFamily: fonts.ui.medium, fontSize: 12 }, addressCard: { marginBottom: 9, padding: 11, borderWidth: 1, borderColor: colors.line, borderRadius: 11 }, addressTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 4 }, addressLabel: { flexShrink: 1, color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 12 }, addressActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }, link: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 11 }, delete: { color: '#922D2D', fontFamily: fonts.ui.bold, fontSize: 11 }, editor: { marginTop: 10, padding: 11, borderRadius: 12, backgroundColor: colors.paper }, cancel: { alignItems: 'center', padding: 10 }, favoriteRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1, borderColor: colors.line }, favoriteInfo: { flex: 1 }, favoriteButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }, favoriteName: { color: colors.ink, fontFamily: fonts.decorative, fontSize: 17 } });
