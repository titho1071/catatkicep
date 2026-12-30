import { useState } from "react";
import { formatRupiah, type Debt, type EntryId } from "../../models/catat-kicep";

type DebtRowProps = {
  debt: Debt;
  onSettle: (id: EntryId, paidAmount?: number) => void;
  onDelete?: (id: EntryId) => void;
  expanded?: boolean;
};

export function DebtRow({ debt, onSettle, onDelete, expanded = false }: DebtRowProps) {
  const [payingPartial, setPayingPartial] = useState(false);
  const [partialAmount, setPartialAmount] = useState("");
  const isPaid = debt.status === "paid";

  function submitPartial() {
    const value = Number(partialAmount.replace(/\D/g, ""));
    if (!value || value <= 0) return;
    onSettle(debt.id, value);
    setPayingPartial(false);
    setPartialAmount("");
  }

  return (
    <div className={`debt-row ${expanded ? "expanded" : ""}`}>
      <span className="debt-avatar">{debt.initials}</span>
      <span className="debt-person">
        <strong>{debt.name}</strong>
        <small>{debt.note}</small>
      </span>
      <span className="debt-amount">
        <strong>{formatRupiah(isPaid ? (debt.initialAmount ?? debt.amount) : debt.amount)}</strong>
        {isPaid ? (
          <span className="row-actions">
            <span className="trend">Lunas</span>
            {expanded && onDelete && (
              <button
                type="button"
                className="row-action-btn danger"
                onClick={() => onDelete(debt.id)}
              >
                Hapus
              </button>
            )}
          </span>
        ) : payingPartial ? (
          <span className="partial-pay-inline">
            <input
              type="text"
              inputMode="numeric"
              value={partialAmount}
              onChange={(event) => setPartialAmount(event.target.value.replace(/\D/g, ""))}
              placeholder="Nominal"
              aria-label={`Nominal cicilan ${debt.name}`}
              autoFocus
            />
            <button type="button" onClick={submitPartial}>Simpan</button>
            <button
              type="button"
              className="muted-btn"
              onClick={() => {
                setPayingPartial(false);
                setPartialAmount("");
              }}
            >
              Batal
            </button>
          </span>
        ) : (
          <span className="row-actions">
            {expanded && (
              <button type="button" onClick={() => setPayingPartial(true)}>
                Cicil
              </button>
            )}
            <button type="button" onClick={() => onSettle(debt.id)}>
              Lunasi
            </button>
            {expanded && onDelete && (
              <button
                type="button"
                className="row-action-btn danger"
                onClick={() => onDelete(debt.id)}
              >
                Hapus
              </button>
            )}
          </span>
        )}
      </span>
    </div>
  );
}

export function EmptyDebts({ settled = false }: { settled?: boolean }) {
  return (
    <div className="empty-debts">
      <span>✓</span>
      <strong>{settled ? "Belum ada riwayat lunas" : "Semua utang beres!"}</strong>
      <small>
        {settled
          ? "Utang yang sudah dilunasi akan muncul di sini."
          : "Belum ada catatan yang menunggu."}
      </small>
    </div>
  );
}
