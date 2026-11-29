import { useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Brand } from '@/components/Brand';
import { KuroIcon } from '@/components/KuroIcon';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/i18n/LanguageContext';
import { signIn, register } from '@/services/auth';
import { useApp } from '@/state/AppContext';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';

const backgroundImage = require('../src/assets/images/hero_background.png');

export default function LoginScreen() {
  const { t } = useLanguage();
  const { setSession } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isSignUp = mode === 'signup';

  function setAuthMode(next: 'signin' | 'signup') {
    setMode(next);
    setError('');
  }

  async function handleSubmit() {
    setError('');
    const cleanUsername = username.trim().toLowerCase();
    if (isSignUp) {
      if (displayName.trim().length < 2 || displayName.trim().length > 60) {
        setError(t('Enter your name between 2 and 60 characters.'));
        return;
      }
      if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
        setError(t('Username must be 3–24 characters using letters, numbers, or underscores.'));
        return;
      }
      if (password.length < 6) {
        setError(t('Choose a password with at least 6 characters.'));
        return;
      }
    }

    setLoading(true);
    try {
      const session = isSignUp
        ? await register(displayName.trim(), cleanUsername, password)
        : await signIn(cleanUsername, password);
      await setSession(session);
      router.replace('/menu');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t('Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ImageBackground source={backgroundImage} resizeMode="cover" style={StyleSheet.absoluteFill} imageStyle={styles.backgroundImage}>
        <View style={styles.scrim} />
      </ImageBackground>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.languageRow}><LanguageSwitcher inverse /></View>
          <View style={styles.card}>
            <Brand />
            <Text style={styles.eyebrow}>{t('A taste of Japan, close to home')}</Text>
            <Text style={styles.heading}>{isSignUp ? t('Create your account') : t('Welcome to Kuro Neko')}</Text>
            <Text style={styles.intro}>{isSignUp ? t('Create a customer account to get started.') : t('Enter your username and password to continue.')}</Text>

            <View style={styles.modeSwitch} accessibilityRole="tablist">
              <Pressable onPress={() => setAuthMode('signin')} accessibilityRole="tab" accessibilityState={{ selected: !isSignUp }} style={[styles.modeButton, !isSignUp && styles.modeSelected]}>
                <Text style={[styles.modeText, !isSignUp && styles.modeTextSelected]}>{t('Sign in')}</Text>
              </Pressable>
              <Pressable onPress={() => setAuthMode('signup')} accessibilityRole="tab" accessibilityState={{ selected: isSignUp }} style={[styles.modeButton, isSignUp && styles.modeSelected]}>
                <Text style={[styles.modeText, isSignUp && styles.modeTextSelected]}>{t('Sign up')}</Text>
              </Pressable>
            </View>

            {isSignUp && <View style={styles.fieldGroup}>
              <Text style={styles.label}>{t('Full name')}</Text>
              <TextInput value={displayName} onChangeText={setDisplayName} placeholder={t('Your name')} placeholderTextColor="#817A70" autoCapitalize="words" maxLength={60} returnKeyType="next" style={styles.input} />
            </View>}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>{t('Username')}</Text>
              <TextInput value={username} onChangeText={setUsername} placeholder={t('Your username')} placeholderTextColor="#817A70" autoCapitalize="none" autoCorrect={false} maxLength={24} textContentType="username" returnKeyType="next" style={styles.input} />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>{t('Password')}</Text>
              <View style={styles.passwordBox}>
                <TextInput value={password} onChangeText={setPassword} placeholder={t('Your password')} placeholderTextColor="#817A70" secureTextEntry={!showPassword} autoCapitalize="none" textContentType={isSignUp ? 'newPassword' : 'password'} returnKeyType="done" onSubmitEditing={handleSubmit} style={styles.passwordInput} />
                <Pressable onPress={() => setShowPassword((visible) => !visible)} accessibilityRole="button" accessibilityLabel={t(showPassword ? 'Hide password' : 'Show password')} style={styles.showButton}>
                  <Text style={styles.showText}>{t(showPassword ? 'Hide password' : 'Show password')}</Text>
                </Pressable>
              </View>
            </View>

            {Boolean(error) && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <Pressable disabled={loading} onPress={handleSubmit} accessibilityRole="button" style={({ pressed }) => [styles.submit, pressed && styles.pressed, loading && styles.disabled]}>
              {loading ? <ActivityIndicator color={colors.paper} /> : <Text style={styles.submitText}>{t(isSignUp ? 'Sign up' : 'Sign in')}</Text>}
            </Pressable>
            <Pressable onPress={() => router.push('/menu')} accessibilityRole="link" style={styles.browseLink}>
              <Text style={styles.browseText}>{t('Browse the menu')}</Text><KuroIcon name="chevronRight" color={colors.ink} size={16} />
            </Pressable>
          </View>
          <Text style={styles.footer}>{t('Made with care in the Kuro Neko kitchen')}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.ink },
  backgroundImage: { opacity: 0.2 },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(39,38,43,0.84)' },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingTop: 10, paddingBottom: 24 },
  languageRow: { alignItems: 'flex-end', marginBottom: 14 },
  card: { width: '100%', maxWidth: 440, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 24, paddingBottom: 20, borderRadius: 5, borderTopRightRadius: 24, borderBottomLeftRadius: 24, borderWidth: 1, borderColor: 'rgba(39,38,43,0.15)', backgroundColor: colors.paper },
  eyebrow: { marginTop: 12, marginBottom: 3, color: colors.red, fontFamily: fonts.ui.bold, fontSize: 11, letterSpacing: 1.1, textAlign: 'center', textTransform: 'uppercase' },
  heading: { color: colors.ink, fontFamily: fonts.decorative, fontSize: 25, lineHeight: 32, textAlign: 'center' },
  intro: { marginTop: 3, color: colors.muted, fontFamily: fonts.ui.regular, fontSize: 13, lineHeight: 20, textAlign: 'center' },
  modeSwitch: { flexDirection: 'row', gap: 6, marginTop: 19, marginBottom: 15, padding: 4, borderRadius: 14, backgroundColor: 'rgba(39,38,43,0.07)' },
  modeButton: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  modeSelected: { backgroundColor: colors.red },
  modeText: { color: colors.muted, fontFamily: fonts.ui.bold, fontSize: 13 },
  modeTextSelected: { color: colors.paper },
  fieldGroup: { marginBottom: 12 },
  label: { marginBottom: 6, color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 13 },
  input: { minHeight: 48, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.line, color: colors.ink, backgroundColor: '#FFFCF6', fontFamily: fonts.ui.regular, fontSize: 15 },
  passwordBox: { minHeight: 48, flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFCF6' },
  passwordInput: { flex: 1, minHeight: 46, paddingLeft: 14, color: colors.ink, fontFamily: fonts.ui.regular, fontSize: 15 },
  showButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  showText: { color: colors.red, fontFamily: fonts.ui.bold, fontSize: 11 },
  error: { marginBottom: 11, color: '#8D2525', fontFamily: fonts.ui.medium, fontSize: 12, lineHeight: 18 },
  submit: { minHeight: 50, alignItems: 'center', justifyContent: 'center', marginTop: 3, borderRadius: 14, backgroundColor: colors.red },
  submitText: { color: colors.paper, fontFamily: fonts.ui.bold, fontSize: 15 },
  browseLink: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 5 },
  browseText: { color: colors.ink, fontFamily: fonts.ui.bold, fontSize: 13 },
  footer: { alignSelf: 'center', marginTop: 15, color: 'rgba(242,234,223,0.72)', fontFamily: fonts.ui.regular, fontSize: 11, textAlign: 'center' },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.6 },
});
