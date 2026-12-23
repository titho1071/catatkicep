import { formatRupiah, type Transaction } from "../../models/catat-kicep";
import { TransactionList } from "./transaction-list";

type TransactionsSectionProps = {
  items: Transaction[];
  totals: {
    income: number;
    expense: number;
  };
  query: string;
  onQueryChange: (value: string) => void;
};

export function TransactionsSection({
  items,
  totals,
  query,
  onQueryChange,
}: TransactionsSectionProps) {
  return (
    <section className="panel full-panel">
      <div className="panel-heading list-heading">
        <div><small>RABU, 16 DESEMBER</small><h2>Catatan hari ini</h2></div>
        <label className="search-box">
          <span>⌕</span>
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Cari catatan..."
          />
        </label>
      </div>
      <div className="list-summary">
        <span>{items.length} catatan</span>
        <span>Uang masuk <b className="green-text">{formatRupiah(totals.income)}</b></span>
        <span>Uang keluar <b className="coral-text">{formatRupiah(totals.expense)}</b></span>
      </div>
      <TransactionList items={items} />
    </section>
  );
}
