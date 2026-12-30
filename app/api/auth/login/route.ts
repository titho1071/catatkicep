import { NextResponse } from "next/server";
import { setSessionCookie, verifyPassword } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi." },
        { status: 400 },
      );
    }

    const user = await prisma.pengguna.findUnique({
      where: { email },
      include: {
        toko: {
          orderBy: { id: "asc" },
          take: 1,
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 },
      );
    }

    const valid = await verifyPassword(password, user.kata_sandi);
    if (!valid) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 },
      );
    }

    const shop = user.toko[0];
    await setSessionCookie(user.id.toString());

    return NextResponse.json({
      session: {
        ownerName: user.nama,
        shopName: shop?.nama_toko ?? "Toko Saya",
        shopCategory: shop?.jenis_usaha ?? "Toko kelontong",
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Gagal masuk. Pastikan koneksi MySQL aktif." },
      { status: 500 },
    );
  }
}
