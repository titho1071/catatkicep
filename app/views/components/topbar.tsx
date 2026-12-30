"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  getInitials,
  type PageName,
  type ShopSession,
} from "../../models/catat-kicep";

type TopbarProps = {
  page: PageName;
  session: ShopSession;
  todayLabel: string;
  onShowNotice: (message: string) => void;
  onOpenShopSettings: () => void;
  onLogout: () => void;
};

export function Topbar({
  page,
  session,
  todayLabel,
  onShowNotice,
  onOpenShopSettings,
  onLogout,
}: TopbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <header className="topbar">
      <Link className="mobile-brand" href="/dashboard">
        <Image
          src="/catatkicep-logo.png"
          alt="CatatKicep"
          width={128}
          height={34}
          className="mobile-brand-logo"
          priority
        />
      </Link>
      <div className="breadcrumb">
        <span>{session.shopName}</span><i>/</i><strong>{page}</strong>
      </div>
      <div className="topbar-actions">
        <span className="today-date"><i />{todayLabel}</span>
        <button
          aria-label="Bantuan"
          className="help-button"
          onClick={() => onShowNotice("Butuh bantuan? Hubungi tim CatatKicep.")}
        >
          ?
        </button>
        <div className="avatar-menu-wrap" ref={menuRef}>
          <button
            type="button"
            aria-label={`Akun ${session.ownerName}`}
            aria-expanded={menuOpen}
            className="top-avatar"
            onClick={() => setMenuOpen((open) => !open)}
            title={session.ownerName}
          >
            {getInitials(session.ownerName).slice(0, 1)}
          </button>
          {menuOpen && (
            <div className="avatar-dropdown" role="menu">
              <div className="avatar-dropdown-info">
                <strong>{session.ownerName}</strong>
                <small>{session.shopName}</small>
              </div>
              <button
                type="button"
                className="avatar-dropdown-item"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenShopSettings();
                }}
              >
                Pengaturan toko
              </button>
              <button
                type="button"
                className="avatar-dropdown-logout"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
              >
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
