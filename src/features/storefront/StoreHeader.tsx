import { Flower2, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import authApi from "../../api/authApi";
import commerceApi from "../../api/commerceApi";
import { TOKEN_STORAGE_KEY } from "../../lib/constants";

type StoreUser = {
  id: string;
  email: string;
  fullName?: string | null;
  username?: string;
  role: "user" | "store_manager" | "admin";
  avatar?: string | null;
};

const readStoredUser = (): StoreUser | null => {
  try {
    const stored = window.localStorage.getItem("store_user");
    return stored ? (JSON.parse(stored) as StoreUser) : null;
  } catch {
    return null;
  }
};

export default function StoreHeader() {
  const [user, setUser] = useState<StoreUser | null>(null);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let active = true;
    const refreshCart = () => {
      if (!window.localStorage.getItem(TOKEN_STORAGE_KEY)) {
        setCartCount(0);
        return;
      }

      void commerceApi
        .getCart()
        .then(({ data }) => {
          if (active) {
            setCartCount(
              data.reduce((total, item) => total + item.quantity, 0),
            );
          }
        })
        .catch(() => {
          if (active) setCartCount(0);
        });
    };

    const syncSession = () => {
      const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        setUser(null);
        setCartCount(0);
        return;
      }

      const cachedUser = readStoredUser();
      if (cachedUser) setUser(cachedUser);

      void authApi
        .getMe()
        .then(({ data }) => {
          if (!active) return;
          setUser(data);
          window.localStorage.setItem("store_user", JSON.stringify(data));
        })
        .catch((error: unknown) => {
          const status =
            typeof error === "object" &&
            error !== null &&
            "response" in error &&
            typeof error.response === "object" &&
            error.response !== null &&
            "status" in error.response
              ? error.response.status
              : undefined;
          if (active && status === 401) {
            window.localStorage.removeItem(TOKEN_STORAGE_KEY);
            window.localStorage.removeItem("store_user");
            setUser(null);
          }
        });

      refreshCart();
    };

    syncSession();
    window.addEventListener("storage", syncSession);
    window.addEventListener("store-auth-changed", syncSession);
    window.addEventListener("store-cart-changed", refreshCart);
    return () => {
      active = false;
      window.removeEventListener("storage", syncSession);
      window.removeEventListener("store-auth-changed", syncSession);
      window.removeEventListener("store-cart-changed", refreshCart);
    };
  }, []);

  const isStaff = user?.role === "admin" || user?.role === "store_manager";
  const accountHref = isStaff ? "/staff" : "/account";
  const displayName = user?.fullName?.trim() || user?.username || "Tài khoản";

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-7">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-olive text-white transition group-hover:-rotate-6">
            <Flower2 size={18} strokeWidth={1.7} />
          </span>
          <span className="font-serif text-base font-semibold leading-5 tracking-tight sm:text-lg">
            Tiệm Len Của Ly
          </span>
        </Link>

        <nav aria-label="Điều hướng chính">
          <Link
            className="rounded-full px-3 py-2 text-sm font-medium text-ink transition hover:bg-sand-50 hover:text-olive sm:px-4"
            href="/products"
          >
            Sản phẩm
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/cart"
            aria-label={`Giỏ hàng${cartCount ? `, ${cartCount} sản phẩm` : ""}`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-olive/40 hover:bg-sand-50"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-clay px-1 text-[10px] font-semibold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <Link
              href={accountHref}
              aria-label={displayName}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-2.5 text-sm text-ink transition hover:border-olive/40 hover:bg-sand-50 sm:px-3"
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <UserRound size={17} />
              )}
              <span className="hidden max-w-28 truncate sm:inline">
                {displayName}
              </span>
            </Link>
          ) : (
            <Link
              href="/auth/sign-in"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white/70 px-3 text-sm font-medium text-ink transition hover:bg-white"
            >
              <UserRound size={17} />
              <span className="hidden sm:inline">Đăng nhập</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
