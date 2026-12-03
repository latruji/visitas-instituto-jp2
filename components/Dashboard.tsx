"use client";

import { useState } from "react";
import RegistrationForm from "./RegistrationForm";
import OpenVisitsList from "./OpenVisitsList";
import { Dependencia } from "@/lib/types";

export default function Dashboard({
  dependencias,
  userName,
  userEmail,
}: {
  dependencias: Dependencia[];
  userName: string;
  userEmail: string;
}) {
  const [tab, setTab] = useState<"nueva" | "abiertas">("nueva");
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-5">
      <div className="mb-4 flex gap-2 rounded-xl bg-brand-100/70 p-1">
        <button
          onClick={() => setTab("nueva")}
          className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
            tab === "nueva"
              ? "bg-white text-brand-800 shadow-sm"
              : "text-brand-600"
          }`}
        >
          Nueva visita
        </button>
        <button
          onClick={() => setTab("abiertas")}
          className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
            tab === "abiertas"
              ? "bg-white text-brand-800 shadow-sm"
              : "text-brand-600"
          }`}
        >
          En el establecimiento
        </button>
      </div>

      {tab === "nueva" ? (
        <RegistrationForm
          dependencias={dependencias}
          userName={userName}
          userEmail={userEmail}
          onRegistrada={() => setRefreshKey((k) => k + 1)}
        />
      ) : (
        <OpenVisitsList
          userName={userName}
          userEmail={userEmail}
          refreshKey={refreshKey}
        />
      )}
    </div>
  );
}