import type { Metadata } from "next";
import { AdminSupportConversationView } from "@/features/admin-dashboard/components/admin-support-conversation-view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const title = id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return {
    title: `Support · ${title}`,
  };
}

export default async function AdminSupportConversationPage({
  params,
}: PageProps) {
  const { id } = await params;
  return <AdminSupportConversationView id={id} />;
}
