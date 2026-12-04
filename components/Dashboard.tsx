"use client";

import { useState } from "react";
import RegistrationForm from "./RegistrationForm";
import OpenVisitsList from "./OpenVisitsList";
import MonthlyHistory from "./MonthlyHistory";
import { Dependencia } from "@/lib/types";

export default function Dashboard({
  dependencias,
  userName,
  userEmail,
  nombreEstablecimiento = "",
}: {
  dependencias: Dependencia[];
  userName: string;
  userEmail: string;
  nombreEstablecimiento?: string;
}) {
  const [tab, setTab] = useState<"nueva" | "abiertas" | "historial">("nueva");
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-5">
      <div className="mb-4 flex gap-1.5 rounded-xl bg-brand-100/70 p-1">
        <button
          onClick={() => setTab("nueva")}
          className={`flex-1 rounded-lg px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
            tab === "nueva"
              ? "bg-white text-brand-800 shadow-sm"
              : "text-brand-600"
          }`}
        >
          Nueva visita
        </button>
        <button
          onClick={() => setTab("abiertas")}
          className={`flex-1 rounded-lg px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
            tab === "abiertas"
              ? "bg-white text-brand-800 shadow-sm"
              : "text-brand-600"
          }`}
        >
          Presentes
        </button>
        <button
          onClick={() => setTab("historial")}
          className={`flex-1 rounded-lg px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
            tab === "historial"
              ? "bg-white text-brand-800 shadow-sm"
              : "text-brand-600"
          }`}
        >
          Historial
        </button>
      </div>

      {tab === "nueva" && (
        <RegistrationForm
          dependencias={dependencias}
          userName={userName}
          userEmail={userEmail}
          onRegistrada={() => setRefreshKey((k) => k + 1)}
        />
      )}

      {tab === "abiertas" && (
        <OpenVisitsList
          userName={userName}
          userEmail={userEmail}
          refreshKey={refreshKey}
        />
      )}

      {tab === "historial" && (
        <MonthlyHistory
          dependencias={dependencias}
          nombreEstablecimiento={nombreEstablecimiento}
          refreshKey={refreshKey}
        />
      )}
    </div>
  );
}
