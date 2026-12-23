import { formatRupiah, type Debt } from "../../models/catat-kicep";

type DebtRowProps = {
  debt: Debt;
  onSettle: (id: number) => void;
  expanded?: boolean;
};

export function DebtRow({ debt, onSettle, expanded = false }: DebtRowProps) {
  return (
    <div className={`debt-row ${expanded ? "expanded" : ""}`}>
      <span className="debt-avatar">{debt.initials}</span>
      <span className="debt-person"><strong>{debt.name}</strong><small>{debt.note}</small></span>
      <span className="debt-amount">
        <strong>{formatRupiah(debt.amount)}</strong>
        <button onClick={() => onSettle(debt.id)}>Lunasi</button>
      </span>
    </div>
  );
}

export function EmptyDebts() {
  return (
    <div className="empty-debts">
      <span>✓</span><strong>Semua utang beres!</strong><small>Belum ada catatan yang menunggu.</small>
    </div>
  );
}
