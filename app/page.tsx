"use client";

import { useEffect, useMemo, useState } from "react";

type TxType = "income" | "expense";

type ExpenseCategory =
  | "food"
  | "daily"
  | "transport"
  | "dining"
  | "entertainment"
  | "housing"
  | "utilities"
  | "communication"
  | "medical"
  | "clothing"
  | "education"
  | "other";

type IncomeCategory = "salary" | "bonus" | "side" | "other";

type Category = ExpenseCategory | IncomeCategory;

type Transaction = {
  id: string;
  type: TxType;
  amount: number;
  category: Category;
  date: string;
  memo: string;
  createdAt: number;
};

const STORAGE_KEY = "kakeibo-app:transactions:v1";

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "food",
  "daily",
  "transport",
  "dining",
  "entertainment",
  "housing",
  "utilities",
  "communication",
  "medical",
  "clothing",
  "education",
  "other",
];

const INCOME_CATEGORIES: IncomeCategory[] = ["salary", "bonus", "side", "other"];

type CategoryStyle = {
  label: string;
  emoji: string;
  bar: string;
  chip: string;
  dot: string;
};

const CATEGORY_META: Record<Category, CategoryStyle> = {
  // expenses
  food: {
    label: "食費",
    emoji: "🍚",
    bar: "bg-emerald-500",
    chip: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
    dot: "bg-emerald-500",
  },
  daily: {
    label: "日用品",
    emoji: "🧴",
    bar: "bg-teal-500",
    chip: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-900",
    dot: "bg-teal-500",
  },
  transport: {
    label: "交通",
    emoji: "🚃",
    bar: "bg-sky-500",
    chip: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-900",
    dot: "bg-sky-500",
  },
  dining: {
    label: "外食",
    emoji: "🍴",
    bar: "bg-orange-500",
    chip: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-900",
    dot: "bg-orange-500",
  },
  entertainment: {
    label: "娯楽",
    emoji: "🎮",
    bar: "bg-fuchsia-500",
    chip: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-950/40 dark:text-fuchsia-300 dark:border-fuchsia-900",
    dot: "bg-fuchsia-500",
  },
  housing: {
    label: "住居",
    emoji: "🏠",
    bar: "bg-indigo-500",
    chip: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900",
    dot: "bg-indigo-500",
  },
  utilities: {
    label: "光熱",
    emoji: "💡",
    bar: "bg-amber-500",
    chip: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
    dot: "bg-amber-500",
  },
  communication: {
    label: "通信",
    emoji: "📱",
    bar: "bg-cyan-500",
    chip: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-900",
    dot: "bg-cyan-500",
  },
  medical: {
    label: "医療",
    emoji: "💊",
    bar: "bg-rose-500",
    chip: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900",
    dot: "bg-rose-500",
  },
  clothing: {
    label: "衣服",
    emoji: "👕",
    bar: "bg-pink-500",
    chip: "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/40 dark:text-pink-300 dark:border-pink-900",
    dot: "bg-pink-500",
  },
  education: {
    label: "教育",
    emoji: "📚",
    bar: "bg-violet-500",
    chip: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-900",
    dot: "bg-violet-500",
  },
  other: {
    label: "その他",
    emoji: "💸",
    bar: "bg-stone-500",
    chip: "bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800/60 dark:text-stone-300 dark:border-stone-700",
    dot: "bg-stone-500",
  },
  // incomes (note: "other" key is shared — separate semantic via type filter)
  salary: {
    label: "給与",
    emoji: "💼",
    bar: "bg-emerald-600",
    chip: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-900",
    dot: "bg-emerald-600",
  },
  bonus: {
    label: "賞与",
    emoji: "🎁",
    bar: "bg-lime-500",
    chip: "bg-lime-50 text-lime-800 border-lime-200 dark:bg-lime-950/40 dark:text-lime-300 dark:border-lime-900",
    dot: "bg-lime-500",
  },
  side: {
    label: "副業",
    emoji: "✨",
    bar: "bg-teal-600",
    chip: "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-900",
    dot: "bg-teal-600",
  },
};

function todayString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function monthKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function sameMonth(dateStr: string, ym: string): boolean {
  return dateStr.slice(0, 7) === ym;
}

function formatYen(n: number): string {
  return `¥${Math.abs(n).toLocaleString("ja-JP")}`;
}

function formatDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  if (!y || !m || !d) return dateStr;
  return `${Number(m)}/${Number(d)}`;
}

function isValidCategory(type: TxType, c: unknown): c is Category {
  if (typeof c !== "string") return false;
  if (type === "expense") return (EXPENSE_CATEGORIES as string[]).includes(c);
  return (INCOME_CATEGORIES as string[]).includes(c);
}

export default function Home() {
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [type, setType] = useState<TxType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("food");
  const [date, setDate] = useState<string>(todayString());
  const [memo, setMemo] = useState("");

  const [viewMonth, setViewMonth] = useState<string>(monthKey(new Date()));
  const [filterType, setFilterType] = useState<TxType | "all">("all");
  const [filterCategory, setFilterCategory] = useState<Category | "all">("all");
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const cleansed: Transaction[] = parsed
            .map((t): Transaction | null => {
              const txType: TxType =
                t.type === "income" || t.type === "expense" ? t.type : "expense";
              const amt =
                typeof t.amount === "number" && Number.isFinite(t.amount) && t.amount > 0
                  ? Math.round(t.amount)
                  : 0;
              if (amt <= 0) return null;
              const cat: Category = isValidCategory(txType, t.category)
                ? (t.category as Category)
                : txType === "expense"
                  ? "other"
                  : "salary";
              return {
                id: typeof t.id === "string" ? t.id : crypto.randomUUID(),
                type: txType,
                amount: amt,
                category: cat,
                date: typeof t.date === "string" ? t.date : todayString(),
                memo: typeof t.memo === "string" ? t.memo : "",
                createdAt:
                  typeof t.createdAt === "number" ? t.createdAt : Date.now(),
              };
            })
            .filter((t): t is Transaction => t !== null);
          setTxs(cleansed);
        }
      }
    } catch {
      // 破損データは無視
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(txs));
  }, [txs, hydrated]);

  // type を切り替えたときカテゴリが整合するよう自動補正
  useEffect(() => {
    if (type === "expense" && !(EXPENSE_CATEGORIES as string[]).includes(category)) {
      setCategory("food");
    }
    if (type === "income" && !(INCOME_CATEGORIES as string[]).includes(category)) {
      setCategory("salary");
    }
  }, [type, category]);

  const addTx = () => {
    const n = Math.round(Number(amount));
    if (!Number.isFinite(n) || n <= 0) return;
    const newTx: Transaction = {
      id: crypto.randomUUID(),
      type,
      amount: n,
      category,
      date: date || todayString(),
      memo: memo.trim(),
      createdAt: Date.now(),
    };
    setTxs((prev) => [newTx, ...prev]);
    setAmount("");
    setMemo("");
    setJustAddedId(newTx.id);
    setTimeout(() => {
      setJustAddedId((cur) => (cur === newTx.id ? null : cur));
    }, 700);
  };

  const removeTx = (id: string) => {
    setTxs((prev) => prev.filter((t) => t.id !== id));
  };

  const monthTxs = useMemo(
    () => txs.filter((t) => sameMonth(t.date, viewMonth)),
    [txs, viewMonth]
  );

  const incomeTotal = useMemo(
    () =>
      monthTxs
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0),
    [monthTxs]
  );

  const expenseTotal = useMemo(
    () =>
      monthTxs
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0),
    [monthTxs]
  );

  const balance = incomeTotal - expenseTotal;

  const expenseBreakdown = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    for (const t of monthTxs) {
      if (t.type !== "expense") continue;
      const c = t.category as ExpenseCategory;
      map.set(c, (map.get(c) ?? 0) + t.amount);
    }
    const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    const max = entries.reduce((m, [, v]) => Math.max(m, v), 0);
    return { entries, max };
  }, [monthTxs]);

  const filteredList = useMemo(() => {
    return monthTxs
      .filter((t) => {
        if (filterType !== "all" && t.type !== filterType) return false;
        if (filterCategory !== "all" && t.category !== filterCategory) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        return b.createdAt - a.createdAt;
      });
  }, [monthTxs, filterType, filterCategory]);

  const shiftMonth = (delta: number) => {
    const [y, m] = viewMonth.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setViewMonth(monthKey(d));
  };

  const currentYm = monthKey(new Date());
  const isCurrentMonth = viewMonth === currentYm;
  const [vy, vm] = viewMonth.split("-");

  const availableCategories: Category[] =
    filterType === "income"
      ? [...INCOME_CATEGORIES]
      : filterType === "expense"
        ? [...EXPENSE_CATEGORIES]
        : Array.from(
            new Set<Category>([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]),
          );

  return (
    <div className="flex flex-1 items-start justify-center px-4 py-10 sm:py-16">
      <main className="w-full max-w-2xl">
        <header className="mb-6 flex items-center gap-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-500/30">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="3"
                y="6"
                width="18"
                height="13"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M3 10h18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M7 15h4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent dark:from-emerald-300 dark:to-teal-300">
              Verdant 家計簿
            </h1>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              {hydrated
                ? monthTxs.length === 0
                  ? "今月の収支を記録しましょう"
                  : `${monthTxs.length} 件の記録`
                : " "}
            </p>
          </div>
        </header>

        {/* Month switcher */}
        <section className="mb-5 flex items-center justify-between rounded-2xl border border-emerald-100 bg-white/70 px-4 py-3 backdrop-blur dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="前の月"
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-600 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-stone-300 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 3L5 8L10 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                {vy} 年
              </div>
              <div className="text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                {Number(vm)} 月
              </div>
            </div>
            {!isCurrentMonth && (
              <button
                type="button"
                onClick={() => setViewMonth(currentYm)}
                className="rounded-full border border-emerald-300 bg-white px-3 py-1 text-xs text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-700 dark:bg-stone-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
              >
                今月に戻る
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="次の月"
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-600 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-stone-300 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M6 3L11 8L6 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </section>

        {/* Summary tiles */}
        <section className="mb-6 grid grid-cols-3 gap-3">
          <SummaryTile label="収入" value={incomeTotal} tone="income" />
          <SummaryTile label="支出" value={expenseTotal} tone="expense" />
          <SummaryTile
            label="残高"
            value={balance}
            tone={balance >= 0 ? "balance-pos" : "balance-neg"}
            signed
          />
        </section>

        {/* Expense breakdown */}
        {expenseBreakdown.entries.length > 0 && (
          <section className="mb-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-stone-700 dark:text-stone-300">
                カテゴリ別支出
              </h2>
              <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                合計 {formatYen(expenseTotal)}
              </span>
            </div>
            <ul className="flex flex-col gap-2.5">
              {expenseBreakdown.entries.map(([cat, sum]) => {
                const meta = CATEGORY_META[cat];
                const ratio =
                  expenseBreakdown.max === 0 ? 0 : sum / expenseBreakdown.max;
                const widthPct = Math.max(2, ratio * 100);
                const sharePct =
                  expenseTotal === 0 ? 0 : Math.round((sum / expenseTotal) * 100);
                return (
                  <li key={cat} className="flex items-center gap-3">
                    <div className="flex w-20 shrink-0 items-center gap-1.5 text-xs text-stone-700 dark:text-stone-300">
                      <span aria-hidden="true">{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </div>
                    <div className="relative flex-1 h-3 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                      <div
                        className={`animate-bar-grow h-full rounded-full ${meta.bar}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <div className="w-24 text-right text-xs tabular-nums text-stone-700 dark:text-stone-200">
                      <span className="font-semibold">{formatYen(sum)}</span>
                      <span className="ml-1 text-stone-400 dark:text-stone-500">
                        {sharePct}%
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Input */}
        <section className="mb-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="mb-3 inline-flex rounded-full bg-stone-100 p-1 dark:bg-stone-800">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                type === "expense"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-stone-600 hover:text-rose-600 dark:text-stone-300 dark:hover:text-rose-400"
              }`}
            >
              支出
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                type === "income"
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-stone-600 hover:text-emerald-600 dark:text-stone-300 dark:hover:text-emerald-400"
              }`}
            >
              収入
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs text-stone-500 dark:text-stone-400">
                金額（円）
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTx();
                  }
                }}
                placeholder="0"
                aria-label="金額"
                className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 outline-none transition tabular-nums focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50 dark:placeholder:text-stone-600 dark:focus:border-emerald-400 dark:focus:bg-stone-900 dark:focus:ring-emerald-400/20"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-stone-500 dark:text-stone-400">
                カテゴリ
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                aria-label="カテゴリ"
                className="rounded-xl border border-stone-200 bg-white px-3 py-3 text-sm text-stone-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
              >
                {(type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(
                  (c) => (
                    <option key={c} value={c}>
                      {CATEGORY_META[c].emoji} {CATEGORY_META[c].label}
                    </option>
                  )
                )}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-stone-500 dark:text-stone-400">
                日付
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="日付"
                className="rounded-xl border border-stone-200 bg-white px-3 py-3 text-sm text-stone-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:[color-scheme:dark]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-stone-500 dark:text-stone-400">
                メモ（任意）
              </span>
              <input
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTx();
                  }
                }}
                placeholder="例: コンビニ"
                aria-label="メモ"
                className="rounded-xl border border-stone-200 bg-white px-3 py-3 text-sm text-stone-700 placeholder:text-stone-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:placeholder:text-stone-600"
              />
            </label>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={addTx}
              disabled={!amount || Number(amount) <= 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 px-6 py-2.5 text-sm font-medium text-white shadow-md shadow-emerald-500/20 transition hover:shadow-lg hover:shadow-emerald-500/30 active:scale-[0.97] disabled:cursor-not-allowed disabled:from-stone-300 disabled:to-stone-400 disabled:shadow-none dark:disabled:from-stone-700 dark:disabled:to-stone-700"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M7 2v10M2 7h10"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              追加
            </button>
          </div>
        </section>

        {/* Filters */}
        <section className="mb-4 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-stone-500 dark:text-stone-400">種別:</span>
            <FilterChip
              active={filterType === "all"}
              onClick={() => setFilterType("all")}
            >
              すべて
            </FilterChip>
            <FilterChip
              active={filterType === "expense"}
              onClick={() => setFilterType("expense")}
            >
              支出のみ
            </FilterChip>
            <FilterChip
              active={filterType === "income"}
              onClick={() => setFilterType("income")}
            >
              収入のみ
            </FilterChip>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-stone-500 dark:text-stone-400">カテゴリ:</span>
            <FilterChip
              active={filterCategory === "all"}
              onClick={() => setFilterCategory("all")}
            >
              全カテゴリ
            </FilterChip>
            {availableCategories.map((c) => (
              <FilterChip
                key={c}
                active={filterCategory === c}
                onClick={() => setFilterCategory(c)}
              >
                <span
                  className={`mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle ${CATEGORY_META[c].dot}`}
                  aria-hidden="true"
                />
                {CATEGORY_META[c].label}
              </FilterChip>
            ))}
          </div>
        </section>

        {/* Transaction list */}
        {hydrated && monthTxs.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-12 text-center text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:text-emerald-300">
            <div className="mb-2 text-3xl" aria-hidden="true">🌱</div>
            今月の記録はまだありません
          </div>
        )}
        {hydrated && monthTxs.length > 0 && filteredList.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-stone-200 px-4 py-10 text-center text-sm text-stone-400 dark:border-stone-800 dark:text-stone-600">
            条件に合う記録はありません
          </div>
        )}
        {filteredList.length > 0 && (
          <ul className="flex flex-col gap-2">
            {filteredList.map((tx) => {
              const meta = CATEGORY_META[tx.category];
              const isIncome = tx.type === "income";
              return (
                <li
                  key={tx.id}
                  className={`group animate-fade-in-up flex items-start gap-3 rounded-xl border bg-white px-4 py-3 transition hover:border-emerald-300 hover:shadow-sm dark:bg-stone-900 dark:hover:border-emerald-700 border-stone-200 dark:border-stone-800 ${
                    justAddedId === tx.id ? "animate-shimmer" : ""
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg ${meta.chip}`}
                    aria-hidden="true"
                  >
                    {meta.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-medium text-stone-900 dark:text-stone-100">
                        {meta.label}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] ${
                          isIncome
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
                        }`}
                      >
                        {isIncome ? "収入" : "支出"}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                        {formatDateLabel(tx.date)}
                      </span>
                    </div>
                    {tx.memo && (
                      <div className="mt-0.5 break-words text-xs text-stone-500 dark:text-stone-400">
                        {tx.memo}
                      </div>
                    )}
                  </div>
                  <div
                    className={`shrink-0 self-center text-right text-base font-semibold tabular-nums ${
                      isIncome
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {isIncome ? "+" : "−"}
                    {formatYen(tx.amount)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTx(tx.id)}
                    aria-label="削除"
                    className="shrink-0 self-center rounded-md p-1.5 text-stone-400 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 focus:opacity-100 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 4h10M6.5 4V2.5h3V4M5 4l.5 9h5L11 4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-8 text-center text-[11px] text-stone-400 dark:text-stone-600">
          データはこのブラウザの localStorage にのみ保存されます
        </p>
      </main>
    </div>
  );
}

type SummaryTone = "income" | "expense" | "balance-pos" | "balance-neg";

function SummaryTile({
  label,
  value,
  tone,
  signed = false,
}: {
  label: string;
  value: number;
  tone: SummaryTone;
  signed?: boolean;
}) {
  const toneClass: Record<SummaryTone, string> = {
    income:
      "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30",
    expense:
      "border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/30",
    "balance-pos":
      "border-teal-200 bg-teal-50/70 dark:border-teal-900/60 dark:bg-teal-950/30",
    "balance-neg":
      "border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30",
  };
  const valueClass: Record<SummaryTone, string> = {
    income: "text-emerald-700 dark:text-emerald-300",
    expense: "text-rose-700 dark:text-rose-300",
    "balance-pos": "text-teal-700 dark:text-teal-300",
    "balance-neg": "text-amber-700 dark:text-amber-300",
  };
  const sign = signed ? (value >= 0 ? "+" : "−") : "";
  return (
    <div
      className={`rounded-2xl border px-4 py-3 shadow-sm transition ${toneClass[tone]}`}
    >
      <div className="text-xs text-stone-600 dark:text-stone-400">{label}</div>
      <div
        className={`mt-1 text-xl font-bold tabular-nums sm:text-2xl ${valueClass[tone]}`}
      >
        {sign}
        {formatYen(value)}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 transition ${
        active
          ? "border-emerald-500 bg-emerald-500 text-white shadow-sm shadow-emerald-500/30 dark:border-emerald-400 dark:bg-emerald-500"
          : "border-stone-200 bg-white text-stone-600 hover:border-emerald-300 hover:text-emerald-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-emerald-600 dark:hover:text-emerald-300"
      }`}
    >
      {children}
    </button>
  );
}
