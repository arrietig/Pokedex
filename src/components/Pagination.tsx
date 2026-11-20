import Link from "next/link";
import { PAGE_SIZES, buildListHref, type ListParams } from "@/lib/list-params";

type Props = {
  params: ListParams;
  totalPages: number;
};

const linkBase =
  "rounded-md border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700";
const linkEnabled = `${linkBase} hover:bg-zinc-100 dark:hover:bg-zinc-800`;
const linkDisabled = `${linkBase} pointer-events-none opacity-40`;

// el estado está en la URL, por eso son links y no hace falta "use client"
// {...params} conserva q y type al cambiar de página
export function Pagination({ params, totalPages }: Props) {
  const { page, limit } = params;
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Paginación"
      className="mt-8 flex flex-wrap items-center justify-between gap-4"
    >
      <div className="flex items-center gap-2">
        <Link
          href={buildListHref({ ...params, page: page - 1 })}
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
          href={buildListHref({ ...params, page: page + 1 })}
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
            // vuelve a la página 1 porque la actual podría no existir con otro tamaño
            href={buildListHref({ ...params, page: 1, limit: size })}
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
