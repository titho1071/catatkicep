import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUserId } from "./lib/auth";

async function RootRedirect() {
  const userId = await getSessionUserId();
  redirect(userId ? "/dashboard" : "/login");
  return null;
}

export default function Home() {
  return (
    <Suspense fallback={<div className="app-shell" />}>
      <RootRedirect />
    </Suspense>
  );
}
