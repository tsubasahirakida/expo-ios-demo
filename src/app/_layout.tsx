import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { MemoProvider } from '@/lib/memo-store';

SplashScreen.preventAutoHideAsync();

// アプリ全体の土台。Next.js の app/layout.tsx に当たる。
// Stack は「画面を上に積んでいき、戻ると1枚はがす」iOS の標準的な画面遷移。
export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <MemoProvider>
        <AnimatedSplashOverlay />
        <Stack>
          {/* タブのある画面群。ヘッダーはタブ側に任せるので隠す */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* タブの上に積まれるメモ詳細。左上に戻るボタンが自動で付く */}
          <Stack.Screen name="memo/[id]" options={{ title: 'メモ', headerBackTitle: '一覧' }} />
        </Stack>
      </MemoProvider>
    </ThemeProvider>
  );
}
