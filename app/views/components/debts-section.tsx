"use client";

import { useState } from "react";
import { formatRupiah, type Debt, type EntryId, type EntryKind } from "../../models/catat-kicep";
import { DebtRow, EmptyDebts } from "./debt-row";

type DebtsSectionProps = {
  debts: Debt[];
  settledDebts: Debt[];
  outstanding: number;
  onOpenEntry: (kind: EntryKind) => void;
  onSettleDebt: (id: EntryId, paidAmount?: number) => void;
  onDeleteDebt: (id: EntryId) => void;
};

export function DebtsSection({
  debts,
  settledDebts,
  outstanding,
  onOpenEntry,
  onSettleDebt,
  onDeleteDebt,
}: DebtsSectionProps) {
  const [tab, setTab] = useState<"unpaid" | "paid">("unpaid");
  const visibleDebts = tab === "unpaid" ? debts : settledDebts;

  return (
    <section className="panel full-panel">
      <div className="panel-heading list-heading">
        <div>
          <small>CATATAN PIUTANG</small>
          <h2>{tab === "unpaid" ? "Yang belum dibayar" : "Riwayat sudah lunas"}</h2>
        </div>
        <button className="primary-button compact-button" onClick={() => onOpenEntry("debt")}>
          <b>+</b> Catat utang
        </button>
      </div>
      <div className="debt-overview">
        <span>Total piutang<strong>{formatRupiah(outstanding)}</strong></span>
        <span>Belum lunas<strong>{debts.length} orang</strong></span>
        <span>Sudah lunas<strong>{settledDebts.length} catatan</strong></span>
      </div>
      <div className="filter-chips" role="tablist" aria-label="Status utang">
        <button
          type="button"
          className={`filter-chip ${tab === "unpaid" ? "active" : ""}`}
          onClick={() => setTab("unpaid")}
        >
          Belum lunas ({debts.length})
        </button>
        <button
          type="button"
          className={`filter-chip ${tab === "paid" ? "active" : ""}`}
          onClick={() => setTab("paid")}
        >
          Sudah lunas ({settledDebts.length})
        </button>
      </div>
      {visibleDebts.length ? (
        visibleDebts.map((debt) => (
          <DebtRow
            key={debt.id}
            debt={debt}
            onSettle={onSettleDebt}
            onDelete={onDeleteDebt}
            expanded
          />
        ))
      ) : (
        <EmptyDebts settled={tab === "paid"} />
      )}
    </section>
  );
}
