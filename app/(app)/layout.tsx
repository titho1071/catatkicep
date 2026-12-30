import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getShopLedgerData } from "../lib/ledger";
import CatatKicepDashboard from "../views/catat-kicep-dashboard";

async function AuthenticatedAppShell({ children }: { children: ReactNode }) {
  const initialData = await getShopLedgerData();
  if (!initialData) {
    redirect("/login");
  }
  return (
    <>
      <CatatKicepDashboard initialData={initialData} />
      {children}
    </>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="app-shell" />}>
      <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
    </Suspense>
  );
}
