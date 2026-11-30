import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { KuroIcon } from '@/components/KuroIcon';
import { colors } from '@/theme/colors';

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

export function FavoriteHeartButton({ favorite, label, onToggleFavorite, style, iconSize = 20, activeColor = colors.red, inactiveColor = colors.ink, disabled = false }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const [shownFavorite, setShownFavorite] = useState(favorite);

  useEffect(() => setShownFavorite(favorite), [favorite]);

  function press() {
    if (disabled) return;
    setShownFavorite((current) => !current);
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

  return <Pressable disabled={disabled} onPress={press} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: shownFavorite, disabled }} style={style}>
    <Animated.View style={{ transform: [{ scale }] }}>
      <KuroIcon name="heart" color={shownFavorite ? activeColor : inactiveColor} size={iconSize} filled={shownFavorite} />
    </Animated.View>
  </Pressable>;
}
