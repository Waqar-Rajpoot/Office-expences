'use client';

import { LoaderCircle, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

interface DeleteEntryDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  /** Deletes the entry. The dialog shows a spinner until this resolves. */
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

/**
 * Confirmation dialog built on the browser's <dialog> element, which already provides
 * focus trapping, the Escape key, and a dimmed backdrop.
 */
export function DeleteEntryDialog({ isOpen, title, description, onConfirm, onCancel }: DeleteEntryDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  async function confirmDelete() {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  }

  function cancelUnlessDeleting() {
    if (!isDeleting) onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description"
      onCancel={(event) => {
        event.preventDefault();
        cancelUnlessDeleting();
      }}
      onClick={(event) => {
        // A click on the dialog element itself (not its content) is a click on the backdrop.
        if (event.target === event.currentTarget) cancelUnlessDeleting();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border bg-background p-0 text-foreground shadow-lg backdrop:bg-black/50"
    >
      <div className="grid gap-4 p-6">
        <div className="flex items-start gap-3">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700"
            aria-hidden="true"
          >
            <Trash2 className="size-5" />
          </span>
          <div className="grid gap-1">
            <h2 id="delete-dialog-title" className="font-semibold">{title}</h2>
            <p id="delete-dialog-description" className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={cancelUnlessDeleting} disabled={isDeleting}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={confirmDelete} disabled={isDeleting}>
            {isDeleting ? <LoaderCircle className="animate-spin" /> : <Trash2 />}
            {isDeleting ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </div>
    </dialog>
  );
}