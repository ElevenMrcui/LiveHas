import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../constants/theme';

export type ToastType = 'success' | 'error' | 'info';

type ToastProps = {
  message: string;
  type: ToastType;
  translateY: Animated.Value;
  topOffset: number;
};

const bgByType: Record<ToastType, string> = {
  success: COLORS.success,
  error: COLORS.error,
  info: COLORS.blue,
};

export default function Toast({ message, type, translateY, topOffset }: ToastProps) {
  return (
    <Animated.View style={[styles.wrapper, { transform: [{ translateY }], top: topOffset }]} pointerEvents="none">
      <View style={[styles.container, { backgroundColor: bgByType[type] }]}>
        <Text style={styles.text} numberOfLines={2}>
          {message}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: 'center',
  },
  container: {
    maxWidth: 520,
    width: '92%',
    borderRadius: RADIUS.m,
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.s,
  },
  text: {
    color: COLORS.white,
    fontSize: FONTS.body.fontSize,
    fontWeight: '600',
    textAlign: 'center',
  },
});
