import CreateAdminForm from "@/components/admin-invites/CreateAdminForm";

export const metadata = {
  title: "Create admin account | Fruit-Pack",
  robots: { index: false, follow: false },
};

export default async function CreateAdminPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <CreateAdminForm token={token} />;
}
