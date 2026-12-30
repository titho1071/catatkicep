import type { FormEvent } from "react";
import type { EntryKind } from "../../models/catat-kicep";

type EntryModalProps = {
  entryKind: EntryKind | null;
  isEditing: boolean;
  customer: string;
  title: string;
  amount: string;
  formError: string;
  onClose: () => void;
  onCustomerChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function EntryModal({
  entryKind,
  isEditing,
  customer,
  title,
  amount,
  formError,
  onClose,
  onCustomerChange,
  onTitleChange,
  onAmountChange,
  onSubmit,
}: EntryModalProps) {
  if (!entryKind) return null;

  const headingTitle = isEditing
    ? "Ubah catatan"
    : entryKind === "income"
      ? "Penjualan baru"
      : entryKind === "expense"
        ? "Pengeluaran baru"
        : "Utang pelanggan";

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className="entry-modal" onSubmit={onSubmit} noValidate>
        <div className="modal-heading">
          <div>
            <small>{isEditing ? "EDIT CATATAN" : "CATAT KILAT"}</small>
            <h2>{headingTitle}</h2>
          </div>
          <button
            type="button"
            className="close-button"
            aria-label="Tutup"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        {entryKind === "debt" && !isEditing && (
          <label>
            Nama pelanggan
            <input
              value={customer}
              onChange={(event) => onCustomerChange(event.target.value)}
              placeholder="Masukkan nama pelanggan"
              autoFocus
            />
          </label>
        )}
        <label>
          {entryKind === "debt" && !isEditing ? "Catatan belanja" : "Untuk apa?"}
          <input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder={
              entryKind === "income"
                ? "Masukkan keterangan penjualan"
                : entryKind === "expense"
                  ? "Masukkan keterangan pengeluaran"
                  : "Masukkan catatan belanja"
            }
            autoFocus={entryKind !== "debt" || isEditing}
          />
        </label>
        <label>
          Jumlah
          <span className="amount-input">
            <i>Rp</i>
            <input
              inputMode="numeric"
              value={amount}
              onChange={(event) => onAmountChange(event.target.value.replace(/\D/g, ""))}
              placeholder="0"
            />
          </span>
        </label>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button className="primary-button modal-submit" type="submit">
          {isEditing ? "Simpan perubahan" : "Simpan catatan"} <b>→</b>
        </button>
        <p className="modal-footnote">✓ Catatan tersimpan di perangkat ini</p>
      </form>
    </div>
  );
}
