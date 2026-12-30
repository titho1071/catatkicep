import { formatRupiah, type EntryId, type Transaction } from "../../models/catat-kicep";

type TransactionListProps = {
  items: Transaction[];
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: EntryId) => void;
};

export function TransactionList({ items, onEdit, onDelete }: TransactionListProps) {
  if (!items.length) return <p className="empty-state">Belum ada catatan yang cocok.</p>;

  return (
    <div className="transaction-list">
      {items.map((item) => (
        <div className="transaction-row" key={item.id}>
          <span className={`transaction-icon ${item.kind}`}>
            {item.kind === "income" ? "↓" : item.kind === "expense" ? "↑" : "◷"}
          </span>
          <span className="transaction-copy">
            <strong>{item.title}</strong>
            <small>
              {item.time} <i />{" "}
              {item.kind === "income" ? "Penjualan" : item.kind === "expense" ? "Pengeluaran" : "Utang baru"}
            </small>
          </span>
          <div className="transaction-right">
            <strong className={`transaction-amount ${item.kind}`}>
              {item.kind === "income" ? "+" : item.kind === "expense" ? "−" : ""}
              {formatRupiah(item.amount)}
            </strong>
            {(onEdit || onDelete) && (
              <span className="row-actions">
                {onEdit && (
                  <button
                    type="button"
                    className="row-action-btn"
                    onClick={() => onEdit(item)}
                  >
                    Ubah
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className="row-action-btn danger"
                    onClick={() => onDelete(item.id)}
                  >
                    Hapus
                  </button>
                )}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
