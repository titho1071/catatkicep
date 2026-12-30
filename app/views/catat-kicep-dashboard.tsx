"use client";

import { usePathname } from "next/navigation";
import type { LedgerPayload } from "../lib/ledger";
import { getPageFromPathname } from "../models/catat-kicep";
import { useCatatKicepController } from "../controllers/use-catat-kicep-controller";
import { pageSubtitles } from "../models/catat-kicep";
import { DebtsSection } from "./components/debts-section";
import { EntryModal } from "./components/entry-modal";
import { MobileNav } from "./components/mobile-nav";
import { OverviewSection } from "./components/overview-section";
import { ReportsSection } from "./components/reports-section";
import { ShopSettingsModal } from "./components/shop-settings-modal";
import { Sidebar } from "./components/sidebar";
import { Topbar } from "./components/topbar";
import { TransactionsSection } from "./components/transactions-section";

export default function CatatKicepDashboard({
  initialData,
}: {
  initialData?: LedgerPayload;
}) {
  const pathname = usePathname();
  const activePage = getPageFromPathname(pathname);
  const {
    page,
    setPage,
    session,
    baseBalance,
    shopSettingsOpen,
    setShopSettingsOpen,
    saveShopSettings,
    transactions,
    debts,
    settledDebts,
    entryKind,
    editingTransactionId,
    title,
    setTitle,
    customer,
    setCustomer,
    amount,
    setAmount,
    formError,
    query,
    setQuery,
    kindFilter,
    setKindFilter,
    dateFilter,
    setDateFilter,
    reportPeriod,
    setReportPeriod,
    reportSummary,
    notice,
    todayLabel,
    shortDateLabel,
    totals,
    filteredTransactions,
    filteredTotals,
    exportTransactionsCsv,
    openEntry,
    openEditTransaction,
    closeEntryModal,
    saveEntry,
    deleteTransaction,
    deleteDebt,
    settleDebt,
    showNotice,
    logout,
  } = useCatatKicepController(activePage, initialData);

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        debtsCount={debts.length}
        session={session}
        onOpenShopSettings={() => setShopSettingsOpen(true)}
        onLogout={logout}
      />

      <main className="main-area" id="home">
        <Topbar
          page={page}
          session={session}
          todayLabel={todayLabel}
          onShowNotice={showNotice}
          onOpenShopSettings={() => setShopSettingsOpen(true)}
          onLogout={logout}
        />

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">{todayLabel.toUpperCase()} <i /></p>
              <h1>{page === "Dashboard" ? `Pagi, ${session.ownerName}!` : page}</h1>
              <p className="page-subtitle">{pageSubtitles[page]}</p>
            </div>
            <button className="primary-button" onClick={() => openEntry("income")}>
              <b>+</b> Catat transaksi
            </button>
          </section>

          {page === "Dashboard" && (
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
              shortDateLabel={shortDateLabel}
              totals={filteredTotals}
              query={query}
              kindFilter={kindFilter}
              dateFilter={dateFilter}
              onQueryChange={setQuery}
              onKindFilterChange={setKindFilter}
              onDateFilterChange={setDateFilter}
              onExportCsv={exportTransactionsCsv}
              onEdit={openEditTransaction}
              onDelete={deleteTransaction}
            />
          )}

          {page === "Utang pelanggan" && (
            <DebtsSection
              debts={debts}
              settledDebts={settledDebts}
              outstanding={totals.outstanding}
              onOpenEntry={openEntry}
              onSettleDebt={settleDebt}
              onDeleteDebt={deleteDebt}
            />
          )}

          {page === "Laporan" && (
            <ReportsSection
              period={reportPeriod}
              onPeriodChange={setReportPeriod}
              summary={reportSummary}
            />
          )}
        </div>
      </main>

      <MobileNav page={page} />

      <EntryModal
        entryKind={entryKind}
        isEditing={editingTransactionId !== null}
        customer={customer}
        title={title}
        amount={amount}
        formError={formError}
        onClose={closeEntryModal}
        onCustomerChange={setCustomer}
        onTitleChange={setTitle}
        onAmountChange={setAmount}
        onSubmit={saveEntry}
      />

      <ShopSettingsModal
        open={shopSettingsOpen}
        session={session}
        openingBalance={baseBalance}
        onClose={() => setShopSettingsOpen(false)}
        onSave={saveShopSettings}
      />

      {notice && <div className="toast" role="status"><b>✓</b>{notice}</div>}
    </div>
  );
}
