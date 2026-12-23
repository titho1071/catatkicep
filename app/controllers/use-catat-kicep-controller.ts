"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createDebtPayment,
  createEntry,
  getLedgerTotals,
  initialDebts,
  initialTransactions,
  readLedger,
  writeLedger,
  type EntryKind,
  type PageName,
} from "../models/catat-kicep";

export function useCatatKicepController() {
  const [page, setPage] = useState<PageName>("Ringkasan");
  const [transactions, setTransactions] = useState(initialTransactions);
  const [debts, setDebts] = useState(initialDebts);
  const [entryKind, setEntryKind] = useState<EntryKind | null>(null);
  const [title, setTitle] = useState("");
  const [customer, setCustomer] = useState("");
  const [amount, setAmount] = useState("");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [storageReady, setStorageReady] = useState(false);

  const totals = getLedgerTotals(transactions, debts);
  const filteredTransactions = useMemo(
    () => transactions.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())),
    [transactions, query],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedLedger = readLedger();
        if (savedLedger.transactions) setTransactions(savedLedger.transactions);
        if (savedLedger.debts) setDebts(savedLedger.debts);
      } catch {
        showNotice("Catatan lokal tidak dapat dibaca");
      }
      setStorageReady(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    writeLedger({ transactions, debts });
  }, [debts, storageReady, transactions]);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2400);
  }

  function openEntry(kind: EntryKind) {
    setTitle("");
    setCustomer("");
    setAmount("");
    setEntryKind(kind);
  }

  function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(amount.replace(/\D/g, ""));
    if (!value || !title.trim() || !entryKind) return;

    const entry = createEntry(entryKind, title.trim(), value, customer.trim());
    setTransactions((current) => [entry.transaction, ...current]);
    if (entry.debt) setDebts((current) => [entry.debt!, ...current]);
    setEntryKind(null);
    showNotice("Catatan berhasil disimpan");
  }

  function settleDebt(id: number) {
    const settled = debts.find((debt) => debt.id === id);
    if (!settled) return;

    setDebts((current) => current.filter((debt) => debt.id !== id));
    setTransactions((current) => [createDebtPayment(settled), ...current]);
    showNotice("Utang ditandai lunas");
  }

  return {
    page,
    setPage,
    transactions,
    debts,
    entryKind,
    setEntryKind,
    title,
    setTitle,
    customer,
    setCustomer,
    amount,
    setAmount,
    query,
    setQuery,
    notice,
    totals,
    filteredTransactions,
    openEntry,
    saveEntry,
    settleDebt,
    showNotice,
  };
}