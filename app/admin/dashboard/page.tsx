import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Dashboard from "./Dashboard";

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session");
  if (!session || session.value !== "true") {
    redirect("/admin/login");
  }
  return <Dashboard />;
}
