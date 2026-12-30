import {
  formatRupiah,
  type Debt,
  type EntryId,
  type EntryKind,
  type PageName,
  type Transaction,
} from "../../models/catat-kicep";
import { DebtRow, EmptyDebts } from "./debt-row";
import { TransactionList } from "./transaction-list";

type OverviewSectionProps = {
  totals: {
    income: number;
    expense: number;
    outstanding: number;
    balance: number;
  };
  transactions: Transaction[];
  debts: Debt[];
  onOpenEntry: (kind: EntryKind) => void;
  onSelectPage: (page: PageName) => void;
  onSettleDebt: (id: EntryId, paidAmount?: number) => void;
};

export function OverviewSection({
  totals,
  transactions,
  debts,
  onOpenEntry,
  onSelectPage,
  onSettleDebt,
}: OverviewSectionProps) {
  return (
    <>
      <section className="summary-grid" aria-label="Ringkasan hari ini">
        <article className="summary-card balance-card">
          <div className="card-label">SALDO TOKO <span>Rp</span></div>
          <strong>{formatRupiah(totals.balance)}</strong>
          <small><i /> Kas tercatat hari ini</small>
          <div className="balance-bars"><i /><i /><i /><i /><i /><i /></div>
        </article>
        <article className="summary-card">
          <div className="card-label">UANG MASUK <span className="round-icon income-icon">↓</span></div>
          <strong>{formatRupiah(totals.income)}</strong>
          <small>Dari penjualan tercatat <b className="trend">Masuk</b></small>
          <div className="mini-bars"><i /><i /><i /><i /><i /><i /><i /></div>
        </article>
        <article className="summary-card">
          <div className="card-label">UANG KELUAR <span className="round-icon expense-icon">↑</span></div>
          <strong>{formatRupiah(totals.expense)}</strong>
          <small>Belanja & pengeluaran <b className="trend muted-trend">Hari ini</b></small>
          <div className="mini-bars warm-bars"><i /><i /><i /><i /><i /><i /><i /></div>
        </article>
      </section>

      <section className="quick-actions">
        <div className="quick-intro">
          <small>BIAR KICEP, CATAT DULU</small>
          <strong>Ada transaksi baru?</strong>
        </div>
        <button onClick={() => onOpenEntry("income")}>
          <i className="quick-sale">＋</i>
          <span><strong>Penjualan</strong><small>Uang masuk</small></span>
          <b>↗</b>
        </button>
        <button onClick={() => onOpenEntry("expense")}>
          <i className="quick-expense">−</i>
          <span><strong>Pengeluaran</strong><small>Uang keluar</small></span>
          <b>↗</b>
        </button>
        <button onClick={() => onOpenEntry("debt")}>
          <i className="quick-debt">◷</i>
          <span><strong>Catat utang</strong><small>Belum dibayar</small></span>
          <b>↗</b>
        </button>
      </section>

      <div className="dashboard-grid">
        <section className="panel transactions-panel">
          <div className="panel-heading">
            <div><small>AKTIVITAS TOKO</small><h2>Transaksi terbaru</h2></div>
            <button className="text-button" onClick={() => onSelectPage("Transaksi")}>
              Lihat semua <b>→</b>
            </button>
          </div>
          <TransactionList items={transactions.slice(0, 5)} />
          <button className="mobile-see-all" onClick={() => onSelectPage("Transaksi")}>
            Lihat semua transaksi →
          </button>
        </section>
        <section className="panel debt-panel">
          <div className="panel-heading">
            <div>
              <small>JANGAN SAMPAI LUPA</small>
              <h2>Utang pelanggan <b className="count-badge">{debts.length}</b></h2>
            </div>
            <button
              aria-label="Tambah utang pelanggan"
              className="add-button"
              onClick={() => onOpenEntry("debt")}
            >
              +
            </button>
          </div>
          <div className="debt-total">
            <span>Total belum dibayar</span>
            <strong>{formatRupiah(totals.outstanding)}</strong>
          </div>
          {debts.length ? (
            <div>
              {debts.slice(0, 3).map((debt) => (
                <DebtRow key={debt.id} debt={debt} onSettle={onSettleDebt} />
              ))}
            </div>
          ) : (
            <EmptyDebts />
          )}
          <button className="debt-footer" onClick={() => onSelectPage("Utang pelanggan")}>
            Kelola catatan utang <b>→</b>
          </button>
        </section>
      </div>
      <div className="saved-note">
        <i>✓</i>
        <span><strong>Catatanmu tersimpan.</strong> Tersimpan di perangkat ini.</span>
        <small>Tersimpan otomatis</small>
      </div>
    </>
  );
}
