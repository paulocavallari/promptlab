"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface AppHeaderLink {
  href: string;
  label: string;
}

interface AppHeaderProps {
  title: string;
  links: AppHeaderLink[];
  userName?: string | null;
}

export function AppHeader({ title, links, userName }: AppHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="border-b border-[var(--border-color)] bg-white">
      <div className="pl-shell py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
            {title}
          </h1>

          <div className="flex items-center gap-3 sm:gap-5">
            <nav className="flex items-center gap-3 sm:gap-5">
              {links.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-md border-b-2 px-2 py-1 text-sm ${
                      isActive
                        ? "border-[var(--accent-color)] bg-[#e8f0fe] text-[var(--accent-color)]"
                        : "border-transparent text-[var(--muted-foreground)] hover:bg-[#f1f3f4] hover:text-[var(--foreground)]"
                    }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {userName && (
              <span className="max-w-40 truncate text-sm text-[var(--muted-foreground)]">
                {userName}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
