"use client";

import { useState, type FormEvent } from "react";
import type { ShopSession } from "../../models/catat-kicep";

type ShopSettingsModalProps = {
  open: boolean;
  session: ShopSession;
  openingBalance: number;
  onClose: () => void;
  onSave: (payload: {
    ownerName: string;
    shopName: string;
    shopCategory: string;
    openingBalance: number;
  }) => Promise<string | null>;
};

export function ShopSettingsModal({
  open,
  session,
  openingBalance,
  onClose,
  onSave,
}: ShopSettingsModalProps) {
  if (!open) return null;

  return (
    <ShopSettingsForm
      key={`${session.ownerName}-${session.shopName}-${openingBalance}`}
      session={session}
      openingBalance={openingBalance}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function ShopSettingsForm({
  session,
  openingBalance,
  onClose,
  onSave,
}: Omit<ShopSettingsModalProps, "open">) {
  const [ownerName, setOwnerName] = useState(session.ownerName);
  const [shopName, setShopName] = useState(session.shopName);
  const [shopCategory, setShopCategory] = useState(session.shopCategory);
  const [balanceInput, setBalanceInput] = useState(String(openingBalance));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!ownerName.trim() || !shopName.trim()) {
      setError("Nama pemilik dan nama toko wajib diisi.");
      return;
    }

    const parsedBalance = Number(balanceInput.replace(/\D/g, "") || "0");
    setSaving(true);
    const err = await onSave({
      ownerName: ownerName.trim(),
      shopName: shopName.trim(),
      shopCategory: shopCategory.trim() || "Toko kelontong",
      openingBalance: parsedBalance,
    });
    setSaving(false);

    if (err) {
      setError(err);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className="entry-modal" onSubmit={handleSubmit} noValidate>
        <div className="modal-heading">
          <div>
            <small>PENGATURAN TOKO</small>
            <h2>Profil & Saldo Awal</h2>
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
        <label>
          Nama pemilik
          <input
            value={ownerName}
            onChange={(event) => setOwnerName(event.target.value)}
            placeholder="Contoh: Bu Rina"
          />
        </label>
        <label>
          Nama toko / warung
          <input
            value={shopName}
            onChange={(event) => setShopName(event.target.value)}
            placeholder="Contoh: Warung Rina"
          />
        </label>
        <label>
          Jenis usaha
          <input
            value={shopCategory}
            onChange={(event) => setShopCategory(event.target.value)}
            placeholder="Contoh: Toko kelontong"
          />
        </label>
        <label>
          Saldo awal kas
          <span className="amount-input">
            <i>Rp</i>
            <input
              inputMode="numeric"
              value={balanceInput}
              onChange={(event) => setBalanceInput(event.target.value.replace(/\D/g, ""))}
              placeholder="0"
            />
          </span>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button modal-submit" type="submit" disabled={saving}>
          {saving ? "Menyimpan..." : "Simpan pengaturan"} <b>→</b>
        </button>
      </form>
    </div>
  );
}
