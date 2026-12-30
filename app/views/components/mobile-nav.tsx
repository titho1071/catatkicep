import Link from "next/link";
import { pageRoutes, pages, type PageName } from "../../models/catat-kicep";

type MobileNavProps = {
  page: PageName;
};

const navIcons = ["⌂", "↕", "◷", "▥"];

export function MobileNav({ page }: MobileNavProps) {
  return (
    <nav className="mobile-nav" aria-label="Navigasi utama">
      {pages.map((item, index) => (
        <Link
          key={item}
          href={pageRoutes[item]}
          className={page === item ? "selected" : ""}
        >
          <span>{navIcons[index]}</span>
          <small>{index === 2 ? "Utang" : item}</small>
        </Link>
      ))}
    </nav>
  );
}
