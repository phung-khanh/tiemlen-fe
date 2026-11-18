import type { ReactNode } from "react";

export default function StaffLayout({
  children,
  role,
}: {
  children: ReactNode;
  role: "admin" | "store_manager";
}) {
  return (
    <div
      data-role={role}
      className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_#e6d5c9_0,_transparent_38%),linear-gradient(140deg,#f7f5ef,#efeee7)] lg:grid lg:grid-cols-[260px_1fr]"
    >
      {children}
    </div>
  );
}
