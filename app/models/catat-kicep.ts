export type EntryKind = "income" | "expense" | "debt";
export type PageName = "Ringkasan" | "Transaksi" | "Utang pelanggan" | "Laporan";

export type Transaction = {
  id: number;
  title: string;
  time: string;
  amount: number;
  kind: EntryKind;
};

export type Debt = {
  id: number;
  name: string;
  note: string;
  amount: number;
  initials: string;
};

export type Ledger = {
  transactions: Transaction[];
  debts: Debt[];
};

export const pages: PageName[] = ["Ringkasan", "Transaksi", "Utang pelanggan", "Laporan"];

export const pageSubtitles: Record<PageName, string> = {
  Ringkasan: "Semua catatan tokomu, tanpa hitung-hitungan lagi.",
  Transaksi: "Uang masuk dan keluar hari ini.",
  "Utang pelanggan": "Catatan jelas, tidak ada yang terlewat.",
  Laporan: "Lihat pergerakan uang tokomu hari ini.",
};

export const openingBalance = 1_260_000;

export const initialTransactions: Transaction[] = [
  { id: 1, title: "Belanja stok telur", time: "09.42", amount: 125000, kind: "expense" },
  { id: 2, title: "Penjualan pagi", time: "09.18", amount: 485000, kind: "income" },
  { id: 3, title: "Kopi & roti", time: "08.56", amount: 68000, kind: "income" },
  { id: 4, title: "Ongkos antar barang", time: "08.30", amount: 25000, kind: "expense" },
  { id: 5, title: "Belanja sayur", time: "08.12", amount: 113000, kind: "expense" },
];

export const initialDebts: Debt[] = [
  { id: 1, name: "Pak Budi", note: "Beras 5 kg · 14 Des", amount: 85000, initials: "PB" },
  { id: 2, name: "Bu Siti", note: "Belanja mingguan · 12 Des", amount: 42000, initials: "BS" },
  { id: 3, name: "Dedi", note: "Gas LPG · 10 Des", amount: 120000, initials: "D" },
];

const transactionStorageKey = "catatkicep:transactions";
const debtStorageKey = "catatkicep:debts";

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getLedgerTotals(transactions: Transaction[], debts: Debt[]) {
  const income = transactions
    .filter((item) => item.kind === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expense = transactions
    .filter((item) => item.kind === "expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const outstanding = debts.reduce((sum, item) => sum + item.amount, 0);

  return { income, expense, outstanding, balance: openingBalance + income - expense };
}

export function createEntry(kind: EntryKind, title: string, amount: number, customer = "") {
  const id = Date.now();
  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

  if (kind !== "debt") {
    return {
      transaction: { id, title, time, amount, kind },
      debt: null,
    };
  }

  const name = customer || title;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return {
    transaction: { id, title: `Utang ${name} · ${title}`, time, amount, kind },
    debt: { id, name, note: `${title} · hari ini`, amount, initials },
  };
}

export function createDebtPayment(debt: Debt): Transaction {
  return {
    id: Date.now(),
    title: `Pembayaran utang - ${debt.name}`,
    time: new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date()),
    amount: debt.amount,
    kind: "income",
  };
}

export function readLedger(): Partial<Ledger> {
  const transactions = localStorage.getItem(transactionStorageKey);
  const debts = localStorage.getItem(debtStorageKey);

  return {
    ...(transactions ? { transactions: JSON.parse(transactions) as Transaction[] } : {}),
    ...(debts ? { debts: JSON.parse(debts) as Debt[] } : {}),
  };
}

export function writeLedger(ledger: Ledger) {
  localStorage.setItem(transactionStorageKey, JSON.stringify(ledger.transactions));
  localStorage.setItem(debtStorageKey, JSON.stringify(ledger.debts));
}