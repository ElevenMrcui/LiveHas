import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing, SafeAreaView, ScrollView } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SPACING, FONTS, SHADOWS, RADIUS } from '../../constants/theme';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { Smile, Share2, Image as ImageIcon } from 'lucide-react-native';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errors';

export default function CheckInScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { user } = useAuth();
  const [checkedIn, setCheckedIn] = useState(false);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    startBreathingAnimation();
    checkTodayStatus();
  }, []);

  const checkTodayStatus = async () => {
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];
    const startOfDay = `${today}T00:00:00.000Z`;
    const endOfDay = `${today}T23:59:59.999Z`;

    try {
      const { data, error } = await supabase
        .from('checkins')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_at', startOfDay)
        .lte('created_at', endOfDay)
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        setCheckedIn(true);
        startFadeIn();
      }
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
    } catch (error: any) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
    }
  };

  const renderCalendar = () => {
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const currentDay = new Date().getDay();

    return (
      <View style={styles.calendarContainer}>
        <Text style={styles.calendarTitle}>
          {t('checkIn.continuous', { days: 7 })}
        </Text>
        <View style={styles.calendarRow}>
          {days.map((d, index) => {
             const isToday = index === currentDay;
             const isChecked = true;
             
             return (
               <View key={index} style={styles.dayItem}>
                 <Text style={styles.dayLabel}>{d}</Text>
                 <View style={[
                   styles.dayCircle, 
                   isChecked && styles.dayChecked,
                   isToday && styles.dayToday
                 ]}>
                   <Text style={[
                     styles.dayNumber, 
                     (isChecked || isToday) && styles.dayNumberActive
                   ]}>
                     {12 + index}
                   </Text>
                 </View>
               </View>
             );
          })}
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
        <View style={styles.footer}>
          <TouchableOpacity style={styles.footerButton}>
            <Text style={styles.footerButtonText}>{t('checkIn.shareScript')}</Text>
            <Share2 size={20} color={COLORS.text} style={{ marginLeft: 8 }} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.footerButton, styles.footerButtonHighlight]}>
            <Text style={[styles.footerButtonText, { color: COLORS.primary }]}>{t('checkIn.sharePoster')}</Text>
            <ImageIcon size={20} color={COLORS.primary} style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </View>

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
  dayChecked: {
  },
  dayToday: {
    backgroundColor: COLORS.secondary,
  },
  dayNumber: {
    fontSize: 14,
    color: COLORS.text,
  },
  dayNumberActive: {
    fontWeight: 'bold',
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: SPACING.m,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  footerButtonHighlight: {
    backgroundColor: COLORS.primary + '20',
    borderColor: COLORS.primary,
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
});
