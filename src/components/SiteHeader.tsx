import Image from "next/image";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/dal";
import { logout } from "@/lib/auth/actions";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="font-bold">
          Pokédex
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link href="/mis-tareas" className="underline">
                Mis tareas
              </Link>
              <span className="flex items-center gap-2">
                {/* unoptimized: la imagen es pequeña y viene de la api */}
                <Image
                  src={user.image}
                  alt=""
                  width={28}
                  height={28}
                  unoptimized
                  className="rounded-full"
                />
                {user.firstName}
              </span>
              <form action={logout}>
                <button type="submit" className="underline">
                  Cerrar sesión
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="underline">
              Iniciar sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
