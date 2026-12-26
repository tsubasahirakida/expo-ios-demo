import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

type Repo = {
  id: number;
  name: string;
  description: string | null;
  stargazers_count: number;
  html_url: string;
};

// 認証なしで呼べる GitHub の公開 API（1時間あたり60回まで）。
const API_URL = 'https://api.github.com/orgs/expo/repos?sort=updated&per_page=20';

export default function ApiScreen() {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [refreshing, setRefreshing] = useState(false);

  // fetch は Web とまったく同じ書き方で使える。
  const load = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setRepos((await response.json()) as Repo[]);
      setStatus('ready');
    } catch (error) {
      console.warn('リポジトリ一覧の取得に失敗しました', error);
      // すでに一覧を表示しているとき（引っ張って更新の失敗）は、一覧を消さずに残す。
      setStatus((current) => (current === 'ready' ? 'ready' : 'error'));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedText type="subtitle">API</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          GitHub の公開 API から expo の最近更新されたリポジトリを取得しています。
        </ThemedText>

        {status === 'loading' && <ActivityIndicator style={styles.message} />}

        {status === 'error' && (
          <ThemedView style={styles.message}>
            <ThemedText themeColor="textSecondary">取得に失敗しました</ThemedText>
            <Pressable
              onPress={() => {
                setStatus('loading');
                load();
              }}>
              <ThemedText type="linkPrimary">もう一度試す</ThemedText>
            </Pressable>
          </ThemedView>
        )}

        {status === 'ready' && (
          // refreshing と onRefresh を渡すだけで、iOS 標準の「引っ張って更新」が付く
          <FlatList
            style={styles.list}
            contentContainerStyle={styles.listContent}
            data={repos}
            keyExtractor={(repo) => String(repo.id)}
            refreshing={refreshing}
            onRefresh={refresh}
            renderItem={({ item }) => (
              <ExternalLink href={item.html_url as `https://${string}`} asChild>
                <Pressable>
                  {({ pressed }) => (
                    <ThemedView
                      type="backgroundElement"
                      style={[styles.row, pressed && styles.pressed]}>
                      <ThemedView type="backgroundElement" style={styles.rowHeader}>
                        <ThemedText style={styles.repoName} numberOfLines={1}>
                          {item.name}
                        </ThemedText>
                        <ThemedText type="small" themeColor="textSecondary">
                          ★ {item.stargazers_count.toLocaleString()}
                        </ThemedText>
                      </ThemedView>
                      {item.description && (
                        <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
                          {item.description}
                        </ThemedText>
                      )}
                    </ThemedView>
                  )}
                </Pressable>
              </ExternalLink>
            )}
          />
        )}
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
  message: {
    alignItems: 'center',
    paddingTop: Spacing.five,
    gap: Spacing.two,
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
    gap: Spacing.one,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  repoName: {
    flex: 1,
  },
  pressed: {
    opacity: 0.6,
  },
});
