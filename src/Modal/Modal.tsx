import React, { useCallback, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

export interface ModalProps {
  /** Whether the modal is open. */
  isOpen: boolean;
  /** Called when the user requests close (Escape, overlay click, or close button). */
  onClose: () => void;
  /** Accessible title — rendered as the dialog's labelled heading. */
  title: string;
  /** Dialog content. */
  children: React.ReactNode;
  /** Close when the backdrop is clicked. Default: true. */
  closeOnOverlayClick?: boolean;
  /** Optional extra className on the dialog. */
  className?: string;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Accessible modal dialog.
 *
 * Implements the WAI-ARIA Dialog (Modal) pattern:
 * - role="dialog" + aria-modal="true"
 * - labelled by its heading via aria-labelledby
 * - moves focus into the dialog on open, restores it to the trigger on close
 * - traps Tab / Shift+Tab focus within the dialog
 * - closes on Escape
 * - locks body scroll while open
 */
export function Modal({
  isOpen,
  onClose,
  title,
  children,
  closeOnOverlayClick = true,
  className,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();

  // Move focus into the dialog on open; restore it to the trigger on close.
  useEffect(() => {
    if (!isOpen) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;

    const node = dialogRef.current;
    if (node) {
      const focusables = node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      (focusables[0] ?? node).focus();
    }

    return () => {
      previouslyFocused.current?.focus?.();
    };
  }, [isOpen]);

  // Lock body scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const node = dialogRef.current;
      if (!node) return;

      const focusables = Array.from(
        node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      );
      if (focusables.length === 0) {
        e.preventDefault();
        node.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && (active === first || active === node)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose]
  );

  if (!isOpen) return null;

  return createPortal(
    <div
      className={`a11y-modal-overlay${className ? ` ${className}` : ""}`}
      onMouseDown={(e) => {
        if (closeOnOverlayClick && e.target === e.currentTarget) onClose();
      }}
      data-testid="a11y-modal-overlay"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="a11y-modal"
        onKeyDown={handleKeyDown}
      >
        <header className="a11y-modal__header">
          <h2 id={titleId} className="a11y-modal__title">
            {title}
          </h2>
          <button
            type="button"
            className="a11y-modal__close"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>
        <div className="a11y-modal__body">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export default Modal;
