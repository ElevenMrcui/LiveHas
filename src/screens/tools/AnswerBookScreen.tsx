import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../../constants/theme';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errors';

type QAItem = {
  id: string;
  question: string;
  answer: string;
  createdAt: string;
};

const STORAGE_KEY = 'answer-book-history';

export default function AnswerBookScreen() {
  const { t } = useTranslation();
  const toast = useToast();

  const answers: string[] = useMemo(() => {
    const list = t('tools.answerBook.answers', { returnObjects: true }) as any;
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string' && x.trim()) : [];
  }, [t]);

  const [question, setQuestion] = useState('');
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [history, setHistory] = useState<QAItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const list: QAItem[] = raw ? JSON.parse(raw) : [];
        const normalized = Array.isArray(list) ? list : [];
        normalized.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        setHistory(normalized);
      } catch (e) {
        toast.show(getErrorMessage(e, t), { type: 'error' });
      }
    };
    load();
  }, [t, toast]);

  const persist = async (next: QAItem[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const handleAsk = async () => {
    if (saving) return;
    const q = question.trim();
    if (!q) {
      toast.show(t('tools.answerBook.questionRequired'), { type: 'error' });
      return;
    }

    if (answers.length === 0) {
      toast.show(t('common.errorDesc'), { type: 'error' });
      return;
    }

    setSaving(true);
    try {
      const answer = answers[Math.floor(Math.random() * answers.length)];
      setCurrentAnswer(answer);
      const item: QAItem = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        question: q,
        answer,
        createdAt: new Date().toISOString(),
      };

      const next = [item, ...history].slice(0, 50);
      setHistory(next);
      await persist(next);
    } catch (e) {
      toast.show(getErrorMessage(e, t), { type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleUseHistory = (item: QAItem) => {
    setQuestion(item.question);
    setCurrentAnswer(item.answer);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('tools.answerBook.title')}</Text>
        <Text style={styles.subtitle}>{t('tools.answerBook.desc')}</Text>
      </View>

      <View style={styles.card}>
        <TextInput
          value={question}
          onChangeText={setQuestion}
          placeholder={t('tools.answerBook.placeholder')}
          placeholderTextColor={COLORS.textSecondary}
          style={styles.input}
        />
        <TouchableOpacity activeOpacity={0.9} style={styles.askBtn} onPress={handleAsk}>
          <Text style={styles.askText}>{t('tools.answerBook.ask')}</Text>
        </TouchableOpacity>

        {currentAnswer ? (
          <View style={styles.answerBox}>
            <Text style={styles.answerLabel}>{t('tools.answerBook.answer')}</Text>
            <Text style={styles.answerText}>{currentAnswer}</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.historyTitle}>{t('tools.answerBook.history')}</Text>
      <FlatList
        data={history.slice(0, 10)}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity activeOpacity={0.85} style={styles.historyItem} onPress={() => handleUseHistory(item)}>
            <Text style={styles.historyQ} numberOfLines={1}>
              Q: {item.question}
            </Text>
            <Text style={styles.historyA} numberOfLines={1}>
              A: {item.answer}
            </Text>
          </TouchableOpacity>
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.m,
    padding: SPACING.m,
    ...SHADOWS.light,
    marginBottom: SPACING.xl,
  },
  input: {
    height: 48,
    borderRadius: RADIUS.m,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.m,
    color: COLORS.text,
    marginBottom: SPACING.m,
  },
  askBtn: {
    height: 48,
    borderRadius: RADIUS.l,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  askText: {
    color: COLORS.white,
    fontSize: FONTS.h3.fontSize,
    fontWeight: '800',
  },
  answerBox: {
    marginTop: SPACING.l,
    padding: SPACING.m,
    borderRadius: RADIUS.m,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  answerLabel: {
    fontSize: FONTS.caption.fontSize,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  answerText: {
    fontSize: FONTS.h3.fontSize,
    color: COLORS.text,
    fontWeight: '800',
    lineHeight: 26,
  },
  historyTitle: {
    fontSize: FONTS.h3.fontSize,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.s,
  },
  historyItem: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.m,
    padding: SPACING.m,
    ...SHADOWS.light,
  },
  historyQ: {
    fontSize: FONTS.body.fontSize,
    color: COLORS.text,
    fontWeight: '700',
    marginBottom: 4,
  },
  historyA: {
    fontSize: FONTS.caption.fontSize,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
