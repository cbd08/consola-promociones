"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Tags,
  RefreshCw,
} from "lucide-react";

import { BrandIcon } from "@promociones/ui-kit";

import styles from "./console.module.css";

export default function Navigation() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <Link href="/" className={styles.brand}>
          <BrandIcon width={38} height={38} />
          <span>Mercado</span>
        </Link>

        <nav
          className={styles.navigation}
          aria-label="Navegación principal"
        >
          <Link
            href="/"
            className={
              pathname === "/" ? styles.activeLink : ""
            }
            aria-current={
              pathname === "/" ? "page" : undefined
            }
          >
            <Tags size={18} />
            Promociones
          </Link>

          <Link
            href="/recalculos"
            className={
              pathname === "/recalculos"
                ? styles.activeLink
                : ""
            }
            aria-current={
              pathname === "/recalculos"
                ? "page"
                : undefined
            }
          >
            <RefreshCw size={17} />
            Recálculos
          </Link>
        </nav>

        <div className={styles.profile}>
          <div className={styles.avatar}>AD</div>

          <div>
            <strong>Administrador</strong>
            <small>Equipo comercial</small>
          </div>
        </div>
      </div>
    </header>
  );
}