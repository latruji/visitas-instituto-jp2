"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Header({
  nombreEstablecimiento,
  logoUrl,
  userName,
  userEmail,
}: {
  nombreEstablecimiento: string;
  logoUrl: string;
  userName: string;
  userEmail: string;
}) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={nombreEstablecimiento || "Logo del establecimiento"}
              className="h-9 w-9 shrink-0 rounded-lg object-contain"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-white">
              IJ
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-brand-900">
              {nombreEstablecimiento || "Nombre del establecimiento"}
            </p>
            <p className="truncate text-xs text-muted">Registro de visitas</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <a
            href="/config"
            className="rounded-lg p-2 text-brand-600 hover:bg-brand-50"
            aria-label="Configuración"
            title="Configuración"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M19.4 13a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V19a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H4a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H10a1.65 1.65 0 0 0 1-1.51V4a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V10c.4.24.86.4 1.51.4H21a2 2 0 1 1 0 4h-.09c-.65 0-1.11.16-1.51.6Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </a>
          <button
            onClick={handleSignOut}
            className="rounded-lg px-2.5 py-2 text-xs font-medium text-brand-600 hover:bg-brand-50"
            title={userEmail}
          >
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}