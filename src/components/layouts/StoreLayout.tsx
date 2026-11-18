import type { ReactNode } from "react";
import StoreHeader from "../../features/storefront/StoreHeader";

export default function StoreLayout({
  children,
  announcement,
}: {
  children: ReactNode;
  announcement?: ReactNode;
}) {
  return (
    <>
      {announcement}
      <StoreHeader />
      {children}
    </>
  );
}
