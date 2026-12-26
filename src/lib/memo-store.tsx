import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Memo = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
};

type MemoStore = {
  memos: Memo[];
  /** 端末からの読み込みが終わるまで false */
  loaded: boolean;
  addMemo: (title: string) => void;
  updateMemo: (id: string, changes: Partial<Pick<Memo, 'title' | 'body'>>) => void;
  deleteMemo: (id: string) => void;
};

// 端末内の保存領域で使うキー。Web の localStorage のキーと同じ役割。
const STORAGE_KEY = 'memos';

const MemoContext = createContext<MemoStore | null>(null);

export function MemoProvider({ children }: { children: ReactNode }) {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [loaded, setLoaded] = useState(false);

  // 起動時に1回、端末に保存してあるメモを読み込む。
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setMemos(JSON.parse(raw) as Memo[]);
      })
      .catch((error) => console.warn('メモの読み込みに失敗しました', error))
      .finally(() => setLoaded(true));
  }, []);

  // メモが変わるたびに端末へ書き戻す。読み込み前に空配列で上書きしないよう loaded を待つ。
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(memos)).catch((error) =>
      console.warn('メモの保存に失敗しました', error),
    );
  }, [memos, loaded]);

  const store: MemoStore = {
    memos,
    loaded,
    addMemo: (title) => {
      const memo: Memo = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        title,
        body: '',
        createdAt: Date.now(),
      };
      setMemos((current) => [memo, ...current]);
    },
    updateMemo: (id, changes) => {
      setMemos((current) =>
        current.map((memo) => (memo.id === id ? { ...memo, ...changes } : memo)),
      );
    },
    deleteMemo: (id) => {
      setMemos((current) => current.filter((memo) => memo.id !== id));
    },
  };

  return <MemoContext.Provider value={store}>{children}</MemoContext.Provider>;
}

export function useMemos() {
  const store = useContext(MemoContext);
  if (!store) throw new Error('useMemos は MemoProvider の内側で使ってください');
  return store;
}
