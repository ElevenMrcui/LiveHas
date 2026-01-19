import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../../constants/theme';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errors';

type MoodEntry = {
  id: string;
  day: string;
  color: string;
  note: string;
  updatedAt: string;
};

const STORAGE_KEY = 'mood-canvas-entries';
const toIsoDay = (d: Date) => d.toISOString().slice(0, 10);

export default function MoodCanvasScreen() {
  const { t } = useTranslation();
  const toast = useToast();

  const palette = useMemo(
    () => [COLORS.primary, COLORS.blue, COLORS.yellow, COLORS.coral, COLORS.secondary],
    []
  );
  const today = useMemo(() => toIsoDay(new Date()), []);

  const [selectedColor, setSelectedColor] = useState(palette[0]);
  const [note, setNote] = useState('');
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const list: MoodEntry[] = raw ? JSON.parse(raw) : [];
        const normalized = Array.isArray(list) ? list : [];
        normalized.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
        setEntries(normalized);

        const todayEntry = normalized.find((e) => e.day === today);
        if (todayEntry) {
          setSelectedColor(todayEntry.color);
          setNote(todayEntry.note);
        }
      } catch (e) {
        toast.show(getErrorMessage(e, t), { type: 'error' });
      }
    };
    load();
  }, [t, toast, today]);

  const persist = async (next: MoodEntry[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const trimmed = note.trim();
      if (!trimmed) {
        toast.show(t('tools.canvas.noteRequired'), { type: 'error' });
        return;
      }

      const nowIso = new Date().toISOString();
      const existing = entries.find((e) => e.day === today);
      const nextEntry: MoodEntry = {
        id: existing?.id ?? `${today}-${Math.random().toString(16).slice(2)}`,
        day: today,
        color: selectedColor,
        note: trimmed,
        updatedAt: nowIso,
      };

      const filtered = entries.filter((e) => e.day !== today);
      const next = [nextEntry, ...filtered].slice(0, 60);
      setEntries(next);
      await persist(next);
      toast.show(t('tools.canvas.saved'), { type: 'success' });
    } catch (e) {
      toast.show(getErrorMessage(e, t), { type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('tools.canvas.title')}</Text>
        <Text style={styles.subtitle}>{t('tools.canvas.desc')}</Text>
      </View>

      <View style={styles.paletteRow}>
        {palette.map((c) => {
          const active = c === selectedColor;
          return (
            <TouchableOpacity
              key={c}
              activeOpacity={0.85}
              onPress={() => setSelectedColor(c)}
              style={[styles.colorDot, { backgroundColor: c }, active ? styles.colorDotActive : null]}
            />
          );
        })}
      </View>

      <View style={styles.editor}>
        <Text style={styles.dayLabel}>{t('tools.canvas.today', { day: today })}</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={t('tools.canvas.placeholder')}
          placeholderTextColor={COLORS.textSecondary}
          multiline
          style={[styles.input, { borderColor: selectedColor }]}
        />
        <TouchableOpacity activeOpacity={0.9} onPress={handleSave} style={[styles.saveBtn, { backgroundColor: selectedColor }]}>
          <Text style={styles.saveText}>{t('tools.canvas.save')}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.historyTitle}>{t('tools.canvas.history')}</Text>
      <FlatList
        data={entries.slice(0, 7)}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.historyItem}>
            <View style={[styles.historyColor, { backgroundColor: item.color }]} />
            <View style={styles.historyMain}>
              <Text style={styles.historyDay}>{item.day}</Text>
              <Text style={styles.historyNote} numberOfLines={2}>
                {item.note}
              </Text>
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: SPACING.s }} />}
        contentContainerStyle={{ paddingBottom: SPACING.xl }}
      />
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
    marginBottom: SPACING.l,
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
  paletteRow: {
    flexDirection: 'row',
    gap: SPACING.s,
    marginBottom: SPACING.l,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.9)',
    ...SHADOWS.light,
  },
  colorDotActive: {
    borderColor: COLORS.black,
    borderWidth: 2,
  },
  editor: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.m,
    padding: SPACING.m,
    ...SHADOWS.light,
    marginBottom: SPACING.xl,
  },
  dayLabel: {
    fontSize: FONTS.caption.fontSize,
    color: COLORS.textSecondary,
    marginBottom: SPACING.s,
  },
  input: {
    minHeight: 120,
    borderWidth: 1,
    borderRadius: RADIUS.m,
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.s,
    color: COLORS.text,
    textAlignVertical: 'top',
    marginBottom: SPACING.m,
  },
  saveBtn: {
    height: 48,
    borderRadius: RADIUS.l,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: COLORS.white,
    fontSize: FONTS.h3.fontSize,
    fontWeight: '800',
  },
  historyTitle: {
    fontSize: FONTS.h3.fontSize,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.s,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.m,
    padding: SPACING.m,
    ...SHADOWS.light,
  },
  historyColor: {
    width: 14,
    height: 44,
    borderRadius: 7,
    marginRight: SPACING.m,
  },
  historyMain: {
    flex: 1,
  },
  historyDay: {
    fontSize: FONTS.caption.fontSize,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  historyNote: {
    fontSize: FONTS.body.fontSize,
    color: COLORS.text,
    fontWeight: '600',
  },
});
