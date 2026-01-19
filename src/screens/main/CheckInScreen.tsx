import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing, SafeAreaView, ScrollView } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SPACING, FONTS, SHADOWS, RADIUS } from '../../constants/theme';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { Smile } from 'lucide-react-native';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errors';

type WeekDayItem = {
  label: string;
  dateStr: string;
  dayNumber: number;
  checked: boolean;
  isToday: boolean;
};

const toIsoDay = (d: Date) => d.toISOString().slice(0, 10);

const addDaysUtc = (d: Date, diff: number) => {
  const next = new Date(d);
  next.setUTCDate(next.getUTCDate() + diff);
  return next;
};

const startOfUtcDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
const endOfUtcDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));

const calcStreak = (checkedDays: Set<string>, todayIso: string) => {
  let streak = 0;
  let cursor = new Date(`${todayIso}T00:00:00.000Z`);
  while (true) {
    const dayStr = toIsoDay(cursor);
    if (!checkedDays.has(dayStr)) break;
    streak += 1;
    cursor = addDaysUtc(cursor, -1);
  }
  return streak;
};

const buildLast7Days = (checkedDays: Set<string>, today: Date) => {
  const base = startOfUtcDay(today);
  const todayStr = toIsoDay(base);

  const items: WeekDayItem[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = addDaysUtc(base, -i);
    const dateStr = toIsoDay(d);
    const label = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getUTCDay()];
    items.push({
      label,
      dateStr,
      dayNumber: d.getUTCDate(),
      checked: checkedDays.has(dateStr),
      isToday: dateStr === todayStr,
    });
  }
  return items;
};

export default function CheckInScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { user } = useAuth();
  const [checkedIn, setCheckedIn] = useState(false);
  const [streakDays, setStreakDays] = useState(0);
  const [weekDays, setWeekDays] = useState<WeekDayItem[]>([]);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    startBreathingAnimation();
    fetchCheckinStatus();
  }, []);

  const fetchCheckinStatus = async () => {
    if (!user) return;

    const now = new Date();
    const today = startOfUtcDay(now);
    const todayIso = toIsoDay(today);

    const rangeStart = startOfUtcDay(addDaysUtc(today, -90));
    const rangeEnd = endOfUtcDay(today);

    try {
      const { data, error } = await supabase
        .from('checkins')
        .select('created_at')
        .eq('user_id', user.id)
        .gte('created_at', rangeStart.toISOString())
        .lte('created_at', rangeEnd.toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      const checkedDays = new Set<string>();
      (data ?? []).forEach((row: any) => {
        if (!row?.created_at) return;
        checkedDays.add(toIsoDay(new Date(row.created_at)));
      });

      const isTodayChecked = checkedDays.has(todayIso);
      const streak = calcStreak(checkedDays, todayIso);
      const week = buildLast7Days(checkedDays, today);

      setCheckedIn(isTodayChecked);
      setStreakDays(streak);
      setWeekDays(week);

      if (isTodayChecked) startFadeIn();
    } catch (e) {
      toast.show(getErrorMessage(e, t), { type: 'error' });
    }
  };

  const startFadeIn = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  const startBreathingAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleCheckIn = async () => {
    if (!user) {
      toast.show(t('common.needLogin'), { type: 'error' });
      return;
    }

    if (checkedIn) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCheckedIn(true);
    startFadeIn();

    try {
      const { error } = await supabase.from('checkins').insert({
        user_id: user.id,
        status: 'good',
        mood_tag: 'Alive',
        shared: false,
      });

      if (error) throw error;

      await fetchCheckinStatus();
    } catch (error: any) {
      setCheckedIn(false);
      toast.show(getErrorMessage(error, t), { type: 'error' });
    }
  };

  const renderCalendar = () => {
    return (
      <View style={styles.calendarContainer}>
        <Text style={styles.calendarTitle}>
          {t('checkIn.continuous', { days: streakDays })}
        </Text>
        <View style={styles.calendarRow}>
          {weekDays.map((d) => (
            <View key={d.dateStr} style={styles.dayItem}>
              <Text style={styles.dayLabel}>{d.label}</Text>
              <View
                style={[
                  styles.dayCircle,
                  d.checked ? styles.dayChecked : styles.dayUnchecked,
                  d.isToday ? styles.dayToday : null,
                ]}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    d.checked ? styles.dayNumberChecked : null,
                    d.isToday && !d.checked ? styles.dayNumberActive : null,
                  ]}
                >
                  {d.dayNumber}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  if (!checkedIn) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.promptText}>{t('checkIn.prompt')}</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleCheckIn}
          >
            <Animated.View
              style={[
                styles.checkInButton,
                { transform: [{ scale: scaleAnim }] }
              ]}
            >
              <Text style={styles.buttonText}>{t('checkIn.buttonText')}</Text>
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Smile size={40} color={COLORS.text} strokeWidth={1.5} />
          <Text style={styles.appName}>{t('checkIn.livingIt')}</Text>
          <Text style={styles.appSlogan}>{t('checkIn.timeGood')}</Text>
        </View>

        {/* Main Circle */}
        <Animated.View style={[styles.mainCircleContainer, { opacity: fadeAnim }]}>
          <LinearGradient
            colors={['#A2D2FF', '#77DD77']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientCircle}
          >
            <View style={styles.innerCircleBorder}>
              <Text style={styles.aliveText}>{t('checkIn.todayAlive')}</Text>
            </View>
          </LinearGradient>
          <Text style={styles.subText}>你签订的名字，身生到一如既往。</Text>
        </Animated.View>

        {/* Calendar */}
        <Animated.View style={{ opacity: fadeAnim, width: '100%' }}>
          {renderCalendar()}
        </Animated.View>

        {/* Footer Buttons */}


      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F0FDF4',
  },
  scrollContent: {
    padding: SPACING.l,
    alignItems: 'center',
    minHeight: '100%',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  promptText: {
    fontSize: FONTS.h3.fontSize,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
    fontWeight: '600',
  },
  checkInButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  buttonText: {
    fontSize: FONTS.h2.fontSize,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  
  header: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl * 2,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.s,
  },
  appSlogan: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  mainCircleContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl * 2,
  },
  gradientCircle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
    marginBottom: SPACING.l,
    ...SHADOWS.medium,
  },
  innerCircleBorder: {
    width: '100%',
    height: '100%',
    borderRadius: 130,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aliveText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
  },
  subText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.m,
  },
  
  calendarContainer: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: RADIUS.l,
    padding: SPACING.m,
    marginBottom: SPACING.xl,
  },
  calendarTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.m,
    textAlign: 'center',
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayItem: {
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  dayCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  dayUnchecked: {
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayChecked: {
    backgroundColor: COLORS.primary,
  },
  dayToday: {
    borderWidth: 2,
    borderColor: COLORS.coral,
  },
  dayNumber: {
    fontSize: 14,
    color: COLORS.text,
  },
  dayNumberChecked: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  dayNumberActive: {
    fontWeight: 'bold',
  },

});
