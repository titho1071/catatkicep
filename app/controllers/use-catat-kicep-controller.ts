"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { LedgerPayload } from "../lib/ledger";
import {
  buildTransactionsCsv,
  createDebtPayment,
  createEntry,
  defaultSession,
  formatShortDateLabel,
  formatTodayLabel,
  getLedgerTotals,
  getReportSummary,
  matchesDateFilter,
  openingBalance as defaultOpeningBalance,
  pageRoutes,
  readLedger,
  readSession,
  writeLedger,
  writeSession,
  type Debt,
  type EntryId,
  type EntryKind,
  type PageName,
  type ReportPeriod,
  type ShopSession,
  type Transaction,
  type TransactionDateFilter,
  type TransactionFilter,
} from "../models/catat-kicep";

export function useCatatKicepController(
  activePage: PageName = "Dashboard",
  initialData?: LedgerPayload,
) {
  const router = useRouter();
  const page = activePage;
  const [transactions, setTransactions] = useState<Transaction[]>(initialData?.transactions ?? []);
  const [debts, setDebts] = useState<Debt[]>(initialData?.debts ?? []);
  const [settledDebts, setSettledDebts] = useState<Debt[]>(initialData?.settledDebts ?? []);
  const [baseBalance, setBaseBalance] = useState<number>(
    initialData?.openingBalance ?? defaultOpeningBalance,
  );
  const [session, setSession] = useState<ShopSession>(initialData?.session ?? defaultSession);
  const [isRemote, setIsRemote] = useState(Boolean(initialData));
  const [entryKind, setEntryKind] = useState<EntryKind | null>(null);
  const [editingTransactionId, setEditingTransactionId] = useState<EntryId | null>(null);
  const [title, setTitle] = useState("");
  const [customer, setCustomer] = useState("");
  const [amount, setAmount] = useState("");
  const [formError, setFormError] = useState("");
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<TransactionFilter>("all");
  const [dateFilter, setDateFilter] = useState<TransactionDateFilter>("all");
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>("7d");
  const [referenceDate, setReferenceDate] = useState<Date | null>(null);
  const [shopSettingsOpen, setShopSettingsOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [todayLabel, setTodayLabel] = useState("Hari ini");
  const [shortDateLabel, setShortDateLabel] = useState("Hari ini");
  const [storageReady, setStorageReady] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  const totals = getLedgerTotals(transactions, debts, baseBalance);
  const reportSummary = useMemo(
    () => getReportSummary(transactions, reportPeriod, referenceDate),
    [transactions, reportPeriod, referenceDate],
  );
  const filteredTransactions = useMemo(
    () =>
      transactions.filter((item) => {
        const matchesKind = kindFilter === "all" || item.kind === kindFilter;
        const matchesDate = matchesDateFilter(item.occurredAt, dateFilter, referenceDate);
        const matchesQuery = item.title.toLowerCase().includes(query.toLowerCase());
        return matchesKind && matchesDate && matchesQuery;
      }),
    [transactions, query, kindFilter, dateFilter, referenceDate],
  );
  const filteredTotals = useMemo(
    () => getLedgerTotals(filteredTransactions, debts, baseBalance),
    [filteredTransactions, debts, baseBalance],
  );

  useEffect(() => {
    let active = true;
    const now = new Date();

    const timer = window.setTimeout(async () => {
      if (!active) return;
      setReferenceDate(now);
      setTodayLabel(formatTodayLabel(now));
      setShortDateLabel(formatShortDateLabel(now));

      if (initialData) {
        setSession(initialData.session);
        setBaseBalance(initialData.openingBalance);
        setTransactions(initialData.transactions);
        setDebts(initialData.debts);
        setSettledDebts(initialData.settledDebts);
        setIsRemote(true);
        writeSession(initialData.session);
        setStorageReady(true);
        return;
      }

      try {
        const response = await fetch("/api/ledger", { cache: "no-store" });
        if (response.ok) {
          const data = (await response.json()) as {
            session: ShopSession;
            openingBalance: number;
            transactions: Transaction[];
            debts: Debt[];
            settledDebts?: Debt[];
          };
          if (!active) return;
          setIsRemote(true);
          setSession(data.session);
          setBaseBalance(data.openingBalance);
          setTransactions(data.transactions);
          setDebts(data.debts);
          setSettledDebts(data.settledDebts ?? []);
          writeSession(data.session);
          setStorageReady(true);
          return;
        }
      } catch {
        // Fallback to localStorage when offline or DB is not running yet
      }

      try {
        const savedLedger = readLedger();
        if (savedLedger.transactions) setTransactions(savedLedger.transactions);
        if (savedLedger.debts) setDebts(savedLedger.debts);

        const savedSession = readSession();
        if (savedSession) setSession(savedSession);
      } catch {
        showNotice("Catatan lokal tidak dapat dibaca");
      }
      if (active) setStorageReady(true);
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [initialData]);

  useEffect(() => {
    if (!storageReady || isRemote) return;
    writeLedger({ transactions, debts });
  }, [debts, isRemote, storageReady, transactions]);

  function setPage(target: PageName) {
    if (target === page) return;
    router.push(pageRoutes[target]);
  }

  function showNotice(message: string) {
    setNotice(message);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(""), 2400);
  }

  function openEntry(kind: EntryKind) {
    setEditingTransactionId(null);
    setTitle("");
    setCustomer("");
    setAmount("");
    setFormError("");
    setEntryKind(kind);
  }

  function openEditTransaction(transaction: Transaction) {
    setEditingTransactionId(transaction.id);
    setTitle(transaction.title);
    setCustomer("");
    setAmount(String(transaction.amount));
    setFormError("");
    setEntryKind(transaction.kind);
  }

  function closeEntryModal() {
    setEntryKind(null);
    setEditingTransactionId(null);
    setFormError("");
  }

  async function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(amount.replace(/\D/g, ""));
    if (!entryKind) return;

    if (!title.trim()) {
      setFormError("Catatan tidak boleh kosong.");
      return;
    }

    if (!value || value <= 0) {
      setFormError("Masukkan jumlah lebih dari Rp 0.");
      return;
    }

    if (isRemote) {
      try {
        if (editingTransactionId !== null) {
          const response = await fetch(`/api/transactions/${editingTransactionId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: title.trim(), amount: value }),
          });
          const data = (await response.json()) as { transaction?: Transaction; error?: string };
          if (!response.ok || !data.transaction) {
            setFormError(data.error || "Gagal memperbarui catatan.");
            return;
          }
          setTransactions((current) =>
            current.map((item) =>
              item.id === editingTransactionId ? data.transaction! : item,
            ),
          );
          closeEntryModal();
          showNotice("Catatan berhasil diperbarui");
          return;
        }

        const response = await fetch("/api/entries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: entryKind,
            title: title.trim(),
            amount: value,
            customer: customer.trim(),
          }),
        });
        const data = (await response.json()) as {
          transaction?: Transaction;
          debt?: Debt | null;
          error?: string;
        };
        if (!response.ok || !data.transaction) {
          setFormError(data.error || "Gagal menyimpan catatan.");
          return;
        }
        setTransactions((current) => [data.transaction!, ...current]);
        if (data.debt) setDebts((current) => [data.debt!, ...current]);
        closeEntryModal();
        showNotice("Catatan tersimpan ke database");
        return;
      } catch {
        setFormError("Koneksi ke server terputus.");
        return;
      }
    }

    if (editingTransactionId !== null) {
      setTransactions((current) =>
        current.map((item) =>
          item.id === editingTransactionId
            ? { ...item, title: title.trim(), amount: value }
            : item,
        ),
      );
      closeEntryModal();
      showNotice("Catatan berhasil diperbarui");
      return;
    }

    const entry = createEntry(entryKind, title.trim(), value, customer.trim());
    setTransactions((current) => [entry.transaction, ...current]);
    if (entry.debt) setDebts((current) => [entry.debt!, ...current]);
    closeEntryModal();
    showNotice("Catatan berhasil disimpan");
  }

  async function deleteTransaction(id: EntryId) {
    if (isRemote) {
      try {
        const response = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
        if (!response.ok) {
          showNotice("Gagal menghapus catatan");
          return;
        }
      } catch {
        showNotice("Koneksi ke server terputus");
        return;
      }
    }

    setTransactions((current) => current.filter((item) => item.id !== id));
    showNotice("Catatan dihapus");
  }

  async function settleDebt(id: EntryId, paidAmount?: number) {
    const settled = debts.find((debt) => debt.id === id);
    if (!settled) return;

    const payment = Math.min(paidAmount ?? settled.amount, settled.amount);
    if (payment <= 0) return;

    if (isRemote) {
      try {
        const response = await fetch(`/api/debts/${id}/settle`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paidAmount: payment }),
        });
        const data = (await response.json()) as {
          settled?: boolean;
          debt?: Debt | null;
          transaction?: Transaction;
          error?: string;
        };
        if (!response.ok || !data.transaction) {
          showNotice(data.error || "Gagal memproses utang");
          return;
        }
        if (data.settled || !data.debt) {
          setDebts((current) => current.filter((debt) => debt.id !== id));
          setSettledDebts((current) => [
            {
              ...settled,
              amount: settled.initialAmount ?? settled.amount,
              status: "paid",
              settledAt: new Date().toISOString(),
            },
            ...current,
          ]);
          showNotice("Utang ditandai lunas");
        } else {
          setDebts((current) =>
            current.map((debt) => (debt.id === id ? data.debt! : debt)),
          );
          showNotice("Cicilan utang dicatat");
        }
        setTransactions((current) => [data.transaction!, ...current]);
        return;
      } catch {
        showNotice("Koneksi ke server terputus");
        return;
      }
    }

    const remaining = settled.amount - payment;
    if (remaining <= 0) {
      setDebts((current) => current.filter((debt) => debt.id !== id));
      setSettledDebts((current) => [
        {
          ...settled,
          amount: settled.initialAmount ?? settled.amount,
          status: "paid",
          settledAt: new Date().toISOString(),
        },
        ...current,
      ]);
      showNotice("Utang ditandai lunas");
    } else {
      setDebts((current) =>
        current.map((debt) => (debt.id === id ? { ...debt, amount: remaining } : debt)),
      );
      showNotice("Cicilan utang dicatat");
    }

    setTransactions((current) => [createDebtPayment(settled, payment), ...current]);
  }

  async function deleteDebt(id: EntryId) {
    if (isRemote) {
      try {
        const response = await fetch(`/api/debts/${id}`, { method: "DELETE" });
        if (!response.ok) {
          showNotice("Gagal menghapus catatan utang");
          return;
        }
      } catch {
        showNotice("Koneksi ke server terputus");
        return;
      }
    }

    setDebts((current) => current.filter((debt) => debt.id !== id));
    setSettledDebts((current) => current.filter((debt) => debt.id !== id));
    showNotice("Catatan utang dihapus");
  }

  async function saveShopSettings(payload: {
    ownerName: string;
    shopName: string;
    shopCategory: string;
    openingBalance: number;
    email: string;
    currentPassword: string;
    newPassword: string;
  }): Promise<string | null> {
    if (isRemote) {
      try {
        const response = await fetch("/api/shop", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await response.json()) as {
          session?: ShopSession;
          openingBalance?: number;
          error?: string;
        };
        if (!response.ok || !data.session) {
          return data.error || "Gagal menyimpan pengaturan toko.";
        }
        setSession(data.session);
        setBaseBalance(data.openingBalance ?? payload.openingBalance);
        writeSession(data.session);
        setShopSettingsOpen(false);
        showNotice("Pengaturan toko disimpan");
        return null;
      } catch {
        return "Koneksi ke server terputus.";
      }
    }

    const updatedSession: ShopSession = {
      ...session,
      ownerName: payload.ownerName,
      shopName: payload.shopName,
      shopCategory: payload.shopCategory,
      email: payload.email || session.email,
    };
    setSession(updatedSession);
    setBaseBalance(payload.openingBalance);
    writeSession(updatedSession);
    setShopSettingsOpen(false);
    showNotice("Pengaturan toko disimpan");
    return null;
  }

  function exportTransactionsCsv() {
    if (!filteredTransactions.length) {
      showNotice("Tidak ada transaksi untuk diunduh");
      return;
    }

    const csv = buildTransactionsCsv(filteredTransactions);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "catatkicep-transaksi.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice("File CSV berhasil diunduh");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    writeSession(null);
    window.location.replace("/login");
  }

  return {
    page,
    setPage,
    session,
    baseBalance,
    shopSettingsOpen,
    setShopSettingsOpen,
    saveShopSettings,
    transactions,
    debts,
    settledDebts,
    entryKind,
    editingTransactionId,
    title,
    setTitle,
    customer,
    setCustomer,
    amount,
    setAmount,
    formError,
    query,
    setQuery,
    kindFilter,
    setKindFilter,
    dateFilter,
    setDateFilter,
    reportPeriod,
    setReportPeriod,
    reportSummary,
    notice,
    todayLabel,
    shortDateLabel,
    totals,
    filteredTransactions,
    filteredTotals,
    exportTransactionsCsv,
    openEntry,
    openEditTransaction,
    closeEntryModal,
    saveEntry,
    deleteTransaction,
    deleteDebt,
    settleDebt,
    showNotice,
    logout,
  };
}
