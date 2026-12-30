import { NextResponse } from "next/server";
import { getActiveShop } from "../../lib/auth";
import { prisma } from "../../lib/prisma";

export async function PATCH(request: Request) {
  try {
    const shop = await getActiveShop();
    if (!shop) {
      return NextResponse.json({ error: "Belum masuk" }, { status: 401 });
    }

    const body = (await request.json()) as {
      ownerName?: string;
      shopName?: string;
      shopCategory?: string;
      openingBalance?: number;
    };

    const ownerName = body.ownerName?.trim() ?? "";
    const shopName = body.shopName?.trim() ?? "";
    const shopCategory = body.shopCategory?.trim() || "Toko kelontong";
    const openingBalance = Math.round(Number(body.openingBalance ?? 0));

    if (!ownerName || !shopName) {
      return NextResponse.json(
        { error: "Nama pemilik dan nama toko wajib diisi." },
        { status: 400 },
      );
    }

    if (!Number.isFinite(openingBalance) || openingBalance < 0) {
      return NextResponse.json(
        { error: "Saldo awal tidak boleh negatif." },
        { status: 400 },
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.pengguna.update({
        where: { id: shop.id_pengguna },
        data: { nama: ownerName },
      });

      const updatedShop = await tx.toko.update({
        where: { id: shop.id },
        data: {
          nama_toko: shopName,
          jenis_usaha: shopCategory,
          saldo_awal: openingBalance,
        },
      });

      return { user, updatedShop };
    });

    return NextResponse.json({
      session: {
        ownerName: updated.user.nama,
        shopName: updated.updatedShop.nama_toko,
        shopCategory: updated.updatedShop.jenis_usaha,
        email: updated.user.email,
      },
      openingBalance: Math.round(Number(updated.updatedShop.saldo_awal)),
    });
  } catch (error) {
    console.error("Shop PATCH error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan toko." },
      { status: 500 },
    );
  }
}
