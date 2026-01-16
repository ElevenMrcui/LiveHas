import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { COLORS, SPACING, FONTS, RADIUS, SHADOWS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../context/ToastContext';

export default function LoginScreen({ navigation }: any) {
  const { t } = useTranslation();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { signInWithPhone, loading: authLoading } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      toast.show(t('common.fillAllFields'), { type: 'error' });
      return;
    }
    
    setIsLoggingIn(true);
    try {
      const response = await signInWithPhone(email, password);
      if (response.success) {
        setTimeout(() => {
          supabase.auth.getSession().then(({ data }) => {
            if (!data.session) {
              toast.show(t('auth.noSession'), { type: 'error' });
            }
          });
        }, 1200);
      }
    } catch {
      toast.show(t('common.errorDesc'), { type: 'error' });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const isLoading = authLoading || isLoggingIn;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('auth.loginTitle')}</Text>
          <Text style={styles.subtitle}>{t('auth.loginSubtitle')}</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder={t('auth.emailPlaceholder')}
            placeholderTextColor="#95a5a6"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder={t('auth.passwordPlaceholder')}
            placeholderTextColor="#95a5a6"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          
          <TouchableOpacity 
            style={styles.loginButton} 
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.buttonText}>{t('auth.loginButton')}</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.footerLink}>{t('auth.registerLink')}</Text>
          </TouchableOpacity>
          <Text style={styles.divider}>|</Text>
          <TouchableOpacity onPress={() => toast.show(t('tools.comingSoon'), { type: 'info' })}>
            <Text style={styles.footerLink}>{t('auth.forgotPassword')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background, // Cream White
  },
  inner: {
    flex: 1,
    padding: 30,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 50,
  },
  title: {
    fontSize: FONTS.h1.fontSize,
    fontWeight: '700',
    color: COLORS.primary, // Healing Green
    marginBottom: 10,
  },
  subtitle: {
    fontSize: FONTS.body.fontSize,
    color: COLORS.textSecondary,
  },
  form: {
    width: '100%',
  },
  input: {
    backgroundColor: COLORS.card,
    height: 55,
    borderRadius: 15, // Custom radius for inputs
    paddingHorizontal: 20,
    marginBottom: 15,
    fontSize: 16,
    color: COLORS.text,
    ...SHADOWS.light,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    height: 55,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    ...SHADOWS.medium,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },
  footerLink: {
    color: '#95a5a6',
    fontSize: 14,
  },
  divider: {
    color: '#dfe6e9',
    marginHorizontal: 15,
  }
});
