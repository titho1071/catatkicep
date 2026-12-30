import { NextResponse } from "next/server";
import { getActiveShop } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";
import { serializeTransaction } from "../../../lib/serializers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const shop = await getActiveShop();
    if (!shop) {
      return NextResponse.json({ error: "Belum masuk" }, { status: 401 });
    }

    const { id } = await context.params;
    const txId = BigInt(id);

    const body = (await request.json()) as {
      title?: string;
      amount?: number;
    };

    const title = body.title?.trim() ?? "";
    const amount = Math.round(Number(body.amount ?? 0));

    if (!title) {
      return NextResponse.json({ error: "Catatan tidak boleh kosong." }, { status: 400 });
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Jumlah harus lebih dari Rp 0." }, { status: 400 });
    }

    const existing = await prisma.transaksi.findFirst({
      where: { id: txId, id_toko: shop.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    }

    const updated = await prisma.transaksi.update({
      where: { id: txId },
      data: { judul: title, jumlah: amount },
    });

    return NextResponse.json({ transaction: serializeTransaction(updated) });
  } catch (error) {
    console.error("Transaction PATCH error:", error);
    return NextResponse.json({ error: "Gagal memperbarui transaksi." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const shop = await getActiveShop();
    if (!shop) {
      return NextResponse.json({ error: "Belum masuk" }, { status: 401 });
    }

    const { id } = await context.params;
    const txId = BigInt(id);

    const existing = await prisma.transaksi.findFirst({
      where: { id: txId, id_toko: shop.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    }

    await prisma.transaksi.delete({ where: { id: txId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Transaction DELETE error:", error);
    return NextResponse.json({ error: "Gagal menghapus transaksi." }, { status: 500 });
  }
}
