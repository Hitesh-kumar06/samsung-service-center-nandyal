"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const STATUS_OPTIONS = [
  { value: "received", label: "Received" },
  { value: "diagnosing", label: "Diagnosing" },
  { value: "repairing", label: "Repairing" },
  { value: "ready_for_pickup", label: "Ready" },
  { value: "delivered", label: "Delivered" },
] as const;

type RepairStatus = (typeof STATUS_OPTIONS)[number]["value"];

interface Repair {
  id: string;
  token_id: string;
  customer_name: string | null;
  customer_phone: string;
  device_brand: string;
  device_model: string;
  issue_description: string;
  estimated_date?: string | null;
  status: RepairStatus;
  created_at: string;
}

async function sendWhatsAppNotification(
  phone: string,
  token_id: string,
  device_model: string,
  customer_name?: string | null
) {
  await fetch("/api/notify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, token_id, device_model, customer_name }),
  });
}

function formatDateDDMMYYYY(dateStr?: string | null) {
  if (!dateStr) return "—";
  const raw = dateStr.slice(0, 10);
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    const [yyyy, mm, dd] = raw.split("-");
    if (yyyy && mm && dd) return `${dd.padStart(2, "0")}/${mm.padStart(2, "0")}/${yyyy}`;
    return raw;
  }
  const dd = String(parsed.getDate()).padStart(2, "0");
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const yyyy = String(parsed.getFullYear());
  return `${dd}/${mm}/${yyyy}`;
}

function toDateInputValue(dateStr?: string | null) {
  if (!dateStr) return "";
  return dateStr.slice(0, 10);
}

export default function Dashboard() {
  const router = useRouter();
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [filteredRepairs, setFilteredRepairs] = useState<Repair[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [newRepair, setNewRepair] = useState({
    token_id: "",
    customer_name: "",
    customer_phone: "",
    device_brand: "",
    device_model: "",
    issue_description: "",
  });

  const fetchRepairs = async () => {
    const { data, error } = await supabase
      .from("repairs")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) setRepairs((data as Repair[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchRepairs();
  }, []);

  useEffect(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      setFilteredRepairs(repairs);
    } else {
      setFilteredRepairs(
        repairs.filter(
          (r) =>
            (r.customer_name?.toLowerCase().includes(q) ?? false) ||
            r.customer_phone.replace(/\D/g, "").includes(q.replace(/\D/g, ""))
        )
      );
    }
  }, [searchQuery, repairs]);

  const updateRepair = async (
    repair: Repair,
    patch: { status?: RepairStatus; estimated_date?: string | null }
  ) => {
    setUpdatingId(repair.id);
    try {
      const { error } = await supabase
        .from("repairs")
        .update(patch)
        .eq("id", repair.id);

      if (error) throw error;

      setRepairs((prev) =>
        prev.map((r) => (r.id === repair.id ? { ...r, ...patch } : r))
      );

      if (
        patch.status === "ready_for_pickup" &&
        repair.status !== "ready_for_pickup"
      ) {
        await sendWhatsAppNotification(
          repair.customer_phone,
          repair.token_id,
          repair.device_model,
          repair.customer_name
        );
      }
    } catch {
      // handle error silently or toast
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAddRepair = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from("repairs").insert({
        token_id: newRepair.token_id,
        customer_name: newRepair.customer_name || null,
        customer_phone: newRepair.customer_phone,
        device_brand: newRepair.device_brand,
        device_model: newRepair.device_model,
        issue_description: newRepair.issue_description,
        status: "received",
      });
      if (error) throw error;
      setModalOpen(false);
      setNewRepair({
        token_id: "",
        customer_name: "",
        customer_phone: "",
        device_brand: "",
        device_model: "",
        issue_description: "",
      });
      fetchRepairs();
    } catch {
      // handle error
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-gray-900">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-gray-700 bg-gray-800">
        <div className="flex h-full flex-col p-4">
          <h1 className="mb-8 px-4 py-2 text-lg font-bold text-white">
            Admin
          </h1>
          <nav className="flex-1">
            <a
              href="/admin/dashboard"
              className="mb-2 flex items-center gap-2 rounded-lg bg-gray-700 px-4 py-2 text-white"
            >
              Dashboard
            </a>
          </nav>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-gray-300 transition hover:bg-gray-700 hover:text-white"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-6 lg:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-bold text-white">Repairs</h2>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <input
              type="text"
              placeholder="Search by name or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-lg border border-gray-600 bg-gray-800 px-4 py-2 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:w-64"
            />
            <button
              onClick={() => setModalOpen(true)}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
            >
              New Repair
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-700 bg-gray-800">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            </div>
          ) : (
            <table className="w-full min-w-[980px]">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
                    Token ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
                    Customer Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
                    Device
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
                    Issue
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
                    Estimated Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-400">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRepairs.map((repair) => (
                  <tr
                    key={repair.id}
                    className="border-b border-gray-700/50 transition hover:bg-gray-700/30"
                  >
                    <td className="px-4 py-3 font-mono text-sm text-white">
                      {repair.token_id}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-200">
                      {repair.customer_name || "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-200">
                      {repair.customer_phone}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-200">
                      {repair.device_brand} {repair.device_model}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-sm text-gray-200">
                      {repair.issue_description || "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-200">
                      {formatDateDDMMYYYY(repair.estimated_date)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex min-w-[220px] flex-col gap-2">
                        <select
                          value={repair.status}
                          onChange={(e) =>
                            updateRepair(repair, {
                              status: e.target.value as RepairStatus,
                            })
                          }
                          disabled={updatingId === repair.id}
                          className="rounded border border-gray-600 bg-gray-700 px-2 py-1.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-60"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="date"
                          value={toDateInputValue(repair.estimated_date)}
                          onChange={(e) =>
                            updateRepair(repair, {
                              estimated_date: e.target.value || null,
                            })
                          }
                          disabled={updatingId === repair.id}
                          className="rounded border border-gray-600 bg-gray-700 px-2 py-1.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-60"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-400">
                      {new Date(repair.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && filteredRepairs.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              {repairs.length === 0
                ? "No repairs yet"
                : "No repairs match your search"}
            </div>
          )}
        </div>
      </main>

      {/* New Repair Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-gray-700 bg-gray-800 p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-white">
              New Repair
            </h3>
            <form onSubmit={handleAddRepair} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-gray-300">
                  Token ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="REP-2847"
                  value={newRepair.token_id}
                  onChange={(e) =>
                    setNewRepair((p) => ({ ...p, token_id: e.target.value }))
                  }
                  className="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white placeholder-gray-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-gray-300">
                  Customer Name
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={newRepair.customer_name}
                  onChange={(e) =>
                    setNewRepair((p) => ({ ...p, customer_name: e.target.value }))
                  }
                  className="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white placeholder-gray-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-gray-300">
                  Phone
                </label>
                <input
                  type="tel"
                  required
                  placeholder="9876543210"
                  value={newRepair.customer_phone}
                  onChange={(e) =>
                    setNewRepair((p) => ({
                      ...p,
                      customer_phone: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white placeholder-gray-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-gray-300">
                  Device Brand
                </label>
                <input
                  type="text"
                  required
                  placeholder="Samsung"
                  value={newRepair.device_brand}
                  onChange={(e) =>
                    setNewRepair((p) => ({
                      ...p,
                      device_brand: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white placeholder-gray-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-gray-300">
                  Device Model
                </label>
                <input
                  type="text"
                  required
                  placeholder="Galaxy S24"
                  value={newRepair.device_model}
                  onChange={(e) =>
                    setNewRepair((p) => ({
                      ...p,
                      device_model: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white placeholder-gray-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-gray-300">
                  Issue Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Screen crack, battery drain..."
                  value={newRepair.issue_description}
                  onChange={(e) =>
                    setNewRepair((p) => ({
                      ...p,
                      issue_description: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-gray-600 bg-gray-700 px-3 py-2 text-white placeholder-gray-400"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700"
                >
                  Add Repair
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-gray-600 px-4 py-2 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
