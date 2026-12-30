import { getActiveShop } from "./auth";
import { prisma } from "./prisma";
import { serializeDebt, serializeTransaction } from "./serializers";
import type { Debt, ShopSession, Transaction } from "../models/catat-kicep";

export type LedgerPayload = {
  session: ShopSession;
  openingBalance: number;
  transactions: Transaction[];
  debts: Debt[];
  settledDebts: Debt[];
};

export async function getShopLedgerData(): Promise<LedgerPayload | null> {
  const shop = await getActiveShop();
  if (!shop) return null;

  const [transactions, unpaidDebts, paidDebts] = await Promise.all([
    prisma.transaksi.findMany({
      where: { id_toko: shop.id },
      orderBy: [{ tanggal_transaksi: "desc" }, { id: "desc" }],
    }),
    prisma.utang.findMany({
      where: { id_toko: shop.id, status: "belum_lunas" },
      orderBy: [{ tanggal_dibuat: "desc" }, { id: "desc" }],
    }),
    prisma.utang.findMany({
      where: { id_toko: shop.id, status: "lunas" },
      orderBy: [{ tanggal_lunas: "desc" }, { id: "desc" }],
    }),
  ]);

  return {
    session: {
      ownerName: shop.pengguna.nama,
      shopName: shop.nama_toko,
      shopCategory: shop.jenis_usaha,
      email: shop.pengguna.email,
    },
    openingBalance: Math.round(Number(shop.saldo_awal)),
    transactions: transactions.map(serializeTransaction),
    debts: unpaidDebts.map(serializeDebt),
    settledDebts: paidDebts.map(serializeDebt),
  };
}
