"use client";

import { useEffect, useRef } from "react";

/** A dialog over the page. Render it only while it should be open. */
export default function Modal({ label, onClose, className, children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // A click on the dialog itself, not its contents, is a click outside.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={className}
    >
      {children}
    </dialog>
  );
}
