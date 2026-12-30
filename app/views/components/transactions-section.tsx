import {
  formatRupiah,
  type EntryId,
  type Transaction,
  type TransactionDateFilter,
  type TransactionFilter,
} from "../../models/catat-kicep";
import { TransactionList } from "./transaction-list";

type TransactionsSectionProps = {
  items: Transaction[];
  shortDateLabel: string;
  totals: {
    income: number;
    expense: number;
  };
  query: string;
  kindFilter: TransactionFilter;
  dateFilter: TransactionDateFilter;
  onQueryChange: (value: string) => void;
  onKindFilterChange: (value: TransactionFilter) => void;
  onDateFilterChange: (value: TransactionDateFilter) => void;
  onExportCsv: () => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: EntryId) => void;
};

const filterOptions: { value: TransactionFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "income", label: "Penjualan" },
  { value: "expense", label: "Pengeluaran" },
  { value: "debt", label: "Utang" },
];

export function TransactionsSection({
  items,
  shortDateLabel,
  totals,
  query,
  kindFilter,
  dateFilter,
  onQueryChange,
  onKindFilterChange,
  onDateFilterChange,
  onExportCsv,
  onEdit,
  onDelete,
}: TransactionsSectionProps) {
  return (
    <section className="panel full-panel">
      <div className="panel-heading list-heading">
        <div>
          <small>{shortDateLabel.toUpperCase()}</small>
          <h2>Catatan transaksi</h2>
        </div>
        <div className="tx-toolbar-actions">
          <label className="search-box">
            <span>⌕</span>
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Cari catatan..."
            />
          </label>
          <select
            aria-label="Filter periode transaksi"
            className="report-select"
            value={dateFilter}
            onChange={(event) => onDateFilterChange(event.target.value as TransactionDateFilter)}
          >
            <option value="all">Semua waktu</option>
            <option value="today">Hari ini</option>
            <option value="7d">7 hari terakhir</option>
            <option value="30d">30 hari terakhir</option>
          </select>
          <button
            type="button"
            className="export-button"
            onClick={onExportCsv}
          >
            Unduh CSV
          </button>
        </div>
      </div>
      <div className="filter-chips" role="tablist" aria-label="Filter jenis transaksi">
        {filterOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`filter-chip ${kindFilter === option.value ? "active" : ""}`}
            onClick={() => onKindFilterChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="list-summary">
        <span>{items.length} catatan</span>
        <span>Uang masuk <b className="green-text">{formatRupiah(totals.income)}</b></span>
        <span>Uang keluar <b className="coral-text">{formatRupiah(totals.expense)}</b></span>
      </div>
      <TransactionList items={items} onEdit={onEdit} onDelete={onDelete} />
    </section>
  );
}
