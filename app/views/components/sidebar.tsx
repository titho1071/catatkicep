import { pages, type PageName } from "../../models/catat-kicep";

type SidebarProps = {
  page: PageName;
  debtsCount: number;
  onSelectPage: (page: PageName) => void;
};

const navIcons = ["⌂", "↕", "◷", "▥"];

export function Sidebar({ page, debtsCount, onSelectPage }: SidebarProps) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#home" onClick={() => onSelectPage("Ringkasan")}>
        <span className="brand-mark"><i /></span>
        <span className="brand-name">catat<span>kicep</span></span>
      </a>
      <div className="shop-switcher">
        <span className="shop-avatar">W</span>
        <span><strong>Warung Rina</strong><small>Toko kelontong</small></span>
        <i>⌄</i>
      </div>
      <p className="nav-caption">MENU UTAMA</p>
      <nav className="side-nav" aria-label="Menu utama">
        {pages.map((item, index) => (
          <button
            key={item}
            className={`nav-item ${page === item ? "active" : ""}`}
            onClick={() => onSelectPage(item)}
          >
            <span className="nav-icon">{navIcons[index]}</span>
            <span>{item}</span>
            {item === "Utang pelanggan" && debtsCount > 0 && (
              <b className="nav-count">{debtsCount}</b>
            )}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card">
          <span>✳</span>
          <strong>Catat dulu, lanjut jualan.</strong>
          <p>Transaksi kecil pun tetap berarti.</p>
        </div>
        <div className="profile">
          <span className="profile-avatar">R</span>
          <span><strong>Rina</strong><small>Pemilik toko</small></span>
          <b>···</b>
        </div>
      </div>
    </aside>
  );
}
