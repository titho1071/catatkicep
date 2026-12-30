"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { writeSession, type ShopSession } from "../models/catat-kicep";

type AuthMode = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [ownerName, setOwnerName] = useState("");
  const [shopName, setShopName] = useState("");
  const [shopCategory, setShopCategory] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    if (mode === "register" && (!ownerName.trim() || !shopName.trim())) {
      setError("Nama pemilik dan nama toko wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? {
            ownerName: ownerName.trim(),
            shopName: shopName.trim(),
            shopCategory: shopCategory.trim() || "Toko kelontong",
            email: email.trim(),
            password,
          }
          : { email: email.trim(), password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { session?: ShopSession; error?: string };
      if (!response.ok || !data.session) {
        setError(data.error || "Gagal memproses akun.");
        return;
      }

      writeSession(data.session);
      setOwnerName("");
      setShopName("");
      setShopCategory("");
      setEmail("");
      setPassword("");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <Image
            src="/catatkicep-logo.png"
            alt="CatatKicep"
            width={168}
            height={45}
            className="auth-logo"
            priority
          />
        </div>

        <p className="eyebrow">AKUN TOKO <i /></p>
        <h1>{mode === "login" ? "Masuk ke tokomu" : "Daftarkan tokomu"}</h1>
        <p className="page-subtitle">
          {mode === "login"
            ? "Catat pemasukan, pengeluaran, dan utang pelanggan dalam hitungan detik."
            : "Buat profil toko untuk mulai mencatat keuangan harian."}
        </p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Masuk
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Daftar toko
          </button>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit} autoComplete="off" noValidate>
          {mode === "register" && (
            <>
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
            </>
          )}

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
            Kata sandi
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimal 6 karakter"
            />
          </label>

          <button className="primary-button modal-submit" type="submit" disabled={submitting}>
            {submitting
              ? "Memproses..."
              : mode === "login"
                ? "Masuk sekarang"
                : "Buat akun toko"}{" "}
            <b>→</b>
          </button>
        </form>

        <div className="auth-footer">
          <span className="page-subtitle">Belum punya akun? daftar tokomu sekarang</span>
        </div>
      </div>
    </div>
  );
}
