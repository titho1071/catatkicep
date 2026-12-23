import { formatRupiah, type Debt, type EntryKind } from "../../models/catat-kicep";
import { DebtRow, EmptyDebts } from "./debt-row";

type DebtsSectionProps = {
  debts: Debt[];
  outstanding: number;
  onOpenEntry: (kind: EntryKind) => void;
  onSettleDebt: (id: number) => void;
};

export function DebtsSection({
  debts,
  outstanding,
  onOpenEntry,
  onSettleDebt,
}: DebtsSectionProps) {
  return (
    <section className="panel full-panel">
      <div className="panel-heading list-heading">
        <div><small>CATATAN PIUTANG</small><h2>Yang belum dibayar</h2></div>
        <button className="primary-button compact-button" onClick={() => onOpenEntry("debt")}>
          <b>+</b> Catat utang
        </button>
      </div>
      <div className="debt-overview">
        <span>Total piutang<strong>{formatRupiah(outstanding)}</strong></span>
        <span>Pelanggan<strong>{debts.length} orang</strong></span>
        <span>Ingatkan dengan ramah, ya <b>♡</b></span>
      </div>
      {debts.length ? (
        debts.map((debt) => (
          <DebtRow key={debt.id} debt={debt} onSettle={onSettleDebt} expanded />
        ))
      ) : (
        <EmptyDebts />
      )}
    </section>
  );
}
