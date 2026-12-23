import type { FormEvent } from "react";
import type { EntryKind } from "../../models/catat-kicep";

type EntryModalProps = {
  entryKind: EntryKind | null;
  customer: string;
  title: string;
  amount: string;
  onClose: () => void;
  onCustomerChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function EntryModal({
  entryKind,
  customer,
  title,
  amount,
  onClose,
  onCustomerChange,
  onTitleChange,
  onAmountChange,
  onSubmit,
}: EntryModalProps) {
  if (!entryKind) return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className="entry-modal" onSubmit={onSubmit}>
        <div className="modal-heading">
          <div>
            <small>CATAT KILAT</small>
            <h2>
              {entryKind === "income"
                ? "Penjualan baru"
                : entryKind === "expense"
                  ? "Pengeluaran baru"
                  : "Utang pelanggan"}
            </h2>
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
        {entryKind === "debt" && (
          <label>
            Nama pelanggan
            <input
              value={customer}
              onChange={(event) => onCustomerChange(event.target.value)}
              placeholder="Contoh: Bu Siti"
              autoFocus
            />
          </label>
        )}
        <label>
          {entryKind === "debt" ? "Catatan belanja" : "Untuk apa?"}
          <input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder={
              entryKind === "income"
                ? "Contoh: Penjualan pagi"
                : entryKind === "expense"
                  ? "Contoh: Belanja stok"
                  : "Contoh: Belanja mingguan"
            }
            required
            autoFocus={entryKind !== "debt"}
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
              required
            />
          </span>
        </label>
        <button className="primary-button modal-submit" type="submit">
          Simpan catatan <b>→</b>
        </button>
        <p className="modal-footnote">✓ Catatan tersimpan di perangkat ini</p>
      </form>
    </div>
  );
}
