"use client";

import { useState, type FormEvent } from "react";
import type { ShopSession } from "../../models/catat-kicep";

export type ShopSettingsPayload = {
  ownerName: string;
  shopName: string;
  shopCategory: string;
  openingBalance: number;
  email: string;
  currentPassword: string;
  newPassword: string;
};

type ShopSettingsModalProps = {
  open: boolean;
  session: ShopSession;
  openingBalance: number;
  onClose: () => void;
  onSave: (payload: ShopSettingsPayload) => Promise<string | null>;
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
      key={`${session.ownerName}-${session.shopName}-${session.email}-${openingBalance}`}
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
  const [email, setEmail] = useState(session.email);
  const [newPassword, setNewPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const credentialsChanged =
    email.trim().toLowerCase() !== session.email.trim().toLowerCase() || newPassword.length > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!ownerName.trim() || !shopName.trim()) {
      setError("Nama pemilik dan nama toko wajib diisi.");
      return;
    }

    if (email.trim() && !email.includes("@")) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (newPassword.length > 0 && newPassword.length < 6) {
      setError("Kata sandi baru minimal 6 karakter.");
      return;
    }

    if (credentialsChanged && !currentPassword) {
      setError("Masukkan kata sandi saat ini untuk mengubah email atau kata sandi.");
      return;
    }

    const parsedBalance = Number(balanceInput.replace(/\D/g, "") || "0");
    setSaving(true);
    const err = await onSave({
      ownerName: ownerName.trim(),
      shopName: shopName.trim(),
      shopCategory: shopCategory.trim() || "Toko kelontong",
      openingBalance: parsedBalance,
      email: email.trim().toLowerCase(),
      currentPassword,
      newPassword,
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
      <form className="entry-modal" onSubmit={handleSubmit} autoComplete="off" noValidate>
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
            placeholder="Masukkan nama pemilik"
          />
        </label>
        <label>
          Nama toko / warung
          <input
            value={shopName}
            onChange={(event) => setShopName(event.target.value)}
            placeholder="Masukkan nama toko / warung"
          />
        </label>
        <label>
          Jenis usaha
          <input
            value={shopCategory}
            onChange={(event) => setShopCategory(event.target.value)}
            placeholder="Masukkan jenis usaha"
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

        <div className="settings-divider">
          <span>AKUN LOGIN</span>
        </div>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@toko.id"
          />
        </label>
        <label>
          Kata sandi baru (opsional)
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="Kosongkan jika tidak diubah"
          />
        </label>
        {credentialsChanged && (
          <label>
            Kata sandi saat ini
            <input
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="Wajib diisi untuk konfirmasi"
            />
          </label>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button modal-submit" type="submit" disabled={saving}>
          {saving ? "Menyimpan..." : "Simpan pengaturan"} <b>→</b>
        </button>
      </form>
    </div>
  );
}
