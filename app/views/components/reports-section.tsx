import { formatRupiah, type ReportBucket, type ReportPeriod } from "../../models/catat-kicep";

type ReportsSectionProps = {
  period: ReportPeriod;
  onPeriodChange: (period: ReportPeriod) => void;
  summary: {
    income: number;
    expense: number;
    net: number;
    buckets: ReportBucket[];
    yLabels: string[];
  };
};

const periodDescriptions: Record<ReportPeriod, { heading: string; label: string }> = {
  today: { heading: "RINGKASAN HARIAN", label: "Hari ini" },
  "7d": { heading: "RINGKASAN 7 HARI", label: "7 hari terakhir" },
  "30d": { heading: "RINGKASAN 30 HARI", label: "30 hari terakhir" },
};

export function ReportsSection({ period, onPeriodChange, summary }: ReportsSectionProps) {
  const meta = periodDescriptions[period];

  return (
    <section className="report-layout">
      <article className="panel report-panel">
        <div className="panel-heading">
          <div>
            <small>{meta.heading}</small>
            <h2>Uang tokomu bergerak</h2>
          </div>
          <select
            aria-label="Pilih periode laporan"
            className="report-select"
            value={period}
            onChange={(event) => onPeriodChange(event.target.value as ReportPeriod)}
          >
            <option value="today">Hari ini</option>
            <option value="7d">7 hari terakhir</option>
            <option value="30d">30 hari terakhir</option>
          </select>
        </div>
        <div className="report-total">
          <strong>{formatRupiah(summary.net)}</strong>
          <span>Selisih uang masuk dan keluar ({meta.label.toLowerCase()})</span>
        </div>
        <div className="chart-area">
          <div className="chart-y">
            {summary.yLabels.map((label, index) => (
              <span key={`${label}-${index}`}>{label}</span>
            ))}
          </div>
          <div className="chart-plot">
            <div className="chart-lines"><i /><i /><i /><i /></div>
            <div className={`chart-days ${summary.buckets.length === 4 ? "four-cols" : ""}`}>
              {summary.buckets.map((bucket, index) => (
                <div className={bucket.isCurrent ? "today-column" : ""} key={`${bucket.label}-${index}`}>
                  <span
                    className="bars"
                    title={`${bucket.label}: Masuk ${formatRupiah(bucket.income)} · Keluar ${formatRupiah(bucket.expense)}`}
                  >
                    <i style={{ height: `${bucket.incomePct}%` }} />
                    <i style={{ height: `${bucket.expensePct}%` }} />
                  </span>
                  <small>{bucket.label}</small>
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
          <span>↓</span><small>Uang masuk</small><strong>{formatRupiah(summary.income)}</strong>
          <i>{meta.label}</i>
        </article>
        <article className="panel report-stat coral-stat">
          <span>↑</span><small>Uang keluar</small><strong>{formatRupiah(summary.expense)}</strong>
          <i>{meta.label}</i>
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
