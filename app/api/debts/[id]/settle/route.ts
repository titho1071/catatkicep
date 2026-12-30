import { NextResponse } from "next/server";
import { getActiveShop } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";
import { serializeDebt, serializeTransaction } from "../../../../lib/serializers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const shop = await getActiveShop();
    if (!shop) {
      return NextResponse.json({ error: "Belum masuk" }, { status: 401 });
    }

    const { id } = await context.params;
    const debtId = BigInt(id);

    const body = (await request.json().catch(() => ({}))) as {
      paidAmount?: number;
    };

    const result = await prisma.$transaction(async (tx) => {
      const debt = await tx.utang.findFirst({
        where: { id: debtId, id_toko: shop.id, status: "belum_lunas" },
      });

      if (!debt) {
        return null;
      }

      const currentRemaining = Math.round(Number(debt.sisa_utang));
      const requested = body.paidAmount ? Math.round(Number(body.paidAmount)) : currentRemaining;
      const payment = Math.min(requested, currentRemaining);

      if (!Number.isFinite(payment) || payment <= 0) {
        throw new Error("INVALID_AMOUNT");
      }

      const remaining = currentRemaining - payment;
      const isPaidOff = remaining <= 0;

      const updatedDebt = await tx.utang.update({
        where: { id: debtId },
        data: {
          sisa_utang: remaining,
          status: isPaidOff ? "lunas" : "belum_lunas",
          tanggal_lunas: isPaidOff ? new Date() : null,
        },
      });

      const createdTx = await tx.transaksi.create({
        data: {
          id_toko: shop.id,
          id_utang: debt.id,
          jenis_transaksi: "pemasukan",
          judul: isPaidOff
            ? `Pembayaran utang - ${debt.nama_pelanggan}`
            : `Cicilan utang - ${debt.nama_pelanggan}`,
          jumlah: payment,
        },
      });

      return {
        settled: isPaidOff,
        debt: isPaidOff ? null : serializeDebt(updatedDebt),
        transaction: serializeTransaction(createdTx),
      };
    });

    if (!result) {
      return NextResponse.json({ error: "Data utang tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_AMOUNT") {
      return NextResponse.json({ error: "Nominal pembayaran tidak valid." }, { status: 400 });
    }
    console.error("Settle debt error:", error);
    return NextResponse.json({ error: "Gagal memproses pembayaran utang." }, { status: 500 });
  }
}
