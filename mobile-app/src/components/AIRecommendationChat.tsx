import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'expo-router';
import {
  ActivityIndicator, Animated, Image, KeyboardAvoidingView, PanResponder, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions,
  type ScrollViewInstance,
} from 'react-native';
import { api } from '@/services/api';
import { useApp } from '@/state/AppContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { formatIDR } from '@/utils/format';

type Suggestion = { id: string | number; name: string; price: number; reason: string };
type ChatMessage = { id: string; role: 'user' | 'assistant'; text: string; recommendations?: Suggestion[] };
type RecommendationResponse = { message: string; recommendations: Suggestion[] };

const quickPrompts = ['Cozy and comforting', 'Light and refreshing', 'A little treat'];

function BouncyMessage({ children, mine }: { children: React.ReactNode; mine: boolean }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(progress, { toValue: 1, speed: 18, bounciness: 7, useNativeDriver: true }).start();
  }, [progress]);
  return <Animated.View style={{ opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [9, 0] }) }], alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '94%' }}>
    <View style={[styles.bubble, mine ? styles.userBubble : styles.assistantBubble]}>{children}</View>
  </Animated.View>;
}

export function AIRecommendationChat() {
  const { ready, user, menu, addToCart } = useApp();
  const { t } = useLanguage();
  const pathname = usePathname();
  const { width, height } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [position, setPosition] = useState({ x: 16, y: Math.max(24, height - 142) });
  const dragStart = useRef(position);
  const positionRef = useRef(position);
  const didDrag = useRef(false);
  const requestId = useRef(0);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const panelWidth = Math.min(370, width - 24);
  const panelHeight = Math.min(480, height - 172);
  const panelLeft = Math.max(12, Math.min(position.x, width - panelWidth - 12));
  const panelTop = Math.max(18, Math.min(position.y - panelHeight - 14, height - panelHeight - 94));

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  useEffect(() => {
    setPosition((current) => ({
      x: Math.max(8, Math.min(current.x, width - 64)),
      y: Math.max(12, Math.min(current.y, height - 76)),
    }));
  }, [width, height]);

  const canUseChat = ready && user?.role === 'client' && pathname !== '/';

  useEffect(() => {
    if (canUseChat) return;
    requestId.current += 1;
    setOpen(false);
    setDraft('');
    setMessages([]);
    setAddedIds([]);
    setSending(false);
  }, [canUseChat, user?.id]);

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponderCapture: (_, gesture) => Math.abs(gesture.dx) + Math.abs(gesture.dy) > 8,
    onPanResponderGrant: () => { dragStart.current = positionRef.current; didDrag.current = true; },
    onPanResponderMove: (_, gesture) => {
      const next = {
        x: Math.max(8, Math.min(width - 64, dragStart.current.x + gesture.dx)),
        y: Math.max(12, Math.min(height - 76, dragStart.current.y + gesture.dy)),
      };
      positionRef.current = next;
      setPosition(next);
    },
    onPanResponderRelease: () => { setTimeout(() => { didDrag.current = false; }, 120); },
    onPanResponderTerminate: () => { didDrag.current = false; },
  })).current;

  async function send(value = draft) {
    const message = value.trim();
    if (!canUseChat || !message || sending) return;
    const activeRequest = ++requestId.current;
    setMessages((current) => [...current, { id: `${Date.now()}-user`, role: 'user', text: message }]);
    setDraft('');
    setSending(true);
    try {
      const result = await api.post<RecommendationResponse>('/api/ai/recommendations', { message });
      if (activeRequest !== requestId.current) return;
      setMessages((current) => [...current, {
        id: `${Date.now()}-assistant`, role: 'assistant', text: result.message,
        recommendations: result.recommendations || [],
      }]);
    } catch (error) {
      if (activeRequest !== requestId.current) return;
      setMessages((current) => [...current, {
        id: `${Date.now()}-error`, role: 'assistant',
        text: error instanceof Error ? error.message : t('Suggestions are unavailable. Try again.'),
      }]);
    } finally {
      if (activeRequest === requestId.current) setSending(false);
    }
  }

  if (!canUseChat) return null;

  return <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
    {open && <KeyboardAvoidingView
      pointerEvents="auto"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.panel, { left: panelLeft, top: panelTop, width: panelWidth, height: panelHeight }]}
    >
      <View style={styles.header}>
        <View style={styles.headerIdentity}><Text style={styles.mark} lang="ja">猫</Text><View><Text style={styles.title}>{t("Kuro's suggestions")}</Text><Text style={styles.subtitle}>{t('AI menu suggestions')}</Text></View></View>
        <Pressable onPress={() => setOpen(false)} accessibilityRole="button" accessibilityLabel={t('Close chat')} hitSlop={10}><Text style={styles.close}>×</Text></Pressable>
      </View>
      <ScrollView ref={scrollRef} style={styles.messages} contentContainerStyle={styles.messageContent} keyboardShouldPersistTaps="handled" onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
        {!messages.length && <View style={styles.welcome}>
          <Text style={styles.welcomeText}>{t('Tell Kuro what kind of mood or meal you want.')}</Text>
          <View style={styles.prompts}>{quickPrompts.map((prompt) => <Pressable key={prompt} onPress={() => void send(t(prompt))} style={styles.prompt}><Text style={styles.promptText}>{t(prompt)}</Text></Pressable>)}</View>
        </View>}
        {messages.map((message) => <View key={message.id} style={styles.messageGroup}>
          <BouncyMessage mine={message.role === 'user'}><Text style={[styles.messageText, message.role === 'user' && styles.userMessageText]}>{message.text}</Text></BouncyMessage>
          {!!message.recommendations?.length && message.recommendations.map((dish) => {
            const menuItem = menu.find((item) => item.id === String(dish.id));
            const id = String(dish.id);
            if (!menuItem || menuItem.available === false) return null;
            const added = addedIds.includes(id);
            return <View key={id} style={styles.dishCard}>
              {menuItem.image ? <Image source={menuItem.image} style={styles.dishImage} /> : <View style={[styles.dishImage, styles.imageFallback]}><Text lang="ja">和</Text></View>}
              <View style={styles.dishCopy}><Text style={styles.dishName}>{menuItem.name}</Text><Text style={styles.dishReason}>{dish.reason}</Text><Text style={styles.dishPrice}>{formatIDR(menuItem.price)}</Text></View>
              <Pressable disabled={added} onPress={() => { addToCart(menuItem.id); setAddedIds((current) => [...current, id]); }} style={[styles.addButton, added && styles.addedButton]}><Text style={styles.addButtonText}>{t(added ? 'Added to cart' : 'Add to cart')}</Text></Pressable>
            </View>;
          })}
        </View>)}
        {sending && <View style={styles.thinking}><ActivityIndicator size="small" color={colors.red} /><Text style={styles.thinkingText}>{t('Thinking…')}</Text></View>}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput value={draft} onChangeText={setDraft} maxLength={500} placeholder={t('Try cozy, light, or comforting…')} placeholderTextColor="#817A70" returnKeyType="send" onSubmitEditing={() => void send()} editable={!sending} style={styles.input} accessibilityLabel={t('Describe the mood or meal you want')} />
        <Pressable disabled={!draft.trim() || sending} onPress={() => void send()} accessibilityRole="button" accessibilityLabel={t('Send')} style={[styles.sendButton, (!draft.trim() || sending) && styles.sendDisabled]}><Text style={styles.sendText}>➤</Text></Pressable>
      </View>
      <Text style={styles.privacy}>{t('Kuro Neko does not store this chat.')}</Text>
    </KeyboardAvoidingView>}
    <Pressable
      {...pan.panHandlers}
      onPress={() => { if (!didDrag.current) setOpen((current) => !current); }}
      accessibilityRole="button"
      accessibilityLabel={t(open ? 'Close chat' : 'Ask Kuro for dish suggestions')}
      accessibilityState={{ expanded: open }}
      style={[styles.fab, { left: position.x, top: position.y }]}
    ><Text style={styles.fabText} lang="ja">猫</Text></Pressable>
  </View>;
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', zIndex: 1100, elevation: 12, overflow: 'hidden', borderRadius: 18, borderTopRightRadius: 5, backgroundColor: '#FFF9F0', borderWidth: 1, borderColor: colors.line },
  header: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 13, backgroundColor: colors.ink },
  headerIdentity: { flexDirection: 'row', alignItems: 'center', gap: 10 }, mark: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(242,234,223,.35)', color: '#F3C39A', textAlign: 'center', textAlignVertical: 'center', fontSize: 19, overflow: 'hidden' },
  title: { color: colors.paper, fontFamily: fonts.ui.bold, fontSize: 13 }, subtitle: { marginTop: 2, color: 'rgba(242,234,223,.72)', fontFamily: fonts.ui.regular, fontSize: 10 }, close: { color: colors.paper, fontSize: 26, lineHeight: 30 },
  messages: { flex: 1 }, messageContent: { gap: 10, padding: 12 }, welcome: { padding: 11, borderRadius: 12, borderTopRightRadius: 4, backgroundColor: '#FFFDF9', borderWidth: 1, borderColor: colors.line }, welcomeText: { color: colors.ink, fontFamily: fonts.ui.regular, fontSize: 12, lineHeight: 18 }, prompts: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 9 }, prompt: { paddingHorizontal: 9, paddingVertical: 7, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(191,44,44,.25)', backgroundColor: '#FFF7F1' }, promptText: { color: colors.redDark, fontFamily: fonts.ui.medium, fontSize: 9 },
  messageGroup: { gap: 7 }, bubble: { paddingHorizontal: 11, paddingVertical: 9, borderRadius: 13, borderTopRightRadius: 4 }, userBubble: { backgroundColor: colors.redDark }, assistantBubble: { backgroundColor: '#F2EADF' }, messageText: { color: colors.ink, fontFamily: fonts.ui.regular, fontSize: 12, lineHeight: 18 }, userMessageText: { color: colors.paper },
  dishCard: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: 8, borderRadius: 11, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFDF9' }, dishImage: { width: 48, height: 48, borderRadius: 7 }, imageFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper }, dishCopy: { flex: 1, minWidth: 110 }, dishName: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 11 }, dishReason: { marginTop: 2, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 9, lineHeight: 13 }, dishPrice: { marginTop: 2, color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 9 }, addButton: { minHeight: 32, width: '100%', alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: colors.red }, addedButton: { backgroundColor: colors.matcha }, addButtonText: { color: colors.paper, fontFamily: fonts.ui.bold, fontSize: 10 },
  thinking: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', padding: 8 }, thinkingText: { color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 11 }, composer: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingTop: 8, borderTopWidth: 1, borderColor: 'rgba(39,38,43,.08)' }, input: { flex: 1, minHeight: 42, paddingHorizontal: 13, borderRadius: 22, borderWidth: 1, borderColor: colors.line, color: colors.ink, backgroundColor: '#fff', fontFamily: fonts.ui.regular, fontSize: 12 }, sendButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: colors.red }, sendDisabled: { opacity: .5 }, sendText: { color: '#fff', fontSize: 18 }, privacy: { paddingBottom: 7, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 8, textAlign: 'center' },
  fab: { position: 'absolute', zIndex: 1101, elevation: 13, width: 58, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 29, borderWidth: 2, borderColor: colors.paper, backgroundColor: colors.red, shadowColor: '#27262B', shadowOpacity: .25, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } }, fabText: { color: colors.paper, fontSize: 23 },
});
