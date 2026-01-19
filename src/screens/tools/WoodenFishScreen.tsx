import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../../constants/theme';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errors';

const TOTAL_KEY = 'wooden-fish-total';
const DAY_PREFIX = 'wooden-fish-day:';

const toIsoDay = (d: Date) => d.toISOString().slice(0, 10);

export default function WoodenFishScreen() {
  const { t } = useTranslation();
  const toast = useToast();

  const todayKey = useMemo(() => `${DAY_PREFIX}${toIsoDay(new Date())}`, []);
  const scale = useRef(new Animated.Value(1)).current;

  const [todayCount, setTodayCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [totalRaw, todayRaw] = await Promise.all([
          AsyncStorage.getItem(TOTAL_KEY),
          AsyncStorage.getItem(todayKey),
        ]);
        setTotalCount(totalRaw ? Number(totalRaw) || 0 : 0);
        setTodayCount(todayRaw ? Number(todayRaw) || 0 : 0);
      } catch (e) {
        toast.show(getErrorMessage(e, t), { type: 'error' });
      }
    };
    load();
  }, [t, toast, todayKey]);

  const animateHit = () => {
    scale.setValue(1);
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.94, duration: 70, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1.04, duration: 90, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 110, useNativeDriver: true }),
    ]).start();
  };

  const handleHit = async () => {
    if (saving) return;
    setSaving(true);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      animateHit();

      const nextToday = todayCount + 1;
      const nextTotal = totalCount + 1;
      setTodayCount(nextToday);
      setTotalCount(nextTotal);

      await Promise.all([
        AsyncStorage.setItem(todayKey, String(nextToday)),
        AsyncStorage.setItem(TOTAL_KEY, String(nextTotal)),
      ]);
    } catch (e) {
      toast.show(getErrorMessage(e, t), { type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleResetToday = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await AsyncStorage.setItem(todayKey, '0');
      setTodayCount(0);
      toast.show(t('tools.woodenFish.resetDone'), { type: 'success' });
    } catch (e) {
      toast.show(getErrorMessage(e, t), { type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('tools.woodenFish.title')}</Text>
        <Text style={styles.subtitle}>{t('tools.woodenFish.desc')}</Text>
      </View>

      <Animated.View style={[styles.fishWrapper, { transform: [{ scale }] }]}>
        <TouchableOpacity activeOpacity={0.9} onPress={handleHit} style={styles.fishButton}>
          <Text style={styles.fishEmoji}>木鱼</Text>
          <Text style={styles.hitText}>{t('tools.woodenFish.tap')}</Text>
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>{t('tools.woodenFish.today')}</Text>
          <Text style={styles.statValue}>{todayCount}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>{t('tools.woodenFish.total')}</Text>
          <Text style={styles.statValue}>{totalCount}</Text>
        </View>
      </View>

      <TouchableOpacity activeOpacity={0.85} style={styles.resetBtn} onPress={handleResetToday}>
        <Text style={styles.resetText}>{t('tools.woodenFish.resetToday')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.l,
  },
  header: {
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONTS.h2.fontSize,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.body.fontSize,
    color: COLORS.textSecondary,
  },
  fishWrapper: {
    alignItems: 'center',
    marginTop: SPACING.l,
    marginBottom: SPACING.xl,
  },
  fishButton: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  fishEmoji: {
    fontSize: 34,
    fontWeight: '900',
    color: COLORS.black,
    marginBottom: SPACING.s,
  },
  hitText: {
    fontSize: FONTS.h3.fontSize,
    fontWeight: '700',
    color: COLORS.black,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.s,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.m,
    padding: SPACING.m,
    ...SHADOWS.light,
  },
  statLabel: {
    fontSize: FONTS.caption.fontSize,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  statValue: {
    fontSize: FONTS.h1.fontSize,
    fontWeight: '900',
    color: COLORS.text,
  },
  resetBtn: {
    marginTop: SPACING.xl,
    alignSelf: 'center',
    paddingHorizontal: SPACING.l,
    paddingVertical: SPACING.s,
    borderRadius: RADIUS.l,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  resetText: {
    fontSize: FONTS.body.fontSize,
    fontWeight: '600',
    color: COLORS.text,
  },
});
