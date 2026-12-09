import type { Metadata } from "next";
import { AdminLovedOneProfileView } from "@/features/admin-dashboard/components/admin-loved-one-profile-view";

type PageProps = {
  params: Promise<{ id: string; lovedOneId: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lovedOneId } = await params;
  const label = lovedOneId
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return {
    title: `${label} · Loved one`,
  };
}

export default async function AdminLovedOneProfilePage({ params }: PageProps) {
  const { id, lovedOneId } = await params;
  return (
    <AdminLovedOneProfileView
      careseekerId={id}
      lovedOneId={lovedOneId}
    />
  );
}
