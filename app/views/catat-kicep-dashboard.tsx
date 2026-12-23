"use client";

import { useCatatKicepController } from "../controllers/use-catat-kicep-controller";
import { pageSubtitles } from "../models/catat-kicep";
import { DebtsSection } from "./components/debts-section";
import { EntryModal } from "./components/entry-modal";
import { MobileNav } from "./components/mobile-nav";
import { OverviewSection } from "./components/overview-section";
import { ReportsSection } from "./components/reports-section";
import { Sidebar } from "./components/sidebar";
import { Topbar } from "./components/topbar";
import { TransactionsSection } from "./components/transactions-section";

export default function CatatKicepDashboard() {
  const {
    page,
    setPage,
    transactions,
    debts,
    entryKind,
    setEntryKind,
    title,
    setTitle,
    customer,
    setCustomer,
    amount,
    setAmount,
    query,
    setQuery,
    notice,
    totals,
    filteredTransactions,
    openEntry,
    saveEntry,
    settleDebt,
    showNotice,
  } = useCatatKicepController();

  return (
    <div className="app-shell">
      <Sidebar page={page} debtsCount={debts.length} onSelectPage={setPage} />

      <main className="main-area" id="home">
        <Topbar page={page} onSelectPage={setPage} onShowNotice={showNotice} />

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">RABU, 16 DESEMBER 2026 <i /></p>
              <h1>{page === "Ringkasan" ? "Pagi, Bu Rina!" : page}</h1>
              <p className="page-subtitle">{pageSubtitles[page]}</p>
            </div>
            <button className="primary-button" onClick={() => openEntry("income")}>
              <b>+</b> Catat transaksi
            </button>
          </section>

          {page === "Ringkasan" && (
            <OverviewSection
              totals={totals}
              transactions={transactions}
              debts={debts}
              onOpenEntry={openEntry}
              onSelectPage={setPage}
              onSettleDebt={settleDebt}
            />
          )}

          {page === "Transaksi" && (
            <TransactionsSection
              items={filteredTransactions}
              totals={totals}
              query={query}
              onQueryChange={setQuery}
            />
          )}

          {page === "Utang pelanggan" && (
            <DebtsSection
              debts={debts}
              outstanding={totals.outstanding}
              onOpenEntry={openEntry}
              onSettleDebt={settleDebt}
            />
          )}

          {page === "Laporan" && <ReportsSection totals={totals} />}
        </div>
      </main>

      <MobileNav page={page} onSelectPage={setPage} />

      <EntryModal
        entryKind={entryKind}
        customer={customer}
        title={title}
        amount={amount}
        onClose={() => setEntryKind(null)}
        onCustomerChange={setCustomer}
        onTitleChange={setTitle}
        onAmountChange={setAmount}
        onSubmit={saveEntry}
      />

      {notice && <div className="toast" role="status"><b>✓</b>{notice}</div>}
    </div>
  );
}
