import type { ReactNode } from "react";

export default function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <section className="min-h-dvh bg-[#F8FBFF]">{children}</section>;
}
