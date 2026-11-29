import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { KuroIcon } from '@/components/KuroIcon';
import { useLanguage } from '@/i18n/LanguageContext';
import { languageOptions } from '@/i18n/translations';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';

export function LanguageSwitcher({ inverse = false }: { inverse?: boolean }) {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const current = languageOptions.find((option) => option.code === language) || languageOptions[0];

  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={`Language: ${current.label}`} accessibilityState={{ expanded: open }} onPress={() => setOpen(true)} style={[styles.trigger, inverse && styles.inverseTrigger]}>
      <Text style={[styles.triggerLabel, inverse && styles.inverseText]}>{current.label}</Text>
      <KuroIcon name="chevronDown" color={inverse ? colors.paper : colors.ink} size={12} />
    </Pressable>
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close language menu" onPress={() => setOpen(false)} style={styles.scrim}>
        <View style={styles.options}>
          {languageOptions.map((option) => <Pressable key={option.code} accessibilityRole="radio" accessibilityState={{ selected: option.code === language }} onPress={() => { setLanguage(option.code); setOpen(false); }} style={styles.option}>
            <Text style={[styles.optionLabel, option.code === language && styles.selectedOption]}>{option.label}</Text>
            {option.code === language && <View style={styles.selectedMark} />}
          </Pressable>)}
        </View>
      </Pressable>
    </Modal>
  </>;
}

const styles = StyleSheet.create({
  trigger: { width: 58, minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, borderWidth: 1, borderColor: colors.line, borderRadius: 999, backgroundColor: 'rgba(39,38,43,0.03)' },
  inverseTrigger: { borderColor: 'rgba(242,234,223,0.28)', backgroundColor: 'rgba(242,234,223,0.08)' },
  triggerLabel: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 11, letterSpacing: 0.6 },
  inverseText: { color: colors.paper },
  scrim: { flex: 1, alignItems: 'flex-end', paddingTop: 76, paddingRight: 12, backgroundColor: 'rgba(39,38,43,0.18)' },
  options: { width: 84, padding: 5, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: '#FFFCF6', shadowColor: colors.ink, shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 5 },
  option: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, borderRadius: 8 },
  optionLabel: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 12, letterSpacing: 0.5 },
  selectedOption: { color: colors.red },
  selectedMark: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.red },
});
