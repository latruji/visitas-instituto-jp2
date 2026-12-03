"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Visita } from "@/lib/types";
import { armarLinkWhatsapp, mensajeSalida } from "@/lib/whatsapp";
import { formatearHora } from "@/lib/format";

export default function OpenVisitsList({
  userName,
  userEmail,
  refreshKey,
}: {
  userName: string;
  userEmail: string;
  refreshKey: number;
}) {
  const [visitas, setVisitas] = useState<Visita[]>([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState<string | null>(null);

  async function cargar() {
    setCargando(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("visitas")
      .select("*")
      .is("fecha_hora_salida", null)
      .order("fecha_hora_ingreso", { ascending: false });
    setVisitas((data as Visita[]) ?? []);
    setCargando(false);
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  async function registrarSalida(visita: Visita) {
    setProcesando(visita.id);
    const supabase = createClient();
    const { data } = await supabase
      .from("visitas")
      .update({
        fecha_hora_salida: new Date().toISOString(),
        salida_registrada_por: userName,
        salida_registrada_por_email: userEmail,
      })
      .eq("id", visita.id)
      .select()
      .single();
    setProcesando(null);

    if (data) {
      setVisitas((prev) => prev.filter((v) => v.id !== visita.id));
    }
  }

  if (cargando) {
    return (
      <div className="card text-center text-sm text-muted">Cargando…</div>
    );
  }

  if (visitas.length === 0) {
    return (
      <div className="card text-center">
        <p className="text-sm text-muted">
          No hay visitas dentro del establecimiento en este momento.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {visitas.map((v) => (
        <div key={v.id} className="card">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">
                {v.nombre_apellido}
              </p>
              <p className="text-sm text-muted">{v.dependencia_nombre}</p>
              <p className="mt-1 font-mono text-xs text-brand-500">
                {v.numero_registro} · ingresó {formatearHora(v.fecha_hora_ingreso)}
              </p>
              {v.observaciones && (
                <p className="mt-1.5 text-xs text-muted">{v.observaciones}</p>
              )}
            </div>
            <span className="shrink-0 rounded-full bg-accent-400/20 px-2.5 py-1 text-xs font-medium text-accent-600">
              En el establecimiento
            </span>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              onClick={() => registrarSalida(v)}
              disabled={procesando === v.id}
              className="btn-secondary flex-1"
            >
              {procesando === v.id ? "Registrando…" : "Registrar salida"}
            </button>
            <SalidaWhatsappButton visita={v} userName={userName} />
          </div>
        </div>
      ))}
    </div>
  );
}

function SalidaWhatsappButton({
  visita,
}: {
  visita: Visita;
  userName: string;
}) {
  const mensaje = mensajeSalida({
    numeroRegistro: visita.numero_registro,
    fechaHoraSalida: new Date().toLocaleString("es-AR"),
    nombre: visita.nombre_apellido,
    dependencia: visita.dependencia_nombre,
    registradoPor: visita.salida_registrada_por ?? "",
  });

  return (
    <a
      href={armarLinkWhatsapp("", mensaje)}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-secondary shrink-0 px-3"
      title="Avisar salida por WhatsApp"
      aria-label="Avisar salida por WhatsApp"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.22 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
        <path d="M12.02 2C6.5 2 2 6.48 2 11.98c0 1.86.5 3.6 1.4 5.1L2 22l5.06-1.33a10 10 0 0 0 4.96 1.31h.01c5.52 0 10-4.48 10-9.98C22.03 6.48 17.55 2 12.02 2Zm0 18.19h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3 .79.8-2.92-.2-.3a8.16 8.16 0 0 1-1.26-4.44c0-4.52 3.68-8.19 8.17-8.19 2.18 0 4.23.85 5.77 2.4a8.1 8.1 0 0 1 2.39 5.79c0 4.52-3.68 8.2-8.17 8.2Z" />
      </svg>
    </a>
  );
}