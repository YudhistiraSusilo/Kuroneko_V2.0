import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, type PressableInstance, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { KuroIcon } from '@/components/KuroIcon';
import { colors } from '@/theme/colors';

type Anchor = { x: number; y: number };
type ShowPaws = (x: number, y: number) => void;
type Props = {
  favorite: boolean;
  label: string;
  onToggleFavorite: () => void | Promise<void>;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
  activeColor?: string;
  inactiveColor?: string;
  disabled?: boolean;
};

const PawContext = createContext<ShowPaws>(() => undefined);

export function FavoriteHeartFeedbackLayer({ children }: { children: ReactNode }) {
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const paws = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current;
  const runId = useRef(0);

  const showPaws = useCallback((x: number, y: number) => {
    const currentRun = ++runId.current;
    paws.forEach((paw) => { paw.stopAnimation(); paw.setValue(0); });
    setAnchor({ x, y });
    Animated.stagger(95, paws.map((paw) => Animated.timing(paw, {
      toValue: 1, duration: 620, easing: Easing.out(Easing.cubic), useNativeDriver: true,
    }))).start(({ finished }) => {
      if (finished && currentRun === runId.current) setAnchor(null);
    });
  }, [paws]);

  return <PawContext.Provider value={showPaws}>
    {children}
    <View pointerEvents="none" style={styles.overlay}>
      {anchor && <Animated.View style={[styles.trail, {
        left: anchor.x - 15,
        top: anchor.y - 28,
      }]}>
        {paws.map((paw, index) => <Animated.View key={index} style={[styles.paw, {
          opacity: paw.interpolate({ inputRange: [0, 0.1, 0.55, 1], outputRange: [0, 1, 0.65, 0] }),
          transform: [
            { translateY: paw.interpolate({ inputRange: [0, 1], outputRange: [0, -16] }) },
            { scale: paw.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0.5, 1, 0.85] }) },
          ],
        }, index === 1 ? styles.pawMiddle : index === 2 ? styles.pawTop : null]}>
          <Svg width={10} height={10} viewBox="0 0 24 24" fill={colors.red}>
            <Ellipse cx="12" cy="16" rx="6" ry="5" />
            <Circle cx="5.5" cy="9" r="2.8" /><Circle cx="10" cy="5.5" r="2.8" /><Circle cx="15" cy="5.5" r="2.8" /><Circle cx="19" cy="9" r="2.8" />
          </Svg>
        </Animated.View>)}
      </Animated.View>}
    </View>
  </PawContext.Provider>;
}

export function FavoriteHeartButton({ favorite, label, onToggleFavorite, style, iconSize = 20, activeColor = colors.red, inactiveColor = colors.ink, disabled = false }: Props) {
  const showPaws = useContext(PawContext);
  const buttonRef = useRef<PressableInstance>(null);
  const scale = useRef(new Animated.Value(1)).current;
  const [shownFavorite, setShownFavorite] = useState(favorite);

  useEffect(() => setShownFavorite(favorite), [favorite]);

  function press() {
    if (disabled) return;
    setShownFavorite((current) => !current);
    const nextFavorite = !shownFavorite;
    if (nextFavorite) buttonRef.current?.measureInWindow((x, y, width, height) => showPaws(x + width / 2, y + height / 2));
    try {
      const result = onToggleFavorite();
      if (result && typeof result.then === 'function') void result.catch(() => setShownFavorite(favorite));
    } catch {
      setShownFavorite(favorite);
    }
    scale.stopAnimation();
    scale.setValue(1);
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.78, duration: 90, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1.2, speed: 24, bounciness: 8, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, speed: 22, bounciness: 5, useNativeDriver: true }),
    ]).start();
  }

  return <Pressable ref={buttonRef} disabled={disabled} onPress={press} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: shownFavorite, disabled }} style={style}>
    <Animated.View style={{ transform: [{ scale }] }}>
      <KuroIcon name="heart" color={shownFavorite ? activeColor : inactiveColor} size={iconSize} filled={shownFavorite} />
    </Animated.View>
  </Pressable>;
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 10000, elevation: 10000 },
  trail: { position: 'absolute', width: 30, height: 26 },
  paw: { position: 'absolute', left: 6, top: 14 },
  pawMiddle: { left: 14, top: 6 },
  pawTop: { left: 6, top: -2 },
});
