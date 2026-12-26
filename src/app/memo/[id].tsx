import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useMemos } from '@/lib/memo-store';

export default function MemoDetailScreen() {
  // ファイル名の [id] に入った値を受け取る。Next.js の params と同じ考え方。
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { memos, loaded, loadFailed, updateMemo, deleteMemo } = useMemos();
  const memo = memos.find((item) => item.id === id);

  if (!memo) {
    return (
      <ThemedView style={styles.notFound}>
        <ThemedText themeColor="textSecondary">
          {loaded || loadFailed ? 'メモが見つかりません' : '読み込み中…'}
        </ThemedText>
      </ThemedView>
    );
  }

  const remove = () => {
    deleteMemo(memo.id);
    router.back();
  };

  const confirmRemove = () => {
    // Alert.alert は iOS 標準の確認ダイアログを出す。Web では動かないので confirm に切り替える。
    if (Platform.OS === 'web') {
      if (window.confirm('このメモを削除しますか？')) remove();
      return;
    }
    Alert.alert('メモを削除', 'このメモを削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: remove },
    ]);
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled">
      <ThemedView style={styles.inner}>
        <TextInput
          style={[styles.title, { color: theme.text }]}
          value={memo.title}
          onChangeText={(title) => updateMemo(memo.id, { title })}
          placeholder="タイトル"
          placeholderTextColor={theme.textSecondary}
        />
        <ThemedText type="small" themeColor="textSecondary">
          {new Date(memo.createdAt).toLocaleString('ja-JP')} に作成
        </ThemedText>
        <TextInput
          style={[styles.body, { color: theme.text, backgroundColor: theme.backgroundElement }]}
          value={memo.body}
          onChangeText={(body) => updateMemo(memo.id, { body })}
          placeholder="本文を書く"
          placeholderTextColor={theme.textSecondary}
          multiline
          textAlignVertical="top"
        />
        <Pressable
          onPress={confirmRemove}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
          <ThemedText style={styles.deleteText}>このメモを削除</ThemedText>
        </Pressable>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  inner: {
    flex: 1,
    maxWidth: MaxContentWidth,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  title: {
    fontSize: 24,
    fontWeight: 600,
  },
  body: {
    minHeight: 200,
    fontSize: 16,
    lineHeight: 24,
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  deleteButton: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
  },
  deleteText: {
    color: '#E5484D',
  },
  pressed: {
    opacity: 0.6,
  },
});
