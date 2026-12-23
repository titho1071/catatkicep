import type { PageName } from "../../models/catat-kicep";

type TopbarProps = {
  page: PageName;
  onSelectPage: (page: PageName) => void;
  onShowNotice: (message: string) => void;
};

export function Topbar({ page, onSelectPage, onShowNotice }: TopbarProps) {
  return (
    <header className="topbar">
      <a className="mobile-brand" href="#home" onClick={() => onSelectPage("Ringkasan")}>
        <span className="brand-mark"><i /></span>
        <span className="brand-name">catat<span>kicep</span></span>
      </a>
      <div className="breadcrumb">
        <span>Warung Rina</span><i>/</i><strong>{page}</strong>
      </div>
      <div className="topbar-actions">
        <span className="today-date"><i />Rabu, 16 Desember 2026</span>
        <button
          aria-label="Bantuan"
          className="help-button"
          onClick={() => onShowNotice("Butuh bantuan? Hubungi tim CatatKicep.")}
        >
          ?
        </button>
        <button
          aria-label="Profil Rina"
          className="top-avatar"
          onClick={() => onShowNotice("Profil Warung Rina")}
        >
          R
        </button>
      </div>
    </header>
  );
}
