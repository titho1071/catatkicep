import Image from "next/image";
import Link from "next/link";
import { getInitials, pageRoutes, pages, type PageName, type ShopSession } from "../../models/catat-kicep";

type SidebarProps = {
  page: PageName;
  debtsCount: number;
  session: ShopSession;
  onOpenShopSettings: () => void;
  onLogout: () => void;
};

const navIcons = ["⌂", "↕", "◷", "▥"];

export function Sidebar({ page, debtsCount, session, onOpenShopSettings, onLogout }: SidebarProps) {
  return (
    <aside className="sidebar">
      <Link className="brand" href="/dashboard">
        <Image
          src="/catatkicep-logo-light.png"
          alt="CatatKicep"
          width={168}
          height={45}
          className="brand-logo"
          priority
        />
      </Link>
      <button
        type="button"
        className="shop-switcher shop-switcher-btn"
        onClick={onOpenShopSettings}
        title="Pengaturan toko & saldo awal"
      >
        <span className="shop-avatar">{getInitials(session.shopName).slice(0, 1)}</span>
        <span><strong>{session.shopName}</strong><small>{session.shopCategory}</small></span>
      </button>
      <p className="nav-caption">MENU UTAMA</p>
      <nav className="side-nav" aria-label="Menu utama">
        {pages.map((item, index) => (
          <Link
            key={item}
            href={pageRoutes[item]}
            className={`nav-item ${page === item ? "active" : ""}`}
          >
            <span className="nav-icon">{navIcons[index]}</span>
            <span>{item}</span>
            {item === "Utang pelanggan" && debtsCount > 0 && (
              <b className="nav-count">{debtsCount}</b>
            )}
          </Link>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card">
          <span>✳</span>
          <strong>Catat dulu, lanjut jualan.</strong>
          <p>Transaksi kecil pun tetap berarti.</p>
        </div>
        <div className="profile">
          <span className="profile-avatar">{getInitials(session.ownerName).slice(0, 1)}</span>
          <span><strong>{session.ownerName}</strong><small>Pemilik toko</small></span>
          <button
            type="button"
            className="auth-link-pill"
            onClick={onLogout}
            title="Keluar dari akun"
          >
            Keluar
          </button>
        </div>
      </div>
    </aside>
  );
}
