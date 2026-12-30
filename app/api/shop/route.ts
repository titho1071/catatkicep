import { NextResponse } from "next/server";
import { getActiveShop, hashPassword, verifyPassword } from "../../lib/auth";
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
      email?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const ownerName = body.ownerName?.trim() ?? "";
    const shopName = body.shopName?.trim() ?? "";
    const shopCategory = body.shopCategory?.trim() || "Toko kelontong";
    const openingBalance = Math.round(Number(body.openingBalance ?? 0));
    const nextEmail = body.email?.trim().toLowerCase() ?? shop.pengguna.email;
    const currentPassword = body.currentPassword ?? "";
    const newPassword = body.newPassword ?? "";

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

    const emailChanged = nextEmail !== shop.pengguna.email;
    const passwordChanged = newPassword.length > 0;

    if (emailChanged && (!nextEmail || !nextEmail.includes("@"))) {
      return NextResponse.json(
        { error: "Masukkan alamat email yang valid." },
        { status: 400 },
      );
    }

    if (passwordChanged && newPassword.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi baru minimal 6 karakter." },
        { status: 400 },
      );
    }

    let nextPasswordHash: string | undefined;

    if (emailChanged || passwordChanged) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Masukkan kata sandi saat ini untuk mengubah email atau kata sandi." },
          { status: 400 },
        );
      }

      const fullUser = await prisma.pengguna.findUnique({
        where: { id: shop.id_pengguna },
        select: { kata_sandi: true },
      });

      if (!fullUser || !(await verifyPassword(currentPassword, fullUser.kata_sandi))) {
        return NextResponse.json(
          { error: "Kata sandi saat ini salah." },
          { status: 401 },
        );
      }

      if (emailChanged) {
        const existingEmail = await prisma.pengguna.findUnique({
          where: { email: nextEmail },
          select: { id: true },
        });
        if (existingEmail && existingEmail.id !== shop.id_pengguna) {
          return NextResponse.json(
            { error: "Email tersebut sudah digunakan akun lain." },
            { status: 409 },
          );
        }
      }

      if (passwordChanged) {
        nextPasswordHash = await hashPassword(newPassword);
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.pengguna.update({
        where: { id: shop.id_pengguna },
        data: {
          nama: ownerName,
          email: nextEmail,
          ...(nextPasswordHash ? { kata_sandi: nextPasswordHash } : {}),
        },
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
