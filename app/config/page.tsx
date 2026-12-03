import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ConfigPanel from "@/components/ConfigPanel";
import { AppConfig, Dependencia } from "@/lib/types";

export default async function ConfigPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: dependencias }, { data: configRows }, { data: emails }] =
    await Promise.all([
      supabase.from("dependencias").select("*").order("orden"),
      supabase.from("app_config").select("*"),
      supabase
        .from("allowed_emails")
        .select("*")
        .order("creado_en", { ascending: true }),
    ]);

  const config: AppConfig = { nombre_establecimiento: "", logo_url: "" };
  (configRows ?? []).forEach((row: { clave: string; valor: string }) => {
    if (row.clave === "nombre_establecimiento")
      config.nombre_establecimiento = row.valor ?? "";
    if (row.clave === "logo_url") config.logo_url = row.valor ?? "";
  });

  return (
    <ConfigPanel
      dependenciasIniciales={(dependencias as Dependencia[]) ?? []}
      configInicial={config}
      emailsIniciales={
        (emails as { email: string; nombre: string | null }[]) ?? []
      }
    />
  );
}