import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { Wind, Palette, CircleDot, BookOpen } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../context/ToastContext';

const { width } = Dimensions.get('window');
const GAP = SPACING.m;
const CARD_WIDTH = (width - SPACING.l * 2 - GAP) / 2;

const TOOLS = [
  { id: 'breath', icon: Wind, color: COLORS.blue, bg: '#E3F2FD' },
  { id: 'woodenFish', icon: CircleDot, color: COLORS.yellow, bg: '#FFF9C4' },
  { id: 'canvas', icon: Palette, color: COLORS.coral, bg: '#FFCCBC' },
  { id: 'answerBook', icon: BookOpen, color: COLORS.primary, bg: '#C8E6C9' },
];

export default function ToolsScreen({ navigation }: any) {
  const { t } = useTranslation();
  const toast = useToast();

  const handleToolPress = (toolId: string, toolTitle: string) => {
    switch (toolId) {
      case 'breath':
        navigation.navigate('Breathing');
        break;
      case 'woodenFish':
        navigation.navigate('WoodenFish');
        break;
      case 'canvas':
        navigation.navigate('MoodCanvas');
        break;
      case 'answerBook':
        navigation.navigate('AnswerBook');
        break;
      default:
        toast.show(t('tools.comingSoon'), { type: 'info' });
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.grid}>
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          const title = t(`tools.${tool.id}.title` as any);
          const desc = t(`tools.${tool.id}.desc` as any);

          return (
            <TouchableOpacity
              key={tool.id}
              activeOpacity={0.9}
              onPress={() => handleToolPress(tool.id, title)}
              style={[styles.card, { backgroundColor: tool.bg }]}
            >
              <View style={styles.iconWrapper}>
                <Icon size={32} color={tool.color} />
              </View>
              <Text style={styles.cardTitle}>{title}</Text>
              <Text style={styles.cardDesc}>{desc}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: SPACING.l,
    backgroundColor: COLORS.background,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.2,
    borderRadius: RADIUS.m,
    padding: SPACING.m,
    marginBottom: GAP,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.s,
  },
  cardTitle: {
    fontSize: FONTS.h3.fontSize,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  cardDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
