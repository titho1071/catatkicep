import { formatRupiah, type Transaction } from "../../models/catat-kicep";

export function TransactionList({ items }: { items: Transaction[] }) {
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
          <strong className={`transaction-amount ${item.kind}`}>
            {item.kind === "income" ? "+" : item.kind === "expense" ? "−" : ""}
            {formatRupiah(item.amount)}
          </strong>
        </div>
      ))}
    </div>
  );
}
