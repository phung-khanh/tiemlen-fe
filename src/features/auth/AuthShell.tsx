import { Flower2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-sand-50 lg:grid lg:grid-cols-2">
      <aside className="relative hidden min-h-screen overflow-hidden bg-olive p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-36 -top-20 h-[480px] w-[480px] rounded-full border border-white/10" />
        <div className="absolute -right-12 top-16 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute right-24 top-48 h-20 w-20 rounded-full bg-clay/80" />
        <Link href="/" className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white/10">
            <Flower2 size={22} />
          </span>
          <span className="font-serif text-xl font-medium">
            Tiệm Len Của Ly
          </span>
        </Link>
        <div className="relative max-w-lg py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sand-100/70">
            Làm chậm, thương lâu
          </p>
          <h1 className="mt-5 font-serif text-6xl font-medium leading-[1.05]">
            Những điều nhỏ xinh, làm bằng đôi tay.
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
            Đăng nhập để khám phá những món đồ thủ công, lưu sản phẩm yêu thích
            và theo dõi đơn hàng.
          </p>
        </div>
        <p className="relative text-xs text-white/50">
          © {new Date().getFullYear()} Tiệm Len Của Ly
        </p>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-clay text-white">
              <Flower2 size={18} />
            </span>
            <span className="font-serif text-lg font-semibold">
              Tiệm Len Của Ly
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-muted transition hover:text-ink"
          >
            Về cửa hàng
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
            Tài khoản khách hàng & cửa hàng
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-ink">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 border-t border-line pt-5 text-center text-sm text-muted">
            {footer}
          </div>
        </div>
      </main>
    </div>
  );
}
