"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Dependencia, Visita } from "@/lib/types";
import { armarLinkWhatsapp, mensajeIngreso } from "@/lib/whatsapp";
import { formatearFechaHora } from "@/lib/format";

export default function RegistrationForm({
  dependencias,
  userName,
  userEmail,
  onRegistrada,
}: {
  dependencias: Dependencia[];
  userName: string;
  userEmail: string;
  onRegistrada?: () => void;
}) {
  const [nombre, setNombre] = useState("");
  const [dependenciaId, setDependenciaId] = useState(
    dependencias[0]?.id ?? ""
  );
  const [observaciones, setObservaciones] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ultimaVisita, setUltimaVisita] = useState<Visita | null>(null);
  const [numeroWhatsapp, setNumeroWhatsapp] = useState("");

  const dependenciaSeleccionada = dependencias.find(
    (d) => d.id === dependenciaId
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!nombre.trim()) {
      setError("Ingresá el nombre y apellido de la persona.");
      return;
    }
    if (!dependenciaId) {
      setError("Seleccioná la dependencia visitada.");
      return;
    }

    setEnviando(true);
    const supabase = createClient();
    const dep = dependencias.find((d) => d.id === dependenciaId)!;

    const { data, error: dbError } = await supabase
      .from("visitas")
      .insert({
        nombre_apellido: nombre.trim(),
        dependencia_id: dep.id,
        dependencia_nombre: dep.nombre,
        observaciones: observaciones.trim(),
        registrado_por_nombre: userName,
        registrado_por_email: userEmail,
      })
      .select()
      .single();

    setEnviando(false);

    if (dbError || !data) {
      setError("No se pudo guardar el registro. Probá de nuevo.");
      return;
    }

    setUltimaVisita(data as Visita);
    setNumeroWhatsapp(dep.whatsapp_numero || "");
    setNombre("");
    setObservaciones("");
    onRegistrada?.();
  }

  function nuevoRegistro() {
    setUltimaVisita(null);
  }

  if (ultimaVisita) {
    const mensaje = mensajeIngreso({
      numeroRegistro: ultimaVisita.numero_registro,
      fechaHora: formatearFechaHora(ultimaVisita.fecha_hora_ingreso),
      nombre: ultimaVisita.nombre_apellido,
      dependencia: ultimaVisita.dependencia_nombre,
      observaciones: ultimaVisita.observaciones,
      registradoPor: ultimaVisita.registrado_por_nombre,
    });

    return (
      <div className="card space-y-5">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Registro guardado
          </p>
          <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-brand-800">
            {ultimaVisita.numero_registro}
          </p>
          <p className="mt-1 text-sm text-muted">
            {formatearFechaHora(ultimaVisita.fecha_hora_ingreso)}
          </p>
        </div>

        <dl className="space-y-2 rounded-xl bg-brand-50/60 p-4 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Visitante</dt>
            <dd className="text-right font-medium text-ink">
              {ultimaVisita.nombre_apellido}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Dependencia</dt>
            <dd className="text-right font-medium text-ink">
              {ultimaVisita.dependencia_nombre}
            </dd>
          </div>
        </dl>

        <div>
          <label className="field-label">
            Número de WhatsApp de destino
          </label>
          <input
            type="tel"
            inputMode="numeric"
            className="field-input"
            placeholder="Ej: 5493410000000"
            value={numeroWhatsapp}
            onChange={(e) => setNumeroWhatsapp(e.target.value)}
          />
          <p className="mt-1 text-xs text-muted">
            Código de país + área + número, sin espacios ni signo +.
          </p>
        </div>

        <a
          href={armarLinkWhatsapp(numeroWhatsapp, mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-whatsapp w-full"
        >
          <WhatsappIcon />
          Enviar por WhatsApp
        </a>

        <button onClick={nuevoRegistro} className="btn-secondary w-full">
          Registrar otra visita
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <div>
        <label className="field-label">Nombre y apellido</label>
        <input
          className="field-input"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej: María Gómez"
          autoComplete="off"
        />
      </div>

      <div>
        <label className="field-label">Dependencia visitada</label>
        <select
          className="field-input"
          value={dependenciaId}
          onChange={(e) => setDependenciaId(e.target.value)}
        >
          {dependencias.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nombre}
            </option>
          ))}
        </select>
        {!dependenciaSeleccionada?.whatsapp_numero && (
          <p className="mt-1 text-xs text-accent-600">
            Esta dependencia todavía no tiene un WhatsApp configurado; lo
            podrás escribir a mano al enviar.
          </p>
        )}
      </div>

      <div>
        <label className="field-label">Observaciones</label>
        <textarea
          className="field-input min-h-[88px] resize-none"
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          placeholder="Opcional"
        />
      </div>

      <div className="rounded-xl bg-brand-50/60 px-4 py-3 text-sm text-brand-800">
        Registrás como <span className="font-semibold">{userName}</span>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button type="submit" disabled={enviando} className="btn-primary w-full">
        {enviando ? "Guardando…" : "Registrar ingreso"}
      </button>
    </form>
  );
}

function WhatsappIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.22 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
      <path d="M12.02 2C6.5 2 2 6.48 2 11.98c0 1.86.5 3.6 1.4 5.1L2 22l5.06-1.33a10 10 0 0 0 4.96 1.31h.01c5.52 0 10-4.48 10-9.98C22.03 6.48 17.55 2 12.02 2Zm0 18.19h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3 .79.8-2.92-.2-.3a8.16 8.16 0 0 1-1.26-4.44c0-4.52 3.68-8.19 8.17-8.19 2.18 0 4.23.85 5.77 2.4a8.1 8.1 0 0 1 2.39 5.79c0 4.52-3.68 8.2-8.17 8.2Z" />
    </svg>
  );
}