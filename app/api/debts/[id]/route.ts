import { NextResponse } from "next/server";
import { getActiveShop } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const shop = await getActiveShop();
    if (!shop) {
      return NextResponse.json({ error: "Belum masuk" }, { status: 401 });
    }

    const { id } = await context.params;
    const debtId = BigInt(id);

    const existing = await prisma.utang.findFirst({
      where: { id: debtId, id_toko: shop.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Catatan utang tidak ditemukan." }, { status: 404 });
    }

    await prisma.utang.delete({ where: { id: debtId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Debt DELETE error:", error);
    return NextResponse.json({ error: "Gagal menghapus catatan utang." }, { status: 500 });
  }
}
