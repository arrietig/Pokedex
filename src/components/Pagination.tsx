import Link from "next/link";
import { PAGE_SIZES, buildPageHref } from "@/lib/pagination";

type Props = {
  page: number;
  totalPages: number;
  limit: number;
};

const linkBase =
  "rounded-md border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700";
const linkEnabled = `${linkBase} hover:bg-zinc-100 dark:hover:bg-zinc-800`;
const linkDisabled = `${linkBase} pointer-events-none opacity-40`;

// Todo son enlaces (<Link>) hacia /?page=N&limit=M.
// El estado vive en la URL, no en useState: por eso no necesita "use client",
// se puede compartir el enlace y el botón "atrás" del navegador funciona.
export function Pagination({ page, totalPages, limit }: Props) {
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Paginación"
      className="mt-8 flex flex-wrap items-center justify-between gap-4"
    >
      <div className="flex items-center gap-2">
        <Link
          href={buildPageHref(page - 1, limit)}
          aria-disabled={!hasPrev}
          tabIndex={hasPrev ? undefined : -1}
          className={hasPrev ? linkEnabled : linkDisabled}
        >
          ← Anterior
        </Link>
        <span className="text-sm text-zinc-500">
          Página {page} de {totalPages}
        </span>
        <Link
          href={buildPageHref(page + 1, limit)}
          aria-disabled={!hasNext}
          tabIndex={hasNext ? undefined : -1}
          className={hasNext ? linkEnabled : linkDisabled}
        >
          Siguiente →
        </Link>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <span className="text-zinc-500">Por página:</span>
        {PAGE_SIZES.map((size) => (
          <Link
            key={size}
            // Al cambiar el tamaño volvemos a la página 1 (la página actual
            // podría no existir con otro tamaño).
            href={buildPageHref(1, size)}
            aria-current={size === limit ? "true" : undefined}
            className={
              size === limit
                ? `${linkBase} bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900`
                : linkEnabled
            }
          >
            {size}
          </Link>
        ))}
      </div>
    </nav>
  );
}
