import AppTabs from '@/components/app-tabs';

// (tabs) のように括弧で囲んだフォルダは URL に現れない「グループ」。
// この中の index.tsx と explore.tsx が、画面下のタブ2つになる。
export default function TabLayout() {
  return <AppTabs />;
}
