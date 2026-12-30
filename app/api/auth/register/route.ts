import { NextResponse } from "next/server";
import { hashPassword, setSessionCookie } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      ownerName?: string;
      shopName?: string;
      shopCategory?: string;
      email?: string;
      password?: string;
    };

    const ownerName = body.ownerName?.trim() ?? "";
    const shopName = body.shopName?.trim() ?? "";
    const shopCategory = body.shopCategory?.trim() || "Toko kelontong";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!ownerName || !shopName) {
      return NextResponse.json(
        { error: "Nama pemilik dan nama toko wajib diisi." },
        { status: 400 },
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Masukkan alamat email yang valid." },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal 6 karakter." },
        { status: 400 },
      );
    }

    const existing = await prisma.pengguna.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email ini sudah terdaftar. Silakan masuk." },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.pengguna.create({
        data: {
          nama: ownerName,
          email,
          kata_sandi: passwordHash,
        },
      });

      const shop = await tx.toko.create({
        data: {
          id_pengguna: user.id,
          nama_toko: shopName,
          jenis_usaha: shopCategory,
          saldo_awal: 0,
        },
      });

      return { user, shop };
    });

    await setSessionCookie(created.user.id.toString());

    return NextResponse.json(
      {
        session: {
          ownerName: created.user.nama,
          shopName: created.shop.nama_toko,
          shopCategory: created.shop.jenis_usaha,
          email: created.user.email,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun. Pastikan koneksi MySQL aktif." },
      { status: 500 },
    );
  }
}
