import {
  BadgePercent,
  Boxes,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClipboardList,
  PackageCheck,
  Settings2,
  Shield,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/router";
import { FormEvent, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import authApi from "../../api/authApi";
import { Order } from "../../api/commerceApi";
import StaffLayout from "../../components/layouts/StaffLayout";
import staffApi, { CodSettings, StaffDashboard as DashboardData, Voucher } from "./api";
import InventoryDashboard from "./InventoryDashboard";

type Panel = "overview" | "inventory" | "orders" | "vouchers" | "settings" | "staff";

const money = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value);

const defaultMetrics: DashboardData = {
  ordersToday: 0, openOrders: 0, inTransit: 0, revenueToday: 0, lowStock: 0,
};

export default function StaffDashboard() {
  const router = useRouter();
  const [role, setRole] = useState<"admin" | "store_manager">("store_manager");
  const [panel, setPanel] = useState<Panel>("overview");
  const [metrics, setMetrics] = useState(defaultMetrics);
  const [orders, setOrders] = useState<Order[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [cod, setCod] = useState<CodSettings>({
    enabled: true, fee: 0, freeShippingThreshold: null, maxOrderAmount: null, allowedProvinces: [],
  });
  const [users, setUsers] = useState<Array<{ id: string; email: string; username: string; role: string; fullName: string | null }>>([]);
  const [trackingNumbers, setTrackingNumbers] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const { data: user } = await authApi.getMe();
      if (user.role !== "admin" && user.role !== "store_manager") {
        await router.replace("/account");
        return;
      }
      setRole(user.role);
      const [dashboard, orderList, voucherList, codSettings] = await Promise.all([
        staffApi.dashboard(), staffApi.orders(), staffApi.vouchers(), staffApi.codSettings(),
      ]);
      setMetrics(dashboard.data);
      setOrders(orderList.data);
      setVouchers(voucherList.data);
      setCod({ ...codSettings.data, allowedProvinces: codSettings.data.allowedProvinces || [] });
      if (user.role === "admin") {
        const { data } = await staffApi.users();
        setUsers(data);
      }
    } catch {
      await router.replace("/auth/sign-in");
    }
  }, [router]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  const menu: Array<{ id: Panel; label: string; icon: typeof Boxes; adminOnly?: boolean }> = [
    { id: "overview", label: "Tổng quan", icon: ChartNoAxesCombined },
    { id: "inventory", label: "Sản phẩm & kho", icon: Boxes },
    { id: "orders", label: "Đơn hàng & giao vận", icon: ClipboardList },
    { id: "vouchers", label: "Voucher", icon: BadgePercent },
    { id: "settings", label: "Cấu hình COD", icon: Settings2, adminOnly: true },
    { id: "staff", label: "Phân quyền", icon: Shield, adminOnly: true },
  ];

  const updateOrder = async (order: Order, status: string) => {
    try {
      await staffApi.updateOrder(order.id, { status });
      await load();
      toast.success("Đã cập nhật trạng thái đơn.");
    } catch {
      toast.error("Không thể cập nhật đơn hàng.");
    }
  };

  const createVoucher = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await staffApi.createVoucher({
        code: String(form.get("code") || ""),
        discountType: form.get("type") === "percent" ? "percent" : "fixed",
        discountValue: Number(form.get("value")),
        minimumSubtotal: Number(form.get("minimum") || 0),
        usageLimit: Number(form.get("limit")) || undefined,
      });
      formElement.reset();
      await load();
      toast.success("Đã tạo voucher.");
    } catch {
      toast.error("Mã voucher không hợp lệ hoặc đã tồn tại.");
    }
  };

  const saveCod = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const updated = {
        enabled: form.get("enabled") === "on",
        fee: Number(form.get("fee") || 0),
        freeShippingThreshold: Number(form.get("threshold")) || null,
        maxOrderAmount: Number(form.get("max")) || null,
        allowedProvinces: String(form.get("provinces") || "").split(",").map((name) => name.trim()).filter(Boolean),
      };
      await staffApi.updateCod(updated);
      setCod(updated);
      toast.success("Đã cập nhật chính sách COD.");
    } catch {
      toast.error("Không thể cập nhật chính sách COD.");
    }
  };

  const updateRole = async (id: string, newRole: string) => {
    try {
      await staffApi.setUserRole(id, newRole);
      await load();
      toast.success("Đã cập nhật quyền tài khoản.");
    } catch {
      toast.error("Không thể cập nhật quyền.");
    }
  };

  return (
    <StaffLayout role={role}>
      <aside className="border-b border-white/60 bg-white/45 p-5 backdrop-blur-2xl lg:min-h-screen lg:border-b-0 lg:border-r">
        <Link href="/" className="font-serif text-xl font-semibold">Tiệm Len Của Ly</Link>
        <div className="mt-2 text-[10px] font-semibold uppercase tracking-[.18em] text-olive">{role === "admin" ? "Admin console" : "Store manager"}</div>
        <nav className="mt-8 flex gap-2 overflow-auto lg:flex-col">
          {menu.filter((item) => !item.adminOnly || role === "admin").map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setPanel(id)} className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm ${panel === id ? "bg-olive text-white" : "text-muted hover:bg-white/70 hover:text-ink"}`}><Icon size={17} />{label}</button>
          ))}
          <Link href="/account" className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted hover:bg-white/70"><Users size={17} />Tài khoản khách hàng</Link>
        </nav>
      </aside>
      <main className="min-w-0 p-4 sm:p-8 lg:p-10">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-clay">Bảng điều khiển cửa hàng</p><h1 className="mt-2 font-serif text-4xl">{menu.find((item) => item.id === panel)?.label}</h1></div>
          <button onClick={() => void load()} className="rounded-full border border-white/80 bg-white/60 px-4 py-2 text-sm backdrop-blur-xl">Làm mới</button>
        </header>
        {panel === "overview" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {[
                ["Đơn hàng hôm nay", metrics.ordersToday, ClipboardList],
                ["Đơn đang xử lý", metrics.openOrders, PackageCheck],
                ["Đang giao", metrics.inTransit, Boxes],
                ["Doanh thu đã thu", money(metrics.revenueToday), CircleDollarSign],
                ["Sắp hết hàng", metrics.lowStock, BadgePercent],
              ].map(([label, value, Icon]) => {
                const MetricIcon = Icon as typeof Boxes;
                return <article key={String(label)} className="rounded-3xl border border-white/70 bg-white/55 p-5 shadow-lg shadow-ink/5 backdrop-blur-2xl"><MetricIcon size={19} className="text-olive" /><p className="mt-5 text-xs text-muted">{String(label)}</p><p className="mt-1 font-serif text-3xl">{String(value)}</p></article>;
              })}
            </div>
            <section className="mt-8 rounded-3xl border border-white/70 bg-white/60 p-6 backdrop-blur-2xl"><h2 className="font-serif text-2xl">Đơn hàng gần đây</h2><p className="mt-2 text-sm text-muted">Cập nhật trạng thái xử lý, thanh toán và mã vận đơn trong mục Đơn hàng & giao vận.</p><button onClick={() => setPanel("orders")} className="mt-4 rounded-full bg-ink px-5 py-2.5 text-sm text-white">Quản lý đơn hàng</button></section>
          </>
        )}
        {panel === "inventory" && <InventoryDashboard />}
        {panel === "orders" && (
          <div className="space-y-4">
            {orders.map((order) => (
              <article key={order.id} className="rounded-3xl border border-white/70 bg-white/70 p-5 shadow-lg shadow-ink/5 backdrop-blur-2xl">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div><p className="font-semibold">{order.orderNumber}</p><p className="mt-1 text-xs text-muted">{order.shippingAddress?.recipientName} · {order.shippingAddress?.phone} · {order.shippingAddress?.province}</p><p className="mt-2 text-xs text-muted">{order.items?.map((item) => `${item.name} × ${item.quantity}`).join(" · ")}</p></div>
                  <div className="text-right"><p className="font-semibold">{money(Number(order.total))}</p><p className="mt-1 text-xs text-muted">{order.paymentMethod} / {order.paymentStatus}</p></div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
                  <select value={order.status} onChange={(event) => void updateOrder(order, event.target.value)} className="h-10 rounded-xl border border-line bg-white px-3 text-sm">
                    {["confirmed", "processing", "shipped", "delivered", "cancelled"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
                  </select>
                  {order.trackingNumber && <span className="text-xs text-muted">Vận đơn: {order.trackingNumber}</span>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    value={trackingNumbers[order.id] ?? order.trackingNumber ?? ""}
                    onChange={(event) => setTrackingNumbers({ ...trackingNumbers, [order.id]: event.target.value })}
                    placeholder="Mã vận đơn"
                    className="h-10 min-w-48 rounded-xl border border-line bg-white px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => void staffApi.updateOrder(order.id, { trackingNumber: trackingNumbers[order.id] || "" }).then(load)}
                    className="rounded-full border border-line px-4 py-2 text-xs"
                  >Lưu mã vận đơn</button>
                  {order.paymentMethod !== "vnpay" && order.paymentStatus === "pending" && order.status !== "cancelled" && (
                    <button
                      type="button"
                      onClick={() => void staffApi.updateOrder(order.id, { paymentStatus: "paid" }).then(load).catch(() => toast.error("Không thể xác nhận thanh toán."))}
                      className="rounded-full bg-olive px-4 py-2 text-xs text-white"
                    >Xác nhận đã nhận tiền</button>
                  )}
                </div>
              </article>
            ))}
            {!orders.length && <p className="rounded-2xl bg-white/60 p-8 text-sm text-muted">Chưa có đơn hàng.</p>}
          </div>
        )}
        {panel === "vouchers" && (
          <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
            <form onSubmit={createVoucher} className="h-fit space-y-4 rounded-3xl border border-white/70 bg-white/65 p-6 backdrop-blur-2xl">
              <h2 className="font-serif text-2xl">Tạo voucher</h2>
              <label className="block text-sm">Mã<input required name="code" className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3" /></label>
              <label className="block text-sm">Loại<select name="type" className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3"><option value="percent">Phần trăm</option><option value="fixed">Số tiền VND</option></select></label>
              <label className="block text-sm">Giá trị<input required type="number" min="1" name="value" className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3" /></label>
              <label className="block text-sm">Đơn tối thiểu<input type="number" min="0" name="minimum" defaultValue="0" className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3" /></label>
              <label className="block text-sm">Giới hạn lượt dùng<input type="number" min="1" name="limit" className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3" /></label>
              <button className="w-full rounded-full bg-ink px-5 py-3 text-sm text-white">Tạo mã ưu đãi</button>
            </form>
            <div className="space-y-3">{vouchers.map((voucher) => <article key={voucher.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white/65 p-5"><div><p className="font-semibold">{voucher.code}</p><p className="mt-1 text-xs text-muted">{voucher.discountType === "percent" ? `${voucher.discountValue}%` : money(Number(voucher.discountValue))} · {voucher.usedCount}/{voucher.usageLimit || "∞"} lượt</p></div><button onClick={() => void staffApi.setVoucherActive(voucher.id, !voucher.isActive).then(load)} className="rounded-full border border-line px-4 py-2 text-xs">{voucher.isActive ? "Đang bật · Tắt" : "Đã tắt · Bật"}</button></article>)}</div>
          </div>
        )}
        {panel === "settings" && role === "admin" && (
          <form key={JSON.stringify(cod)} onSubmit={saveCod} className="max-w-2xl space-y-5 rounded-3xl border border-white/70 bg-white/65 p-6 backdrop-blur-2xl">
            <label className="flex items-center gap-3"><input type="checkbox" name="enabled" defaultChecked={cod.enabled} className="accent-olive" />Cho phép thanh toán COD</label>
            <label className="block text-sm">Phụ phí COD<input name="fee" type="number" min="0" defaultValue={cod.fee} className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3" /></label>
            <label className="block text-sm">Miễn phí giao hàng từ<input name="threshold" type="number" min="0" defaultValue={cod.freeShippingThreshold || ""} className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3" /></label>
            <label className="block text-sm">Giới hạn giá trị đơn COD<input name="max" type="number" min="0" defaultValue={cod.maxOrderAmount || ""} className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3" /></label>
            <label className="block text-sm">Tỉnh / thành áp dụng (phân cách bằng dấu phẩy)<textarea name="provinces" defaultValue={cod.allowedProvinces.join(", ")} className="mt-2 min-h-24 w-full rounded-xl border border-line bg-white p-3" /></label>
            <button className="rounded-full bg-ink px-6 py-3 text-sm text-white">Lưu chính sách</button>
          </form>
        )}
        {panel === "staff" && role === "admin" && (
          <section className="overflow-x-auto rounded-3xl border border-white/70 bg-white/65 p-5 backdrop-blur-2xl">
            <h2 className="font-serif text-2xl">Tài khoản & quyền truy cập</h2>
            <table className="mt-5 w-full min-w-[600px] text-left text-sm"><thead><tr className="border-b border-line text-xs text-muted"><th className="p-3">Tài khoản</th><th className="p-3">Email</th><th className="p-3">Vai trò</th></tr></thead><tbody>{users.map((user) => <tr key={user.id} className="border-b border-line/70"><td className="p-3">{user.fullName || user.username}</td><td className="p-3">{user.email}</td><td className="p-3"><select value={user.role} onChange={(event) => void updateRole(user.id, event.target.value)} className="rounded-lg border border-line bg-white px-2 py-2"><option value="user">Khách hàng</option><option value="store_manager">Quản lý cửa hàng</option><option value="admin">Quản trị viên</option></select></td></tr>)}</tbody></table>
          </section>
        )}
      </main>
    </StaffLayout>
  );
}
