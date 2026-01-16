import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CloudRain, Trees, Waves, Play, Pause } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';

const SOUNDS = [
  { id: 'rain', icon: CloudRain, color: '#64B5F6' },
  { id: 'forest', icon: Trees, color: '#81C784' },
  { id: 'waves', icon: Waves, color: '#4FC3F7' },
];

export default function WhiteNoiseScreen() {
  const { t } = useTranslation();
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const toggleSound = async (id: string) => {
    if (activeSound === id) {
      setIsPlaying(!isPlaying);
    } else {
      setActiveSound(id);
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    return () => {
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{t('tools.whiteNoise.header')}</Text>
      <Text style={styles.subHeader}>{t('tools.whiteNoise.subHeader')}</Text>

      <View style={styles.grid}>
        {SOUNDS.map((sound) => {
          const Icon = sound.icon;
          const isActive = activeSound === sound.id;
          
          return (
            <TouchableOpacity
              key={sound.id}
              style={[
                styles.card,
                isActive && { borderColor: sound.color, borderWidth: 2, backgroundColor: sound.color + '10' }
              ]}
              onPress={() => toggleSound(sound.id)}
            >
              <View style={[styles.iconContainer, { backgroundColor: sound.color + '20' }]}>
                <Icon size={40} color={sound.color} />
              </View>
              <Text style={styles.soundName}>{t(`tools.whiteNoise.${sound.id}`)}</Text>
              
              <View style={styles.playButton}>
                 {isActive && isPlaying ? (
                   <Pause size={24} color={sound.color} />
                 ) : (
                   <Play size={24} color={COLORS.textSecondary} />
                 )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
      
      {activeSound && (
         <View style={styles.playerBar}>
           <Text style={styles.playingText}>
             {isPlaying ? t('tools.whiteNoise.playing') : t('tools.whiteNoise.paused')}: {t(`tools.whiteNoise.${activeSound}`)}
           </Text>
         </View>
      )}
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
    fontSize: FONTS.h2.fontSize,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.s,
  },
  subHeader: {
    fontSize: FONTS.body.fontSize,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.m,
    padding: SPACING.m,
    marginBottom: SPACING.m,
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.s,
  },
  soundName: {
    fontSize: FONTS.h3.fontSize,
    color: COLORS.text,
    marginBottom: SPACING.s,
    fontWeight: '600',
  },
  playButton: {
    marginTop: SPACING.xs,
  },
  playerBar: {
    position: 'absolute',
    bottom: SPACING.xl,
    left: SPACING.l,
    right: SPACING.l,
    backgroundColor: COLORS.primary,
    padding: SPACING.m,
    borderRadius: RADIUS.m,
    alignItems: 'center',
  },
  playingText: {
    color: COLORS.white,
    fontWeight: 'bold',
  }
});
