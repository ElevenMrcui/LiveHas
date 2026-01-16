import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, FONTS, RADIUS, SHADOWS } from '../constants/theme';
import { Check } from 'lucide-react-native';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';

const LANGUAGE_KEY = 'user-language';

export default function LanguageSelectionScreen({ navigation, route }: any) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [selectedLang, setSelectedLang] = useState<'en' | 'zh' | null>(null);

  const handleSelect = (lang: 'en' | 'zh') => {
    setSelectedLang(lang);
    i18n.changeLanguage(lang);
  };

  const handleContinue = async () => {
    if (selectedLang) {
      try {
        await AsyncStorage.setItem(LANGUAGE_KEY, selectedLang);
        if (route.params?.onLanguageSelected) {
          route.params.onLanguageSelected();
        } else {
          navigation.replace('Auth');
        }
      } catch (error) {
        toast.show(getErrorMessage(error, t), { type: 'error' });
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('language.select')}</Text>
      
      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={[styles.option, selectedLang === 'en' && styles.optionSelected]}
          onPress={() => handleSelect('en')}
          activeOpacity={0.8}
        >
          <Text style={[styles.optionText, selectedLang === 'en' && styles.optionTextSelected]}>
            {t('language.english')}
          </Text>
          {selectedLang === 'en' && <Check size={24} color={COLORS.primary} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, selectedLang === 'zh' && styles.optionSelected]}
          onPress={() => handleSelect('zh')}
          activeOpacity={0.8}
        >
          <Text style={[styles.optionText, selectedLang === 'zh' && styles.optionTextSelected]}>
            {t('language.chinese')}
          </Text>
          {selectedLang === 'zh' && <Check size={24} color={COLORS.primary} />}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, !selectedLang && styles.buttonDisabled]}
        onPress={handleContinue}
        disabled={!selectedLang}
      >
        <Text style={styles.buttonText}>{t('language.continue')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SPACING.l,
  },
  title: {
    fontSize: FONTS.h1.fontSize,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.xxl,
  },
  optionsContainer: {
    marginBottom: SPACING.xxl,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    padding: SPACING.l,
    borderRadius: RADIUS.m,
    marginBottom: SPACING.m,
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOWS.light,
  },
  optionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10', // 10% opacity
  },
  optionText: {
    fontSize: FONTS.h3.fontSize,
    color: COLORS.text,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: COLORS.primary,
    height: 55,
    borderRadius: RADIUS.l,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  buttonDisabled: {
    backgroundColor: COLORS.border,
    elevation: 0,
    shadowOpacity: 0,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONTS.h3.fontSize,
    fontWeight: 'bold',
  },
});
