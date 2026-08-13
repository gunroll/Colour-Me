import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface HeaderProps {
  right?: ReactNode;
}

export default function Header({ right }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 pb-1 pt-4 sm:px-6">
      <Link
        to="/"
        className="font-display text-sm font-bold tracking-[0.18em] text-neutral-900"
      >
        COLOUR REVEAL
      </Link>
      {right}
    </header>
  );
}
