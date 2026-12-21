"use client";

import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";

import { X } from "lucide-react";

import { Button } from "@promociones/ui-kit";

import styles from "./console.module.css";

interface ModalProps {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
  locked?: boolean;
}

export default function Modal({
  title,
  description,
  children,
  onClose,
  locked = false,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.modal}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();

        if (!locked) {
          onClose();
        }
      }}
    >
      <div className={styles.modalHeader}>
        <div>
          <h2 id={titleId}>{title}</h2>

          {description && <p>{description}</p>}
        </div>

        <Button
          variant="ghost"
          onClick={onClose}
          disabled={locked}
          aria-label="Cerrar ventana"
        >
          <X size={20} />
        </Button>
      </div>

      {children}
    </dialog>
  );
}