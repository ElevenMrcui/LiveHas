import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';

const INHALE_TIME = 4000;
const HOLD_TIME = 4000;
const EXHALE_TIME = 4000;

export default function BreathingScreen() {
  const { t } = useTranslation();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [instruction, setInstruction] = useState(t('tools.breath.inhale'));
  const [isActive, setIsActive] = useState(false);

  const startBreathing = () => {
    setIsActive(true);
    runBreathingCycle();
  };

  const stopBreathing = () => {
    setIsActive(false);
    scaleAnim.stopAnimation();
    scaleAnim.setValue(1);
    setInstruction(t('tools.breath.ready'));
  };

  const runBreathingCycle = () => {
    if (!isActive) return;

    setInstruction(t('tools.breath.inhale'));
    Animated.timing(scaleAnim, {
      toValue: 1.5,
      duration: INHALE_TIME,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished || !isActive) return;

      setInstruction(t('tools.breath.hold'));
      setTimeout(() => {
        if (!isActive) return;

        setInstruction(t('tools.breath.exhale'));
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: EXHALE_TIME,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished && isActive) {
            runBreathingCycle();
          }
        });
      }, HOLD_TIME);
    });
  };

  useEffect(() => {
    if (isActive) {
      runBreathingCycle();
    }
    return () => {
      stopBreathing();
    };
  }, [isActive]);

  return (
    <View style={styles.container}>
      <View style={styles.circleContainer}>
        <Animated.View
          style={[
            styles.circle,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.innerCircle} />
        </Animated.View>
      </View>

      <Text style={styles.instruction}>{instruction}</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={isActive ? stopBreathing : startBreathing}
      >
        <Text style={styles.buttonText}>
          {isActive ? t('tools.breath.stop') : t('tools.breath.start')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleContainer: {
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  circle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: COLORS.white,
    opacity: 0.9,
  },
  instruction: {
    fontSize: FONTS.h1.fontSize,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xl * 2,
    textAlign: 'center',
  },
  button: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.m,
    borderRadius: RADIUS.l,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonText: {
    color: COLORS.primary,
    fontSize: FONTS.h3.fontSize,
    fontWeight: 'bold',
  },
});
