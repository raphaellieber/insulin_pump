"use client";
import { useId, useRef, type ReactNode } from "react";
import { Icon } from "@/components/icon";

export function RecordDialog({ title, children }: { title: string; children: ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <div className="no-print">
      <button type="button" className="btn btn-quiet" onClick={() => modal.current?.showModal()}>
        {title}
      </button>
      <dialog ref={modal} className="record-dialog" aria-labelledby={id}>
        <header>
          <h2 id={id}>{title}</h2>
          <button type="button" aria-label="סגירה" onClick={() => modal.current?.close()}>
            <Icon name="close" />
          </button>
        </header>
        {children}
      </dialog>
    </div>
  );
}
