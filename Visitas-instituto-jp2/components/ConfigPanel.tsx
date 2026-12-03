"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { AppConfig, Dependencia } from "@/lib/types";

type EmailRow = { email: string; nombre: string | null };

export default function ConfigPanel({
  dependenciasIniciales,
  configInicial,
  emailsIniciales,
}: {
  dependenciasIniciales: Dependencia[];
  configInicial: AppConfig;
  emailsIniciales: EmailRow[];
}) {
  return (
    <main className="min-h-dvh pb-16">
      <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <Link
            href="/"
            className="rounded-lg p-2 text-brand-600 hover:bg-brand-50"
            aria-label="Volver"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M15 18l-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <h1 className="text-base font-semibold text-brand-900">
            Configuración
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-lg space-y-5 px-4 py-5">
        <BrandingSection configInicial={configInicial} />
        <DependenciasSection dependenciasIniciales={dependenciasIniciales} />
        <AccesoSection emailsIniciales={emailsIniciales} />
      </div>
    </main>
  );
}

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-700">
        {title}
      </h2>
      {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
    </div>
  );
}

function BrandingSection({ configInicial }: { configInicial: AppConfig }) {
  const [nombre, setNombre] = useState(configInicial.nombre_establecimiento);
  const [logoUrl, setLogoUrl] = useState(configInicial.logo_url);
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [errorLogo, setErrorLogo] = useState<string | null>(null);

  async function guardar(urlAGuardar: string = logoUrl) {
    setGuardando(true);
    setGuardado(false);
    const supabase = createClient();
    await supabase.from("app_config").upsert([
      { clave: "nombre_establecimiento", valor: nombre.trim() },
      { clave: "logo_url", valor: urlAGuardar.trim() },
    ]);
    setGuardando(false);
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2000);
  }

  async function handleSubirLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setErrorLogo(null);

    if (!archivo.type.startsWith("image/")) {
      setErrorLogo("Elegí un archivo de imagen (JPG, PNG, etc.).");
      return;
    }
    if (archivo.size > 3 * 1024 * 1024) {
      setErrorLogo("La imagen pesa mucho, probá con una de menos de 3 MB.");
      return;
    }

    setSubiendo(true);
    const supabase = createClient();
    const extension = archivo.name.split(".").pop() || "png";
    const ruta = `logo-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("logos")
      .upload(ruta, archivo, { upsert: true });

    if (uploadError) {
      setSubiendo(false);
      setErrorLogo("No se pudo subir la imagen. Probá de nuevo.");
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from("logos")
      .getPublicUrl(ruta);

    setLogoUrl(publicUrlData.publicUrl);
    setSubiendo(false);
    await guardar(publicUrlData.publicUrl);
  }

  return (
    <section className="card">
      <SectionTitle
        title="Establecimiento"
        subtitle="Placeholder: completalo cuando tengas el nombre y el logo definitivos."
      />
      <div className="space-y-3">
        <div>
          <label className="field-label">Nombre del establecimiento</label>
          <input
            className="field-input"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Instituto Juan Pablo II"
          />
        </div>

        <div>
          <label className="field-label">Logo</label>
          <div className="flex items-center gap-3">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt="Logo actual"
                className="h-14 w-14 shrink-0 rounded-lg border border-brand-100 object-contain"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs text-muted">
                Sin logo
              </div>
            )}
            <label className="btn-secondary flex-1 cursor-pointer text-center">
              {subiendo ? "Subiendo…" : "Subir imagen desde el celular"}
              <input
                type="file"
                accept="image/*"
                onChange={handleSubirLogo}
                disabled={subiendo}
                className="hidden"
              />
            </label>
          </div>
          {errorLogo && (
            <p className="mt-1.5 text-sm text-red-600">{errorLogo}</p>
          )}
          <p className="mt-1.5 text-xs text-muted">
            Se guarda automáticamente al subir la imagen. También podés pegar
            una URL directa a una imagen (que termine en .png o .jpg) si
            preferís.
          </p>
          <input
            className="field-input mt-2"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://…/logo.png"
          />
        </div>

        <button
          onClick={() => guardar()}
          disabled={guardando}
          className="btn-primary w-full"
        >
          {guardando ? "Guardando…" : guardado ? "Guardado ✓" : "Guardar"}
        </button>
      </div>
    </section>
  );
}

function DependenciasSection({
  dependenciasIniciales,
}: {
  dependenciasIniciales: Dependencia[];
}) {
  const [dependencias, setDependencias] = useState(dependenciasIniciales);
  const [guardandoId, setGuardandoId] = useState<string | null>(null);
  const [guardadoId, setGuardadoId] = useState<string | null>(null);

  function actualizarNumero(id: string, valor: string) {
    setDependencias((prev) =>
      prev.map((d) => (d.id === id ? { ...d, whatsapp_numero: valor } : d))
    );
  }

  async function guardar(dep: Dependencia) {
    setGuardandoId(dep.id);
    const supabase = createClient();
    await supabase
      .from("dependencias")
      .update({ whatsapp_numero: dep.whatsapp_numero.trim() })
      .eq("id", dep.id);
    setGuardandoId(null);
    setGuardadoId(dep.id);
    setTimeout(() => setGuardadoId(null), 1500);
  }

  return (
    <section className="card">
      <SectionTitle
        title="Dependencias y WhatsApp"
        subtitle="Número sugerido al registrar una visita en cada dependencia (se puede editar igual al momento de enviar)."
      />
      <div className="space-y-3">
        {dependencias.map((dep) => (
          <div key={dep.id} className="flex items-end gap-2">
            <div className="flex-1">
              <label className="field-label">{dep.nombre}</label>
              <input
                className="field-input"
                inputMode="numeric"
                placeholder="Ej: 5493410000000"
                value={dep.whatsapp_numero}
                onChange={(e) => actualizarNumero(dep.id, e.target.value)}
              />
            </div>
            <button
              onClick={() => guardar(dep)}
              disabled={guardandoId === dep.id}
              className="btn-secondary shrink-0"
            >
              {guardandoId === dep.id
                ? "…"
                : guardadoId === dep.id
                ? "✓"
                : "Guardar"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function AccesoSection({
  emailsIniciales,
}: {
  emailsIniciales: EmailRow[];
}) {
  const [emails, setEmails] = useState(emailsIniciales);
  const [nuevoEmail, setNuevoEmail] = useState("");
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [agregando, setAgregando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function agregar() {
    setError(null);
    const email = nuevoEmail.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      setError("Ingresá una dirección de Gmail válida.");
      return;
    }
    setAgregando(true);
    const supabase = createClient();
    const { error: dbError } = await supabase
      .from("allowed_emails")
      .insert({ email, nombre: nuevoNombre.trim() || null });
    setAgregando(false);

    if (dbError) {
      setError("No se pudo agregar (¿ya está cargada?).");
      return;
    }
    setEmails((prev) => [...prev, { email, nombre: nuevoNombre.trim() || null }]);
    setNuevoEmail("");
    setNuevoNombre("");
  }

  async function quitar(email: string) {
    const supabase = createClient();
    await supabase.from("allowed_emails").delete().eq("email", email);
    setEmails((prev) => prev.filter((e) => e.email !== email));
  }

  return (
    <section className="card">
      <SectionTitle
        title="Cuentas de Google autorizadas"
        subtitle={
          emails.length === 0
            ? "Todavía no cargaste ninguna: por ahora cualquier cuenta de Google puede ingresar a la app."
            : "Solo estas cuentas pueden ingresar a la app."
        }
      />

      <div className="space-y-2">
        {emails.map((e) => (
          <div
            key={e.email}
            className="flex items-center justify-between gap-3 rounded-lg bg-brand-50/60 px-3 py-2"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">
                {e.nombre || e.email}
              </p>
              {e.nombre && (
                <p className="truncate text-xs text-muted">{e.email}</p>
              )}
            </div>
            <button
              onClick={() => quitar(e.email)}
              className="shrink-0 text-xs font-medium text-red-600 hover:underline"
            >
              Quitar
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2 border-t border-brand-100 pt-4">
        <input
          className="field-input"
          type="email"
          placeholder="portero@gmail.com"
          value={nuevoEmail}
          onChange={(e) => setNuevoEmail(e.target.value)}
        />
        <input
          className="field-input"
          placeholder="Nombre (opcional)"
          value={nuevoNombre}
          onChange={(e) => setNuevoNombre(e.target.value)}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          onClick={agregar}
          disabled={agregando}
          className="btn-primary w-full"
        >
          {agregando ? "Agregando…" : "Agregar cuenta"}
        </button>
      </div>
    </section>
  );
}