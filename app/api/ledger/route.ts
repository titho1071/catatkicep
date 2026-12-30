import { NextResponse } from "next/server";
import { getShopLedgerData } from "../../lib/ledger";

export async function GET() {
  try {
    const ledger = await getShopLedgerData();
    if (!ledger) {
      return NextResponse.json({ error: "Belum masuk" }, { status: 401 });
    }

    return NextResponse.json(ledger);
  } catch (error) {
    console.error("Ledger GET error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data toko dari database." },
      { status: 500 },
    );
  }
}
