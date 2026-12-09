import type { Metadata } from "next";
import { AdminTransactionsView } from "@/features/admin-dashboard/components/admin-transactions-view";

export const metadata: Metadata = { title: "Transactions" };

export default function AdminTransactionsPage() {
  return <AdminTransactionsView />;
}
