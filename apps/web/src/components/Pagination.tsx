"use client";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Button } from "@promociones/ui-kit";

import type {
  Paginacion,
} from "@/types/database.types";

import styles from "./console.module.css";

interface PaginationProps {
  pagination: Paginacion;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
}

export default function Pagination({
  pagination,
  onPageChange,
  onSizeChange,
}: PaginationProps) {
  const {
    pagina,
    tamano_pagina,
    total_registros,
    total_paginas,
  } = pagination;

  const start =
    total_registros === 0
      ? 0
      : (pagina - 1) * tamano_pagina + 1;

  const end = Math.min(
    pagina * tamano_pagina,
    total_registros,
  );

  const firstPage = Math.max(
    1,
    Math.min(pagina - 2, total_paginas - 4),
  );

  const pages = Array.from(
    { length: Math.min(5, total_paginas) },
    (_, index) => firstPage + index,
  );

  return (
    <div className={styles.pagination}>
      <span>
        Mostrando {start}–{end} de {total_registros}
      </span>

      <div className={styles.paginationControls}>
        <label>
          Por página

          <select
            value={tamano_pagina}
            onChange={(event) =>
              onSizeChange(Number(event.target.value))
            }
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <Button
          variant="ghost"
          disabled={pagina <= 1}
          onClick={() => onPageChange(pagina - 1)}
          aria-label="Página anterior"
        >
          <ChevronLeft size={18} />
        </Button>

        {pages.map((page) => (
          <Button
            key={page}
            variant={
              page === pagina ? "primary" : "ghost"
            }
            aria-current={
              page === pagina ? "page" : undefined
            }
            onClick={() => onPageChange(page)}
          >
            {page}
          </Button>
        ))}

        <Button
          variant="ghost"
          disabled={pagina >= total_paginas}
          onClick={() => onPageChange(pagina + 1)}
          aria-label="Página siguiente"
        >
          <ChevronRight size={18} />
        </Button>
      </div>
    </div>
  );
}