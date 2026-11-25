import { Heart, LogOut, Package, Bookmark, UserRound, MapPin } from "lucide-react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import authApi from "../../api/authApi";
import commerceApi, { Order, PersonalProduct, ShippingAddress } from "../../api/commerceApi";
import type { NextPageWithLayout } from "../../components/layouts/types";
import StoreLayout from "../../components/layouts/StoreLayout";
import { TOKEN_STORAGE_KEY } from "../../lib/constants";
import {
  formatDeliveryDate,
  orderStatusInfo,
} from "../../features/orders/orderStatus";

type AccountTab = "orders" | "favorites" | "saved" | "addresses" | "profile";
const money = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);

const AccountPage: NextPageWithLayout = () => {
  const router = useRouter();
  const [tab, setTab] = useState<AccountTab>("orders");
  const [user, setUser] = useState<{
    fullName?: string | null;
    email: string;
    phone?: string | null;
    role: string;
  } | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<PersonalProduct[]>([]);
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [sectionResult, setSectionResult] = useState<{
    tab: AccountTab;
    error: string | null;
  } | null>(null);
  const sectionLoading =
    tab !== "profile" && sectionResult?.tab !== tab;
  const sectionError =
    sectionResult?.tab === tab ? sectionResult.error || "" : "";

  useEffect(() => {
    if (!window.localStorage.getItem(TOKEN_STORAGE_KEY)) {
      void router.replace("/auth/sign-in");
      return;
    }
    authApi
      .getMe()
      .then(({ data }) => setUser(data))
      .catch(() => {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        void router.replace("/auth/sign-in");
      })
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    if (!user) return;
    if (tab === "profile") {
      return;
    }

    let active = true;

    const loadSection = async () => {
      try {
        if (tab === "orders") {
          const { data } = await commerceApi.getOrders();
          if (active) setOrders(data);
        } else if (tab === "favorites" || tab === "saved") {
          const { data } = await commerceApi.getPersonalProducts(tab);
          if (active) setProducts(data);
        } else if (tab === "addresses") {
          const { data } = await commerceApi.getAddresses();
          if (active) setAddresses(data);
        }
        if (active) setSectionResult({ tab, error: null });
      } catch (error) {
        console.error(`Could not load account ${tab}:`, error);
        if (!active) return;
        const message =
          tab === "orders"
            ? "Không thể tải đơn hàng."
            : tab === "addresses"
              ? "Không thể tải địa chỉ."
              : "Không thể tải danh sách sản phẩm.";
        setSectionResult({ tab, error: message });
        toast.error(message);
      }
    };

    void loadSection();
    return () => {
      active = false;
    };
  }, [tab, user]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      const { data } = await authApi.updateMe({
        fullName: String(formData.get("fullName") || ""),
        phone: String(formData.get("phone") || ""),
      });
      setUser(data);
      toast.success("Đã cập nhật thông tin.");
    } catch {
      toast.error("Không thể cập nhật thông tin.");
    }
  };

  const cancelOrder = async (order: Order) => {
    try {
      await commerceApi.cancelOrder(order.id);
      const { data } = await commerceApi.getOrders();
      setOrders(data);
      toast.success("Đã hủy đơn hàng.");
    } catch {
      toast.error("Đơn hàng này không thể hủy trực tuyến.");
    }
  };

  const saveAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const address = {
      recipientName: String(formData.get("recipientName") || ""),
      phone: String(formData.get("phone") || ""),
      province: String(formData.get("province") || ""),
      district: String(formData.get("district") || ""),
      ward: String(formData.get("ward") || ""),
      street: String(formData.get("street") || ""),
    };
    try {
      await commerceApi.saveAddress(address);
      const { data } = await commerceApi.getAddresses();
      setAddresses(data);
      toast.success("Đã lưu địa chỉ nhận hàng.");
    } catch {
      toast.error("Không thể lưu địa chỉ.");
    }
  };

  const tabs: Array<{ id: AccountTab; label: string; icon: typeof Package }> = [
    { id: "orders", label: "Đơn hàng", icon: Package },
    { id: "favorites", label: "Yêu thích", icon: Heart },
    { id: "saved", label: "Để dành", icon: Bookmark },
    { id: "addresses", label: "Địa chỉ", icon: MapPin },
    { id: "profile", label: "Tài khoản", icon: UserRound },
  ];

  return (
    <>
      <Head><title>Tài khoản · Tiệm Len Của Ly</title></Head>
      <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_#e6d5c9_0,_transparent_42%),linear-gradient(140deg,#f7f5ef,#efeee7)] px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <header className="mb-8 flex items-center justify-between">
            <Link href="/" className="font-serif text-xl font-semibold">Tiệm Len Của Ly</Link>
            <Link href="/cart" className="rounded-full border border-white/70 bg-white/55 px-4 py-2 text-sm backdrop-blur-xl">Giỏ hàng</Link>
          </header>
          <div className="mb-6 rounded-[2rem] border border-white/70 bg-white/45 p-7 shadow-lg shadow-ink/5 backdrop-blur-2xl sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-clay">Không gian của bạn</p>
            <h1 className="mt-2 font-serif text-4xl">{loading ? "Đang tải..." : user?.fullName || "Xin chào"}</h1>
            <p className="mt-2 text-sm text-muted">{user?.email}</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
            <nav aria-label="Các mục tài khoản" role="tablist" className="flex gap-2 overflow-auto rounded-3xl border border-white/70 bg-white/50 p-3 backdrop-blur-xl lg:flex-col">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  id={`account-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  aria-controls="account-panel"
                  onClick={() => setTab(id)}
                  className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive ${tab === id ? "bg-olive text-white shadow-md" : "text-muted hover:bg-white/70 hover:text-ink"}`}
                >
                  <Icon size={17} />{label}
                </button>
              ))}
              <button
                onClick={() => {
                  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
                  window.localStorage.removeItem("store_user");
                  void router.push("/");
                }}
                className="mt-auto flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-muted hover:bg-white/70 hover:text-ink"
              >
                <LogOut size={17} />Đăng xuất
              </button>
            </nav>
            <section
              id="account-panel"
              role="tabpanel"
              aria-labelledby={`account-tab-${tab}`}
              aria-busy={sectionLoading}
              className="min-h-[420px] rounded-3xl border border-white/70 bg-white/55 p-5 shadow-lg shadow-ink/5 backdrop-blur-2xl sm:p-8"
            >
              <h2 className="font-serif text-2xl">
                {tabs.find((item) => item.id === tab)?.label}
              </h2>
              {sectionLoading && (
                <p className="mt-8 rounded-2xl bg-white/70 p-6 text-sm text-muted" role="status">
                  Đang tải thông tin...
                </p>
              )}
              {sectionError && !sectionLoading && (
                <div className="mt-6 rounded-2xl border border-clay/30 bg-white/75 p-5 text-sm text-muted" role="alert">
                  {sectionError} Vui lòng chọn lại mục này để thử lại.
                </div>
              )}
              {tab === "orders" && !sectionLoading && !sectionError && (
                <div className="mt-6 space-y-4">
                  {orders.length ? orders.map((order) => (
                    <article key={order.id} className="rounded-2xl border border-line bg-white/75 p-5">
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <p className="font-semibold">{order.orderNumber}</p>
                          <p className="mt-1 text-xs text-muted">
                            Đặt ngày {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                          </p>
                        </div>
                        <span className={`h-fit rounded-full px-3 py-1 text-xs font-medium ${orderStatusInfo[order.status].className}`}>
                          {orderStatusInfo[order.status].label}
                        </span>
                      </div>
                      <p className="mt-4 text-sm text-muted">{order.items?.map((item) => `${item.name} × ${item.quantity}`).join(" · ")}</p>
                      <div className="mt-4 grid gap-3 rounded-xl bg-sand-50 p-4 text-xs sm:grid-cols-3">
                        <div>
                          <p className="text-muted">Đơn vị vận chuyển</p>
                          <p className="mt-1 font-medium text-ink">
                            {order.shippingCarrier || "Chưa cập nhật"}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted">Mã vận đơn</p>
                          <p className="mt-1 font-medium text-ink">
                            {order.trackingNumber || "Chưa cập nhật"}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted">Ngày giao dự kiến</p>
                          <p className="mt-1 font-medium text-ink">
                            {order.estimatedDeliveryDate
                              ? formatDeliveryDate(order.estimatedDeliveryDate.slice(0, 10))
                              : "Chưa cập nhật"}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs">
                        <div className="flex justify-between gap-3 text-muted">
                          <span>Tạm tính</span><span>{money(Number(order.subtotal))}</span>
                        </div>
                        {Number(order.discountAmount) > 0 && (
                          <div className="flex justify-between gap-3 text-emerald-800">
                            <span>Voucher {order.voucherCode ? `· ${order.voucherCode}` : ""}</span>
                            <span>−{money(Number(order.discountAmount))}</span>
                          </div>
                        )}
                        <div className="flex justify-between gap-3 text-muted">
                          <span>Phí giao hàng</span><span>{money(Number(order.shippingFee))}</span>
                        </div>
                        <div className="flex justify-between gap-3 pt-1 text-sm font-semibold text-ink">
                          <span>Tổng thanh toán · {order.paymentMethod.toUpperCase()} / {order.paymentStatus}</span>
                          <span>{money(Number(order.total))}</span>
                        </div>
                      </div>
                      {["confirmed", "pending_payment"].includes(order.status) && order.paymentMethod !== "vnpay" && order.paymentStatus !== "paid" && (
                        <button onClick={() => void cancelOrder(order)} className="mt-3 rounded-full border border-line px-4 py-2 text-xs text-muted hover:border-clay hover:text-clay">Hủy đơn</button>
                      )}
                    </article>
                  )) : (
                    <div className="rounded-2xl border border-dashed border-line bg-white/70 px-5 py-10 text-center">
                      <p className="font-serif text-xl">Bạn chưa có đơn hàng</p>
                      <p className="mt-2 text-sm text-muted">
                        Những đơn hàng đã đặt sẽ được cập nhật tại đây.
                      </p>
                      <Link href="/products" className="mt-5 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm text-white hover:bg-olive">
                        Khám phá sản phẩm
                      </Link>
                    </div>
                  )}
                </div>
              )}
              {(tab === "favorites" || tab === "saved") && !sectionLoading && !sectionError && (
                products.length ? (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {products.map((product) => (
                      <article key={product.id} className="overflow-hidden rounded-2xl border border-line bg-white/80">
                        {product.image && <img src={product.image} alt={product.name} loading="lazy" className="aspect-square w-full object-cover" />}
                        <div className="p-4"><h3 className="font-medium">{product.name}</h3><p className="mt-1 text-sm text-olive">{money(product.price)}</p></div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-dashed border-line bg-white/70 px-5 py-10 text-center">
                    <p className="font-serif text-xl">
                      {tab === "favorites" ? "Chưa có sản phẩm yêu thích" : "Chưa có sản phẩm để dành"}
                    </p>
                    <p className="mt-2 text-sm text-muted">
                      Lưu những món bạn thích để dễ dàng tìm lại sau.
                    </p>
                    <Link href="/products" className="mt-5 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm text-white hover:bg-olive">
                      Tìm sản phẩm
                    </Link>
                  </div>
                )
              )}
              {tab === "profile" && user && !sectionLoading && (
                <form onSubmit={saveProfile} className="mt-6 max-w-lg space-y-4">
                  <label className="block text-sm">Họ và tên<input name="fullName" defaultValue={user.fullName || ""} required className="mt-2 h-12 w-full rounded-xl border border-line bg-white/80 px-4" /></label>
                  <label className="block text-sm">Email<input value={user.email} disabled className="mt-2 h-12 w-full rounded-xl border border-line bg-sand-50 px-4 text-muted" /></label>
                  <label className="block text-sm">Số điện thoại<input name="phone" defaultValue={user.phone || ""} required className="mt-2 h-12 w-full rounded-xl border border-line bg-white/80 px-4" /></label>
                  <button className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white hover:bg-olive">Lưu thông tin</button>
                </form>
              )}
              {tab === "addresses" && !sectionLoading && !sectionError && (
                <div className="mt-6 grid gap-8 xl:grid-cols-[1fr_1fr]">
                  <div className="space-y-3">
                    {addresses.map((address, index) => (
                      <article key={`${address.phone}-${index}`} className="rounded-2xl border border-line bg-white/75 p-4 text-sm">
                        <p className="font-semibold">{address.recipientName} · {address.phone}</p>
                        <p className="mt-2 text-muted">{address.street}, {address.ward}, {address.district}, {address.province}</p>
                        {index === 0 && <span className="mt-3 inline-flex rounded-full bg-sand-100 px-3 py-1 text-[10px]">Địa chỉ mặc định</span>}
                      </article>
                    ))}
                    {!addresses.length && <p className="text-sm text-muted">Chưa lưu địa chỉ nhận hàng.</p>}
                  </div>
                  <form onSubmit={saveAddress} className="space-y-3 rounded-2xl border border-line bg-white/65 p-5">
                    <h3 className="font-serif text-xl">Thêm địa chỉ mặc định</h3>
                    {([
                      ["recipientName", "Người nhận"],
                      ["phone", "Số điện thoại"],
                      ["province", "Tỉnh / thành phố"],
                      ["district", "Quận / huyện"],
                      ["ward", "Phường / xã"],
                      ["street", "Địa chỉ cụ thể"],
                    ] as const).map(([field, label]) => (
                      <label key={field} className="block text-xs">{label}
                        <input required name={field} className="mt-1.5 h-10 w-full rounded-lg border border-line bg-white px-3 text-sm" />
                      </label>
                    ))}
                    <button className="rounded-full bg-ink px-5 py-2.5 text-sm text-white">Lưu địa chỉ</button>
                  </form>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </>
  );
};

AccountPage.getLayout = (page) => <StoreLayout>{page}</StoreLayout>;

export default AccountPage;
