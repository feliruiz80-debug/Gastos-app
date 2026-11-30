export type TxType = "income" | "expense" | "transfer";

export type Category = {
  id: string;
  name: string;
  type: Exclude<TxType, "transfer">;
  color: string;
  monthlyBudget: number;
};

export type Account = {
  id: string;
  name: string;
  color: string;
  openingBalance: number;
};

export type Transaction = {
  id: string;
  type: TxType;
  amount: number;
  categoryId: string;
  accountId: string;
  toAccountId?: string;
  note: string;
  date: string;
  createdAt: string;
  /** Si el movimiento vino de un gasto fijo del mes. */
  fixedExpenseId?: string;
};

export type FixedExpense = {
  id: string;
  name: string;
  amount: number;
  categoryId: string;
  accountId: string;
  /** Día del mes en que suele cobrarse (1–28). */
  dayOfMonth: number;
  note: string;
  active: boolean;
};

/** Dónde está guardado el ahorro. */
export type SavingsPlace = "pesos" | "dolares" | "billetera" | "banco" | "efectivo" | "otro";

/** Lo que ahorraste en un mes (podés cargar varios aportes). */
export type SavingsEntry = {
  id: string;
  month: string;
  amount: number;
  /** En qué guardás: pesos, dólares, billetera virtual, etc. */
  place: SavingsPlace;
  note: string;
  createdAt: string;
};

export type AppData = {
  categories: Category[];
  accounts: Account[];
  transactions: Transaction[];
  fixedExpenses: FixedExpense[];
  savings: SavingsEntry[];
};

export type BackupFile = AppData & {
  version: 2;
  exportedAt: string;
};
