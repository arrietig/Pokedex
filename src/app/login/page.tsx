import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getCurrentUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Iniciar sesión | Pokédex" };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  // si ya hay sesión válida no tiene sentido mostrar el login
  if (await getCurrentUser()) redirect("/");

  const { next } = await searchParams;

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">Iniciar sesión</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Entra para ver y gestionar tus tareas de entrenador.
      </p>
      <LoginForm next={typeof next === "string" ? next : ""} />
    </main>
  );
}
