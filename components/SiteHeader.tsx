import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";

interface Props {
  /** Optional centerpiece (PillNav, HeaderName, etc.). Omit for a Logo + Lang only header. */
  center?: ReactNode;
}

export default function SiteHeader({ center }: Props) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 md:px-5 py-3 md:py-4 flex flex-wrap items-center gap-x-3 gap-y-2">
      <Logo width={40} className="md:hidden" />
      <Logo width={56} className="hidden md:block" />

      {center !== undefined && (
        <div className="order-3 md:order-2 w-full md:w-auto md:flex-1 flex justify-center min-w-0">
          {center}
        </div>
      )}

      <div className="order-2 md:order-3 ml-auto">
        <LanguageSwitcher />
      </div>
    </header>
  );
}
