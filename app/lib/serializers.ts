import type { Transaksi, Utang } from "@prisma/client";
import { getInitials, type Debt, type EntryKind, type Transaction } from "../models/catat-kicep";

const kindToFrontend: Record<Transaksi["jenis_transaksi"], EntryKind> = {
  pemasukan: "income",
  pengeluaran: "expense",
  utang: "debt",
};

export const kindToDb: Record<EntryKind, Transaksi["jenis_transaksi"]> = {
  income: "pemasukan",
  expense: "pengeluaran",
  debt: "utang",
};

export function formatTimeId(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function serializeTransaction(row: Transaksi): Transaction {
  return {
    id: row.id.toString(),
    title: row.judul,
    time: formatTimeId(row.tanggal_transaksi),
    occurredAt: row.tanggal_transaksi.toISOString(),
    amount: Math.round(Number(row.jumlah)),
    kind: kindToFrontend[row.jenis_transaksi],
  };
}

export function serializeDebt(row: Utang): Debt {
  return {
    id: row.id.toString(),
    name: row.nama_pelanggan,
    note: row.keterangan,
    amount: Math.round(Number(row.sisa_utang)),
    initialAmount: Math.round(Number(row.jumlah_awal)),
    status: row.status === "lunas" ? "paid" : "unpaid",
    settledAt: row.tanggal_lunas ? row.tanggal_lunas.toISOString() : null,
    initials: getInitials(row.nama_pelanggan),
  };
}
