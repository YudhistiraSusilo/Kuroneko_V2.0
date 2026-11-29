import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';

export default function AppSetupScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Text style={styles.brand}>黒猫 Kuro Neko</Text>
        <Text style={styles.title}>Mobile app scaffold</Text>
        <Text style={styles.body}>Expo Router and the Kuro Neko type system are configured.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  content: { flex: 1, justifyContent: 'center', padding: 28 },
  brand: { color: colors.red, fontFamily: fonts.decorative, fontSize: 28, marginBottom: 12 },
  title: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 22, marginBottom: 8 },
  body: { color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 16, lineHeight: 24 },
});
