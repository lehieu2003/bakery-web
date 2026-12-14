export interface NavLink {
  label: string;
  href: string;
  children: {
    label: string;
    href: string;
    children: { label: string; href: string }[];
  }[];
}

export function isNavLinkActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname.startsWith(href);
}
