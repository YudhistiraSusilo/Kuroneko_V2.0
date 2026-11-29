import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';

const logo = require('../assets/images/kuroneko-logo.png');

export function Brand({ layout = 'stacked' }: { layout?: 'stacked' | 'horizontal' }) {
  const horizontal = layout === 'horizontal';
  const japanese = horizontal ? '\u9ed2\u732b \u00b7 \u65e5\u672c\u306e\u53f0\u6240' : '\u65e5\u672c\u306e\u5473\u3092\u3001\u3042\u306a\u305f\u306e\u3082\u3068\u3078';
  return (
    <View style={[styles.brand, horizontal && styles.horizontal]}>
      <Image source={logo} accessibilityLabel="Kuro Neko logo" resizeMode="contain" style={[styles.logo, horizontal && styles.smallLogo]} />
      <View style={[styles.wordmark, horizontal && styles.horizontalWordmark]}>
        <Text style={[styles.name, horizontal && styles.smallName]}>KURO NEKO</Text>
        <Text style={[styles.japanese, horizontal && styles.smallJapanese]} lang="ja">{japanese}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center' },
  horizontal: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logo: { width: 100, height: 100, marginBottom: 13 },
  smallLogo: { width: 46, height: 46, marginBottom: 0 },
  wordmark: { alignItems: 'center' },
  horizontalWordmark: { alignItems: 'flex-start' },
  name: { color: colors.ink, fontFamily: fonts.decorative, fontSize: 31, lineHeight: 40, letterSpacing: 1.2 },
  smallName: { color: colors.paper, fontSize: 18, lineHeight: 24, letterSpacing: 1.1 },
  japanese: { color: colors.red, fontFamily: fonts.decorative, fontSize: 12, marginTop: 2 },
  smallJapanese: { color: '#D9BEB1', fontSize: 10, marginTop: 0 },
});
