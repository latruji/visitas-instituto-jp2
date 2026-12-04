"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Dependencia, Visita } from "@/lib/types";
import { formatearFechaHora } from "@/lib/format";
import { descargarReporteMensualPDF } from "@/lib/pdf";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export default function MonthlyHistory({
  dependencias,
  nombreEstablecimiento,
  refreshKey,
}: {
  dependencias: Dependencia[];
  nombreEstablecimiento: string;
  refreshKey: number;
}) {
  const hoy = new Date();
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [dependenciaFiltro, setDependenciaFiltro] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [visitas, setVisitas] = useState<Visita[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const aniosDisponibles = useMemo(() => {
    const actual = new Date().getFullYear();
    const lista: number[] = [];
    for (let a = actual; a >= 2024; a--) {
      lista.push(a);
    }
    return lista;
  }, []);

  useEffect(() => {
    let cancelado = false;

    async function cargarMes() {
      setCargando(true);
      setError(null);

      const mesStr = String(mes).padStart(2, "0");
      const inicio = `${anio}-${mesStr}-01T00:00:00-03:00`;
      const sigAnio = mes === 12 ? anio + 1 : anio;
      const sigMes = mes === 12 ? 1 : mes + 1;
      const fin = `${sigAnio}-${String(sigMes).padStart(2, "0")}-01T00:00:00-03:00`;

      const supabase = createClient();
      const { data, error: dbError } = await supabase
        .from("visitas")
        .select("*")
        .gte("fecha_hora_ingreso", inicio)
        .lt("fecha_hora_ingreso", fin)
        .order("fecha_hora_ingreso", { ascending: false });

      if (cancelado) return;

      if (dbError) {
        setError("No se pudo cargar el historial del mes.");
        setVisitas([]);
      } else {
        setVisitas((data as Visita[]) ?? []);
      }
      setCargando(false);
    }

    cargarMes();
    return () => {
      cancelado = true;
    };
  }, [mes, anio, refreshKey]);

  const visitasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return visitas.filter((v) => {
      if (dependenciaFiltro && v.dependencia_id !== dependenciaFiltro) {
        return false;
      }
      if (texto) {
        const coincideNombre = v.nombre_apellido.toLowerCase().includes(texto);
        const coincideNumero = v.numero_registro.toLowerCase().includes(texto);
        if (!coincideNombre && !coincideNumero) return false;
      }
      return true;
    });
  }, [visitas, dependenciaFiltro, busqueda]);

  const totalConSalida = visitasFiltradas.filter(
    (v) => v.fecha_hora_salida
  ).length;

  function handleDescargarPDF() {
    descargarReporteMensualPDF({
      visitas: visitasFiltradas,
      mes,
      anio,
      nombreEstablecimiento,
    });
  }

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="field-label">Mes</label>
            <select
              className="field-input"
              value={mes}
              onChange={(e) => setMes(Number(e.target.value))}
            >
              {MESES.map((nombre, idx) => (
                <option key={nombre} value={idx + 1}>
                  {nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">Año</label>
            <select
              className="field-input"
              value={anio}
              onChange={(e) => setAnio(Number(e.target.value))}
            >
              {aniosDisponibles.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label className="field-label">Dependencia</label>
            <select
              className="field-input"
              value={dependenciaFiltro}
              onChange={(e) => setDependenciaFiltro(e.target.value)}
            >
              <option value="">Todas</option>
              {dependencias.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">Buscar visitante o Nº</label>
            <input
              className="field-input"
              placeholder="Ej: Gómez o 2026-001"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-brand-50/70 px-3 py-2.5 text-xs text-brand-800">
          <span>
            Visitas: <strong>{visitasFiltradas.length}</strong>
          </span>
          <span>
            Con salida: <strong>{totalConSalida}</strong>
          </span>
          <span>
            Sin salida: <strong>{visitasFiltradas.length - totalConSalida}</strong>
          </span>
        </div>

        <button
          onClick={handleDescargarPDF}
          disabled={cargando || visitasFiltradas.length === 0}
          className="btn-primary w-full"
        >
          Descargar reporte PDF
        </button>
      </div>

      {error && (
        <div className="card text-center text-sm text-red-600">{error}</div>
      )}

      {cargando ? (
        <div className="card text-center text-sm text-muted">
          Cargando historial…
        </div>
      ) : visitasFiltradas.length === 0 ? (
        <div className="card text-center text-sm text-muted">
          No hay visitas registradas para este filtro.
        </div>
      ) : (
        <div className="space-y-3">
          {visitasFiltradas.map((v) => (
            <div key={v.id} className="card">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">
                    {v.nombre_apellido}
                  </p>
                  <p className="text-sm text-muted">{v.dependencia_nombre}</p>
                </div>
                <span className="shrink-0 font-mono text-xs font-semibold text-brand-700">
                  {v.numero_registro}
                </span>
              </div>

              <div className="mt-2 space-y-1 text-xs text-muted">
                <p>
                  <span className="font-medium text-ink">Ingreso:</span>{" "}
                  {formatearFechaHora(v.fecha_hora_ingreso)} · por{" "}
                  {v.registrado_por_nombre}
                </p>
                {v.fecha_hora_salida ? (
                  <p>
                    <span className="font-medium text-ink">Salida:</span>{" "}
                    {formatearFechaHora(v.fecha_hora_salida)}
                    {v.salida_registrada_por
                      ? ` · por ${v.salida_registrada_por}`
                      : ""}
                  </p>
                ) : (
                  <p className="font-medium text-accent-600">
                    Sin salida registrada
                  </p>
                )}
                {v.observaciones && (
                  <p className="pt-1 text-ink/80">Obs: {v.observaciones}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
