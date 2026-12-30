import { NextResponse } from "next/server";
import { getActiveShop } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { serializeDebt, serializeTransaction } from "../../lib/serializers";

export async function GET() {
  try {
    const shop = await getActiveShop();
    if (!shop) {
      return NextResponse.json({ error: "Belum masuk" }, { status: 401 });
    }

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

    return NextResponse.json({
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
    });
  } catch (error) {
    console.error("Ledger GET error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data toko dari database." },
      { status: 500 },
    );
  }
}
