import { NextResponse } from "next/server";
import { getActiveShop } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { kindToDb, serializeDebt, serializeTransaction } from "../../lib/serializers";
import type { EntryKind } from "../../models/catat-kicep";

export async function POST(request: Request) {
  try {
    const shop = await getActiveShop();
    if (!shop) {
      return NextResponse.json({ error: "Belum masuk" }, { status: 401 });
    }

    const body = (await request.json()) as {
      kind?: EntryKind;
      title?: string;
      amount?: number;
      customer?: string;
    };

    const kind = body.kind;
    const title = body.title?.trim() ?? "";
    const amount = Math.round(Number(body.amount ?? 0));
    const customer = body.customer?.trim() ?? "";

    if (!kind || !["income", "expense", "debt"].includes(kind)) {
      return NextResponse.json({ error: "Jenis transaksi tidak valid." }, { status: 400 });
    }

    if (!title) {
      return NextResponse.json({ error: "Catatan tidak boleh kosong." }, { status: 400 });
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Jumlah harus lebih dari Rp 0." }, { status: 400 });
    }

    if (kind !== "debt") {
      const createdTx = await prisma.transaksi.create({
        data: {
          id_toko: shop.id,
          jenis_transaksi: kindToDb[kind],
          judul: title,
          jumlah: amount,
        },
      });

      return NextResponse.json(
        { transaction: serializeTransaction(createdTx), debt: null },
        { status: 201 },
      );
    }

    const customerName = customer || title;

    const result = await prisma.$transaction(async (tx) => {
      const debt = await tx.utang.create({
        data: {
          id_toko: shop.id,
          nama_pelanggan: customerName,
          keterangan: title,
          jumlah_awal: amount,
          sisa_utang: amount,
          status: "belum_lunas",
        },
      });

      const createdTx = await tx.transaksi.create({
        data: {
          id_toko: shop.id,
          id_utang: debt.id,
          jenis_transaksi: "utang",
          judul: `Utang ${customerName} · ${title}`,
          jumlah: amount,
        },
      });

      return { debt, createdTx };
    });

    return NextResponse.json(
      {
        transaction: serializeTransaction(result.createdTx),
        debt: serializeDebt(result.debt),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Entry POST error:", error);
    return NextResponse.json({ error: "Gagal menyimpan catatan." }, { status: 500 });
  }
}
