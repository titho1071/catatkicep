import { formatRupiah } from "../../models/catat-kicep";

type ReportsSectionProps = {
  totals: {
    income: number;
    expense: number;
  };
};

const weeklyChartBars = [
  [28, 16],
  [44, 21],
  [35, 18],
  [63, 26],
  [49, 17],
  [77, 29],
  [58, 23],
];

const weekDays = ["Kam", "Jum", "Sab", "Min", "Sen", "Sel", "Rab"];

export function ReportsSection({ totals }: ReportsSectionProps) {
  return (
    <section className="report-layout">
      <article className="panel report-panel">
        <div className="panel-heading">
          <div><small>RINGKASAN HARIAN</small><h2>Uang tokomu bergerak</h2></div>
          <span className="report-date">Hari ini ⌄</span>
        </div>
        <div className="report-total">
          <strong>{formatRupiah(totals.income - totals.expense)}</strong>
          <span>Selisih uang masuk dan keluar</span>
        </div>
        <div className="chart-area">
          <div className="chart-y"><span>600 rb</span><span>400 rb</span><span>200 rb</span><span>0</span></div>
          <div className="chart-plot">
            <div className="chart-lines"><i /><i /><i /><i /></div>
            <div className="chart-days">
              {weeklyChartBars.map(([income, expense], index) => (
                <div className={index === 6 ? "today-column" : ""} key={weekDays[index]}>
                  <span className="bars">
                    <i style={{ height: `${income}%` }} />
                    <i style={{ height: `${expense}%` }} />
                  </span>
                  <small>{weekDays[index]}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="chart-legend">
          <span><i />Uang masuk</span><span><i />Uang keluar</span>
        </div>
      </article>
      <aside className="report-side">
        <article className="panel report-stat">
          <span>↓</span><small>Uang masuk</small><strong>{formatRupiah(totals.income)}</strong>
          <i>Dari penjualan hari ini</i>
        </article>
        <article className="panel report-stat coral-stat">
          <span>↑</span><small>Uang keluar</small><strong>{formatRupiah(totals.expense)}</strong>
          <i>Belanja & pengeluaran</i>
        </article>
        <div className="report-tip">
          <b>✳</b>
          <span>
            <strong>Langkah kecil, usaha makin jelas.</strong>
            <small>Catat transaksi setiap hari untuk melihat pola tokomu.</small>
          </span>
        </div>
      </aside>
    </section>
  );
}
