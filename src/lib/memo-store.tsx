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
  /** 端末からの読み込みが成功するまで false */
  loaded: boolean;
  /** 端末からの読み込みに失敗したら true */
  loadFailed: boolean;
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
  const [loadFailed, setLoadFailed] = useState(false);

  // 起動時に1回、端末に保存してあるメモを読み込む。
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const saved = raw ? (JSON.parse(raw) as Memo[]) : [];
        // 読み込みが終わる前に追加されたメモを消さないよう、その後ろにつなぐ。
        // この処理が2回動いても重複しないよう、すでにある id は足さない。
        setMemos((current) => {
          const ids = new Set(current.map((memo) => memo.id));
          return [...current, ...saved.filter((memo) => !ids.has(memo.id))];
        });
        setLoaded(true);
      })
      .catch((error) => {
        // 失敗したときは loaded を true にしない。true にすると、下の保存の処理が
        // 端末に残っているメモを今の（空の）配列で上書きしてしまう。
        console.warn('メモの読み込みに失敗しました', error);
        setLoadFailed(true);
      });
  }, []);

  // メモが変わるたびに端末へ書き戻す。読み込みが成功するまでは書かない。
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(memos)).catch((error) =>
      console.warn('メモの保存に失敗しました', error),
    );
  }, [memos, loaded]);

  const store: MemoStore = {
    memos,
    loaded,
    loadFailed,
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
