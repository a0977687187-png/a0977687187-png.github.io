import type { ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** 額外加在對話框上的 class（例如孩子端用的 kid-modal） */
  className?: string;
}

export function Modal({ open, onClose, children, className }: ModalProps) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={className ? `modal-box ${className}` : "modal-box"} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
