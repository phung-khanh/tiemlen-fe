import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { FormEvent, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import commerceApi, { CartItem, ShippingAddress } from "../../api/commerceApi";
import type { NextPageWithLayout } from "../../components/layouts/types";
import StoreLayout from "../../components/layouts/StoreLayout";

const money = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value);

const emptyAddress: ShippingAddress = {
  recipientName: "", phone: "", province: "", district: "", ward: "", street: "",
};

const CheckoutPage: NextPageWithLayout = () => {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [cod, setCod] = useState<{ enabled: boolean; fee: number; freeShippingThreshold: number | null; maxOrderAmount: number | null; allowedProvinces: string[] } | null>(null);
  const [address, setAddress] = useState(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "vnpay" | "bank_qr">("cod");
  const [voucherCode, setVoucherCode] = useState("");
  const [qr, setQr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submissionInFlight = useRef(false);

  useEffect(() => {
    Promise.all([commerceApi.getCart(), commerceApi.getCodSettings(), commerceApi.getAddresses()])
      .then(([cart, settings, addresses]) => {
        setItems(cart.data);
        setCod(settings.data);
        if (!settings.data.enabled) setPaymentMethod("vnpay");
        if (addresses.data[0]) setAddress(addresses.data[0]);
      })
      .catch(() => toast.error("Vui lòng đăng nhập Google trước khi thanh toán."));
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const codAreas = cod?.allowedProvinces || [];
  const estimatedFee = paymentMethod === "cod" && cod?.enabled &&
    (!cod.freeShippingThreshold || subtotal < cod.freeShippingThreshold) ? cod.fee : 0;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionInFlight.current) return;
    submissionInFlight.current = true;
    setSubmitting(true);
    try {
      await commerceApi.saveAddress(address);
      const { data } = await commerceApi.createOrder({
        address,
        paymentMethod,
        voucherCode: voucherCode.trim() || undefined,
      });
      if (data.paymentUrl) {
        window.location.assign(data.paymentUrl);
        return;
      }
      if (data.qrImageUrl) {
        setQr(data.qrImageUrl);
        toast.success("Đơn hàng đã tạo. Vui lòng chuyển khoản và ghi đúng mã đơn.");
        return;
      }
      toast.success(`Đặt hàng thành công: ${data.order.orderNumber}`);
      await router.push("/account?tab=orders");
    } catch (error) {
      const message =
        typeof error === "object" && error !== null && "response" in error &&
        typeof error.response === "object" && error.response !== null &&
        "data" in error.response && typeof error.response.data === "object" &&
        error.response.data !== null && "message" in error.response.data
          ? String(error.response.data.message)
          : "Không thể tạo đơn hàng. Vui lòng thử lại.";
      toast.error(message);
    } finally {
      submissionInFlight.current = false;
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head><title>Thanh toán · Tiệm Len Của Ly</title></Head>
      <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_#e6d5c9_0,_transparent_42%),#f7f5ef] px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <Link href="/" className="font-serif text-xl font-semibold">Tiệm Len Của Ly</Link>
          <h1 className="mt-10 font-serif text-4xl">Thanh toán & giao hàng</h1>
          {qr ? (
            <section className="mt-8 max-w-lg rounded-3xl border border-white/70 bg-white/70 p-8 text-center shadow-xl backdrop-blur-2xl">
              <h2 className="font-serif text-2xl">Quét mã thanh toán</h2>
              <img src={qr} alt="Mã QR chuyển khoản" className="mx-auto mt-5 w-64 rounded-xl" />
              <p className="mt-4 text-sm leading-6 text-muted">Vui lòng giữ nguyên nội dung chuyển khoản gồm mã đơn hàng và hoàn tất trong 24 giờ. Nhân viên sẽ xác nhận thanh toán sau khi đối soát giao dịch.</p>
              <Link href="/account" className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-sm text-white">Theo dõi đơn hàng</Link>
            </section>
          ) : (
            <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
              <div className="space-y-6">
                <section className="rounded-3xl border border-white/70 bg-white/65 p-6 backdrop-blur-2xl sm:p-8">
                  <h2 className="font-serif text-2xl">Địa chỉ nhận hàng</h2>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {([
                      ["recipientName", "Người nhận"],
                      ["phone", "Số điện thoại"],
                      ["province", "Tỉnh / thành phố"],
                      ["district", "Quận / huyện"],
                      ["ward", "Phường / xã"],
                      ["street", "Địa chỉ cụ thể"],
                    ] as const).map(([field, label]) => (
                      <label key={field} className="text-sm">{label}
                        <input required value={address[field]} onChange={(event) => setAddress({ ...address, [field]: event.target.value })} className="mt-2 h-11 w-full rounded-xl border border-line bg-white/80 px-3" />
                      </label>
                    ))}
                  </div>
                </section>
                <section className="rounded-3xl border border-white/70 bg-white/65 p-6 backdrop-blur-2xl sm:p-8">
                  <h2 className="font-serif text-2xl">Phương thức thanh toán</h2>
                  <div className="mt-4 space-y-3">
                    {([
                      ...(cod?.enabled ? [["cod", `Thanh toán khi nhận hàng (COD)${cod.fee ? ` · phí ${money(cod.fee)}` : ""}`]] : []),
                      ["vnpay", "VNPay · thẻ / ngân hàng nội địa"],
                      ["bank_qr", "Chuyển khoản bằng mã QR"],
                    ] as string[][]).map(([value, label]) => (
                      <label key={value} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-white/70 p-4 text-sm">
                        <input type="radio" name="payment" value={value} checked={paymentMethod === value} onChange={() => setPaymentMethod(value as typeof paymentMethod)} />
                        {label}
                      </label>
                    ))}
                    {paymentMethod === "cod" && codAreas.length > 0 && <p className="text-xs text-muted">COD áp dụng tại: {codAreas.join(", ")}</p>}
                  </div>
                </section>
              </div>
              <aside className="h-fit rounded-3xl border border-white/70 bg-white/75 p-6 shadow-xl shadow-ink/5 backdrop-blur-2xl">
                <h2 className="font-serif text-2xl">Đơn hàng</h2>
                <div className="mt-4 max-h-48 space-y-3 overflow-auto">
                  {items.map((item) => <div key={item.productId} className="flex justify-between gap-3 text-sm"><span>{item.name} × {item.quantity}</span><span className="shrink-0">{money(item.price * item.quantity)}</span></div>)}
                </div>
                <label className="mt-5 block text-sm">Mã ưu đãi<input value={voucherCode} onChange={(event) => setVoucherCode(event.target.value)} placeholder="Nhập mã voucher" className="mt-2 h-11 w-full rounded-xl border border-line bg-white px-3" /></label>
                <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                  <div className="flex justify-between"><span>Tạm tính</span><span>{money(subtotal)}</span></div>
                  <div className="flex justify-between"><span>Phí COD dự kiến</span><span>{money(estimatedFee)}</span></div>
                  <p className="text-xs text-muted">Voucher và điều kiện giao hàng được xác nhận khi tạo đơn.</p>
                  <div className="flex justify-between pt-2 text-base font-semibold"><span>Thành tiền dự kiến</span><span>{money(subtotal + estimatedFee)}</span></div>
                </div>
                <button disabled={submitting || !items.length} className="mt-6 h-12 w-full rounded-full bg-ink text-sm font-semibold text-white hover:bg-olive disabled:opacity-50">{submitting ? "Đang tạo đơn..." : "Đặt hàng"}</button>
              </aside>
            </form>
          )}
        </div>
      </main>
    </>
  );
};

CheckoutPage.getLayout = (page) => <StoreLayout>{page}</StoreLayout>;

export default CheckoutPage;
