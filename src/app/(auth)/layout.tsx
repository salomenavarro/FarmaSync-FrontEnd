import type { ReactNode } from "react";
import type { Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#F8FBFF",
};

export default function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <section className="min-h-dvh bg-[#F8FBFF]">{children}</section>;
}
