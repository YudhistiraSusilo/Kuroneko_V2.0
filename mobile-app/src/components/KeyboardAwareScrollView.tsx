import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  type LayoutChangeEvent,
  type ScrollViewProps,
  type ScrollViewInstance,
} from 'react-native';

type Props = ScrollViewProps & { children: ReactNode };

export function KeyboardAwareScrollView({ contentContainerStyle, children, onLayout, onContentSizeChange, onFocusCapture, ...props }: Props) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [extraBottom, setExtraBottom] = useState(0);
  const extraBottomRef = useRef(0);
  const keyboardOpen = useRef(false);
  const viewportHeight = useRef(0);
  const contentHeight = useRef(0);

  const revealFocusedInput = useCallback(() => {
    const focusedInput = TextInput.State.currentlyFocusedInput();
    const innerView = scrollRef.current?.getInnerViewNode();
    if (!keyboardOpen.current || !focusedInput || !innerView) return;

    focusedInput.measureLayout(innerView, (_x, y, _width, height) => {
      const baseContentHeight = Math.max(0, contentHeight.current - extraBottomRef.current);
      const maxBaseOffset = Math.max(0, baseContentHeight - viewportHeight.current);
      const targetOffset = Math.max(0, y + height + 14 - viewportHeight.current);
      const requiredExtra = Math.max(0, targetOffset - maxBaseOffset);
      extraBottomRef.current = requiredExtra;
      setExtraBottom(requiredExtra);

      setTimeout(() => {
        scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(focusedInput, 14, true);
      }, 60);
    }, () => undefined);
  }, []);

  useEffect(() => {
    let scrollTimer: ReturnType<typeof setTimeout> | undefined;
    const show = Keyboard.addListener('keyboardDidShow', () => {
      keyboardOpen.current = true;
      scrollTimer = setTimeout(revealFocusedInput, 60);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      keyboardOpen.current = false;
      extraBottomRef.current = 0;
      setExtraBottom(0);
    });
    return () => {
      show.remove();
      hide.remove();
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, [revealFocusedInput]);

  const basePadding = Number(StyleSheet.flatten(contentContainerStyle)?.paddingBottom ?? 0);
  const adjustedContentStyle = extraBottom
    ? [contentContainerStyle, { paddingBottom: basePadding + extraBottom }]
    : contentContainerStyle;

  function handleLayout(event: LayoutChangeEvent) {
    viewportHeight.current = event.nativeEvent.layout.height;
    onLayout?.(event);
  }

  function handleContentSizeChange(width: number, height: number) {
    contentHeight.current = height;
    onContentSizeChange?.(width, height);
  }

  function handleFocusCapture(event: Parameters<NonNullable<ScrollViewProps['onFocusCapture']>>[0]) {
    onFocusCapture?.(event);
    if (!keyboardOpen.current) return;
    setTimeout(revealFocusedInput, 60);
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
    >
      <ScrollView
        {...props}
        ref={scrollRef}
        onLayout={handleLayout}
        onContentSizeChange={handleContentSizeChange}
        onFocusCapture={handleFocusCapture}
        contentContainerStyle={adjustedContentStyle}
        keyboardShouldPersistTaps={props.keyboardShouldPersistTaps ?? 'handled'}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
