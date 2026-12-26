import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useMemos } from '@/lib/memo-store';

export default function MemoListScreen() {
  const theme = useTheme();
  const { memos, loaded, loadFailed, addMemo } = useMemos();
  const [draft, setDraft] = useState('');

  const submit = () => {
    const title = draft.trim();
    if (!title) return;
    addMemo(title);
    setDraft('');
  };

  return (
    <ThemedView style={styles.container}>
      {/* SafeAreaView はノッチなどに中身が隠れないよう余白を取る。下はタブバーがあるので edges から外している */}
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedText type="subtitle">メモ</ThemedText>

        <ThemedView type="backgroundElement" style={styles.inputRow}>
          {/* Web の <input> に当たる。onChange ではなく onChangeText で文字列を直接受け取る */}
          <TextInput
            style={[styles.input, { color: theme.text }]}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={submit}
            placeholder="メモを追加"
            placeholderTextColor={theme.textSecondary}
            returnKeyType="done"
          />
          {/* Web の <button> に当たる。onClick ではなく onPress */}
          <Pressable
            onPress={submit}
            disabled={!draft.trim()}
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
            <ThemedText type="smallBold" themeColor={draft.trim() ? 'text' : 'textSecondary'}>
              追加
            </ThemedText>
          </Pressable>
        </ThemedView>

        {/* FlatList は画面に見えている行だけを描画するリスト。map で並べるより長い一覧に強い */}
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={memos}
          keyExtractor={(memo) => memo.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <Link href={{ pathname: '/memo/[id]', params: { id: item.id } }} asChild>
              {/* asChild の中では Pressable の style に関数を渡せないので、子を関数にして pressed を受け取る */}
              <Pressable>
                {({ pressed }) => (
                  <ThemedView
                    type="backgroundElement"
                    style={[styles.row, pressed && styles.pressed]}>
                    <ThemedText numberOfLines={1}>{item.title}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
                      {item.body || new Date(item.createdAt).toLocaleString('ja-JP')}
                    </ThemedText>
                  </ThemedView>
                )}
              </Pressable>
            </Link>
          )}
          ListEmptyComponent={
            <ThemedText themeColor="textSecondary" style={styles.empty}>
              {loadFailed
                ? '保存したメモを読み込めませんでした'
                : loaded
                  ? 'メモはまだありません'
                  : '読み込み中…'}
            </ThemedText>
          }
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Spacing.three,
    paddingLeft: Spacing.three,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.three,
  },
  addButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.five,
  },
  row: {
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.half,
  },
  empty: {
    textAlign: 'center',
    paddingTop: Spacing.five,
  },
  pressed: {
    opacity: 0.6,
  },
});
