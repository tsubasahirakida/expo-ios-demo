# expo-ios-demo

React Native + Expo（TypeScript）で作った、iOS アプリ開発の入門用デモです。メモアプリの形で、モバイル開発の基本を一通り触れます。

- 一覧と追加（`FlatList`、`TextInput`、`Pressable`）
- 端末への保存（AsyncStorage。アプリを閉じてもメモが残る）
- 画面遷移（タブ2つと、その上に積まれる詳細画面）
- 外部 API の取得（`fetch`、引っ張って更新）

## 動かす

Xcode は不要です。Expo のアカウント（無料）が要ります。

1. 依存を入れて、Mac で Expo にログインする

   ```bash
   npm install
   npx expo login
   ```

2. iPhone に App Store から「Expo Go」を入れ、Mac と同じアカウントでログインする
3. このフォルダで開発サーバーを起動する

   ```bash
   npx expo start
   ```

4. ターミナルに出た QR コードを iPhone のカメラで読む（Mac と同じ Wi-Fi につないでおく）

Expo Go が開けるのは、その時点の最新の Expo SDK のプロジェクトだけです。このデモは SDK 58（2026年12月時点）のままで、SDK 59 以降には更新しません。App Store の Expo Go が新しい SDK に上がったあとは、そのままでは iPhone で開けません。自分で SDK を上げるか（SDK 59 なら `npx expo install expo@^59.0.0 --fix`）、下の Web 版で動かしてください。

iPhone が手元にないときは、ブラウザで動かせます。

```bash
npm run web
```

ファイルを保存すると、iPhone やブラウザの画面にすぐ反映されます。

## ファイルの読み方

`src/app/` の中のファイルがそのまま画面になります（Next.js の App Router と同じ考え方）。

| ファイル | 役割 |
|---|---|
| `src/app/_layout.tsx` | アプリ全体の土台。画面を積み重ねる `Stack` と、メモのデータを配る `MemoProvider` を置く |
| `src/app/(tabs)/_layout.tsx` | 画面下のタブ |
| `src/app/(tabs)/index.tsx` | メモ一覧と追加（1つ目のタブ） |
| `src/app/(tabs)/explore.tsx` | GitHub の API から一覧を取得（2つ目のタブ） |
| `src/app/memo/[id].tsx` | メモの詳細、編集、削除 |
| `src/lib/memo-store.tsx` | メモの状態と端末への保存 |
| `src/components/app-tabs.tsx` | タブの中身（iOS / Android 用）。`.web.tsx` はブラウザ用 |

読む順番は `index.tsx` → `memo-store.tsx` → `memo/[id].tsx` → `explore.tsx` がおすすめです。

## Web（React）との違い

| Web | React Native |
|---|---|
| `<div>` | `<View>` |
| `<p>` `<span>` | `<Text>`（文字は必ず `<Text>` の中に書く） |
| `<input>` + `onChange` | `<TextInput>` + `onChangeText` |
| `<button>` + `onClick` | `<Pressable>` + `onPress` |
| CSS ファイル、className | `StyleSheet.create` と `style` |
| `localStorage` | AsyncStorage（非同期） |
| ページ全体がスクロールする | `ScrollView` や `FlatList` の中だけスクロールする |

レイアウトは最初から Flexbox で、`flexDirection` の初期値が `column`（縦並び）です。

## 試しに変えてみる

- `src/app/(tabs)/index.tsx` の「メモを追加」の文言を変える
- `src/app/(tabs)/explore.tsx` の `API_URL` を別の組織（`orgs/facebook` など）に変える
- `src/constants/theme.ts` の色を変える

## この先

- シミュレータで動かす: Xcode を入れてから `npm run ios`
- 自分の iPhone に単体のアプリとして入れる、App Store に出す: [EAS Build](https://docs.expo.dev/build/introduction/) と Apple Developer Program（年 99 ドル）
- 公式チュートリアル: https://docs.expo.dev/tutorial/introduction/
