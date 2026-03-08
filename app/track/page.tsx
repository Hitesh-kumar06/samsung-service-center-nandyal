"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

const STATUS_STEPS = [
  { key: "received", label: "Received" },
  { key: "diagnosing", label: "Diagnosing" },
  { key: "repairing", label: "Repairing" },
  { key: "ready_for_pickup", label: "Ready for Pickup" },
  { key: "delivered", label: "Delivered" },
] as const;

type RepairStatus = (typeof STATUS_STEPS)[number]["key"];

interface Repair {
  id: string;
  token_id: string;
  customer_phone: string;
  device_brand: string;
  device_model: string;
  issue_description: string;
  estimated_completion_date: string;
  technician_notes: string | null;
  status: RepairStatus;
}

export default function TrackPage() {
  const [searchValue, setSearchValue] = useState("");
  const [repair, setRepair] = useState<Repair | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async () => {
    const value = searchValue.trim();
    if (!value) return;

    setLoading(true);
    setError(null);
    setRepair(null);

    try {
      const { data, error: fetchError } = await supabase
        .from("repairs")
        .select("*")
        .or(`customer_phone.eq.${value},token_id.eq.${value}`)
        .maybeSingle();

      if (fetchError) throw fetchError;
      if (!data) {
        setError("No repair found. Please check your token or call us.");
      } else {
        setRepair(data as Repair);
      }
    } catch (err) {
      setError("No repair found. Please check your token or call us.");
    } finally {
      setLoading(false);
    }
  };

  const getCurrentStepIndex = () => {
    if (!repair) return -1;
    const idx = STATUS_STEPS.findIndex((s) => s.key === repair.status);
    return idx >= 0 ? idx : 0;
  };

  const currentStepIndex = getCurrentStepIndex();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-blue-100 bg-white shadow-sm">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <a
              href="/"
              className="text-lg font-bold text-blue-600 sm:text-xl"
            >
              Samsung & Realme Service Center
            </a>
            <a
              href="/"
              className="text-sm font-medium text-gray-600 hover:text-blue-600"
            >
              ← Home
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          Track Your Repair
        </h1>
        <p className="mb-6 text-gray-600">
          Enter your phone number or repair token (e.g. REP-2847)
        </p>

        {/* Search box */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleTrack()}
            placeholder="Phone number or REP-2847"
            className="flex-1 rounded-lg border border-blue-200 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            disabled={loading}
          />
          <button
            onClick={handleTrack}
            disabled={loading || !searchValue.trim()}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 disabled:hover:bg-blue-600"
          >
            {loading ? (
              <>
                <svg
                  className="h-5 w-5 animate-spin"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Searching...
              </>
            ) : (
              "Track"
            )}
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-8 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Repair details & timeline */}
        {repair && !loading && (
          <div className="space-y-8">
            {/* Status timeline */}
            <section className="rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
              <h2 className="mb-6 text-lg font-semibold text-gray-900">
                Repair Status
              </h2>
              <div className="space-y-0">
                {STATUS_STEPS.map((step, index) => {
                  const isCompleted = index < currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  const isFuture = index > currentStepIndex;
                  const isLast = index === STATUS_STEPS.length - 1;

                  return (
                    <div key={step.key} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                            isCompleted
                              ? "bg-blue-600 text-white"
                              : isCurrent
                                ? "border-2 border-blue-600 bg-white"
                                : "border-2 border-gray-300 bg-white text-gray-400"
                          }`}
                        >
                          {isCompleted ? (
                            <span aria-hidden>✓</span>
                          ) : isCurrent ? (
                            <span className="relative flex h-3 w-3">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-600 opacity-40" />
                              <span className="relative inline-flex h-3 w-3 rounded-full bg-blue-600" />
                            </span>
                          ) : (
                            <span aria-hidden>{index + 1}</span>
                          )}
                        </div>

                        {!isLast && (
                          <div
                            className={`w-0.5 ${
                              isCompleted ? "bg-blue-600" : "bg-gray-200"
                            }`}
                            style={{ height: 28 }}
                            aria-hidden
                          />
                        )}
                      </div>

                      <div className={`${!isLast ? "pb-7" : ""} pt-2`}>
                        <p
                          className={`font-medium ${
                            isCurrent
                              ? "text-blue-600"
                              : isFuture
                                ? "text-gray-400"
                                : "text-gray-900"
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Repair details */}
            <section className="rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Repair Details
              </h2>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Repair Token
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-900">
                    {repair.token_id}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Device Brand
                  </dt>
                  <dd className="mt-0.5 text-gray-900">{repair.device_brand}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Device Model
                  </dt>
                  <dd className="mt-0.5 text-gray-900">{repair.device_model}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Estimated Completion
                  </dt>
                  <dd className="mt-0.5 text-gray-900">
                    {repair.estimated_completion_date
                      ? new Date(
                          repair.estimated_completion_date
                        ).toLocaleDateString()
                      : "—"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-gray-500">
                    Issue Description
                  </dt>
                  <dd className="mt-0.5 text-gray-900">
                    {repair.issue_description || "—"}
                  </dd>
                </div>
                {repair.technician_notes && (
                  <div className="sm:col-span-2">
                    <dt className="text-sm font-medium text-gray-500">
                      Technician Notes
                    </dt>
                    <dd className="mt-0.5 text-gray-900">
                      {repair.technician_notes}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
