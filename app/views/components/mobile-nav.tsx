import { pages, type PageName } from "../../models/catat-kicep";

type MobileNavProps = {
  page: PageName;
  onSelectPage: (page: PageName) => void;
};

const navIcons = ["⌂", "↕", "◷", "▥"];

export function MobileNav({ page, onSelectPage }: MobileNavProps) {
  return (
    <nav className="mobile-nav" aria-label="Navigasi utama">
      {pages.map((item, index) => (
        <button
          key={item}
          className={page === item ? "selected" : ""}
          onClick={() => onSelectPage(item)}
        >
          <span>{navIcons[index]}</span>
          <small>{index === 2 ? "Utang" : item}</small>
        </button>
      ))}
    </nav>
  );
}
