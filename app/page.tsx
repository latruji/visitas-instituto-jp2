import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import Dashboard from "@/components/Dashboard";
import SignOutButton from "@/components/SignOutButton";
import { AppConfig, Dependencia } from "@/lib/types";

export default async function HomePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const email = (user.email ?? "").toLowerCase();
  const userName =
    (user.user_metadata?.full_name as string) ||
    (user.user_metadata?.name as string) ||
    email;

  const { count: totalAutorizados } = await supabase
    .from("allowed_emails")
    .select("email", { count: "exact", head: true });

  if ((totalAutorizados ?? 0) > 0) {
    const { data: autorizado } = await supabase
      .from("allowed_emails")
      .select("email")
      .eq("email", email)
      .maybeSingle();

    if (!autorizado) {
      return (
        <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
          <div className="card max-w-sm">
            <h1 className="text-lg font-semibold text-brand-900">
              Cuenta no autorizada
            </h1>
            <p className="mt-2 text-sm text-muted">
              La cuenta <span className="font-medium">{email}</span> todavía
              no tiene acceso a esta aplicación. Pedile a quien administra el
              sistema que la agregue desde la configuración.
            </p>
            <SignOutButton className="btn-secondary mt-4 w-full">
              Probar con otra cuenta
            </SignOutButton>
          </div>
        </main>
      );
    }
  }

  const [{ data: dependencias }, { data: configRows }] = await Promise.all([
    supabase.from("dependencias").select("*").order("orden"),
    supabase.from("app_config").select("*"),
  ]);

  const config: AppConfig = {
    nombre_establecimiento: "",
    logo_url: "",
  };
  (configRows ?? []).forEach((row: { clave: string; valor: string }) => {
    if (row.clave === "nombre_establecimiento")
      config.nombre_establecimiento = row.valor ?? "";
    if (row.clave === "logo_url") config.logo_url = row.valor ?? "";
  });

  return (
    <main className="min-h-dvh pb-10">
      <Header
        nombreEstablecimiento={config.nombre_establecimiento}
        logoUrl={config.logo_url}
        userName={userName}
        userEmail={email}
      />
      <Dashboard
        dependencias={(dependencias as Dependencia[]) ?? []}
        userName={userName}
        userEmail={email}
        nombreEstablecimiento={config.nombre_establecimiento}
      />
    </main>
  );
}
