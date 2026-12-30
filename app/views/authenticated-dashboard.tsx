import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUserId } from "../lib/auth";
import type { PageName } from "../models/catat-kicep";
import CatatKicepDashboard from "./catat-kicep-dashboard";

async function GuardedDashboard({ page }: { page: PageName }) {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login");
  }
  return <CatatKicepDashboard activePage={page} />;
}

export function AuthenticatedDashboard({ page }: { page: PageName }) {
  return (
    <Suspense fallback={<div className="app-shell" />}>
      <GuardedDashboard page={page} />
    </Suspense>
  );
}
