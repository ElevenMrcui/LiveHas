import React from 'react';
import { DevSettings, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import i18n from '../i18n';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';

type State = {
  hasError: boolean;
  message: string;
};

export default class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: any) {
    const message = typeof error?.message === 'string' ? error.message : '';
    return { hasError: true, message };
  }

  componentDidCatch() {}

  private handleReload = () => {
    if (Platform.OS === 'web') {
      window.location.reload();
      return;
    }
    if (typeof (DevSettings as any)?.reload === 'function') {
      (DevSettings as any).reload();
    }
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <View style={styles.container}>
        <Text style={styles.title}>{i18n.t('common.fatalError')}</Text>
        <Text style={styles.desc}>{i18n.t('common.errorDesc')}</Text>
        {this.state.message ? <Text style={styles.detail}>{this.state.message}</Text> : null}
        <TouchableOpacity style={styles.button} onPress={this.handleReload} activeOpacity={0.85}>
          <Text style={styles.buttonText}>{i18n.t('common.reload')}</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.l,
  },
  title: {
    fontSize: FONTS.h2.fontSize,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.s,
    textAlign: 'center',
  },
  desc: {
    fontSize: FONTS.body.fontSize,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.m,
  },
  detail: {
    fontSize: FONTS.caption.fontSize,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.l,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.s,
    borderRadius: RADIUS.l,
    ...SHADOWS.medium,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONTS.h3.fontSize,
    fontWeight: '700',
  },
});
