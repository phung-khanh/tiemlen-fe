import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { CheckCircle2, LocateFixed, Tag, X } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import commerceApi, { CartItem, ShippingAddress } from "../../api/commerceApi";
import type { NextPageWithLayout } from "../../components/layouts/types";
import StoreLayout from "../../components/layouts/StoreLayout";
import { checkoutAddressSchema } from "../../lib/validation/schemas";

const money = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value);

const emptyAddress: ShippingAddress = {
  recipientName: "", phone: "", province: "", district: "", ward: "", street: "",
};

const getApiErrorMessage = (
  error: unknown,
  fallback = "Không thể áp dụng mã ưu đãi. Vui lòng kiểm tra lại.",
) => {
  const message =
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "data" in error.response &&
    typeof error.response.data === "object" &&
    error.response.data !== null &&
    "message" in error.response.data
      ? String(error.response.data.message)
      : "";
  const localizedMessages: Record<string, string> = {
    "Voucher code format is invalid.": "Định dạng mã ưu đãi không hợp lệ.",
    "Voucher is invalid or expired.": "Mã ưu đãi không hợp lệ hoặc đã hết hạn.",
    "Order subtotal does not meet the voucher minimum.": "Đơn hàng chưa đạt giá trị tối thiểu của mã ưu đãi.",
    "Voucher usage limit has been reached.": "Mã ưu đãi đã hết lượt sử dụng.",
  };
  return localizedMessages[message] || message || fallback;
};

const CheckoutPage: NextPageWithLayout = () => {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [cod, setCod] = useState<{ enabled: boolean; fee: number; freeShippingThreshold: number | null; maxOrderAmount: number | null; allowedProvinces: string[] } | null>(null);
  const [address, setAddress] = useState(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "vnpay" | "bank_qr">("cod");
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherPreview, setVoucherPreview] = useState<{
    code: string;
    subtotal: number;
    discountAmount: number;
  } | null>(null);
  const [voucherError, setVoucherError] = useState("");
  const [applyingVoucher, setApplyingVoucher] = useState(false);
  const [qr, setQr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const submissionInFlight = useRef(false);

  useEffect(() => {
    Promise.all([commerceApi.getCart(), commerceApi.getCodSettings(), commerceApi.getAddresses()])
      .then(([cart, settings, addresses]) => {
        setItems(cart.data);
        setCod(settings.data);
        if (!settings.data.enabled) setPaymentMethod("vnpay");
        if (addresses.data[0]) setAddress(addresses.data[0]);
      })
      .catch(() => toast.error("Vui lòng đăng nhập trước khi thanh toán."));
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const codAreas = cod?.allowedProvinces || [];
  const discountedSubtotal = subtotal - (voucherPreview?.discountAmount || 0);
  const estimatedFee =
    paymentMethod === "cod" &&
    cod?.enabled &&
    (cod.freeShippingThreshold === null ||
      discountedSubtotal < cod.freeShippingThreshold)
      ? cod.fee
      : 0;
  const estimatedTotal = discountedSubtotal + estimatedFee;

  const fillAddressFromCurrentLocation = async () => {
    if (!navigator.geolocation) {
      toast.error("Thiết bị hoặc trình duyệt chưa hỗ trợ định vị.");
      return;
    }

    setLocating(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 12_000,
          maximumAge: 60_000,
        });
      });
      const url = new URL("https://photon.komoot.io/reverse");
      url.searchParams.set("lat", String(position.coords.latitude));
      url.searchParams.set("lon", String(position.coords.longitude));
      url.searchParams.set("lang", "vi");
      url.searchParams.set("limit", "1");
      const response = await fetch(url);
      if (!response.ok) throw new Error("Reverse geocoding request failed.");
      const result = (await response.json()) as {
        features?: Array<{ properties?: Record<string, unknown> }>;
      };
      const place = result.features?.[0]?.properties;
      if (!place) throw new Error("No address found for these coordinates.");

      const value = (...keys: string[]) => {
        for (const key of keys) {
          const candidate = place[key];
          if (typeof candidate === "string" && candidate.trim()) {
            return candidate.trim();
          }
        }
        return "";
      };
      const street = [value("housenumber"), value("street", "name")]
        .filter(Boolean)
        .join(" ");
      setAddress((current) => ({
        ...current,
        province: value("state", "city") || current.province,
        district: value("county", "city") || current.district,
        ward: value("district", "suburb", "locality") || current.ward,
        street: street || current.street,
      }));
      toast.success("Đã điền địa chỉ gần vị trí hiện tại. Vui lòng kiểm tra lại.");
    } catch (error) {
      const locationErrorCode =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        typeof error.code === "number"
          ? error.code
          : null;
      const message =
        locationErrorCode !== null
          ? locationErrorCode === 1
            ? "Bạn chưa cấp quyền truy cập vị trí."
            : "Không thể xác định vị trí lúc này."
          : "Không thể tìm địa chỉ gần vị trí này. Bạn có thể nhập thủ công.";
      toast.error(message);
    } finally {
      setLocating(false);
    }
  };

  const applyVoucher = async () => {
    const code = voucherCode.trim().toUpperCase();
    if (!code) {
      setVoucherPreview(null);
      setVoucherError("Vui lòng nhập mã ưu đãi.");
      return;
    }

    setApplyingVoucher(true);
    setVoucherError("");
    try {
      const { data } = await commerceApi.validateVoucher(code);
      setVoucherCode(data.code);
      setVoucherPreview(data);
      toast.success("Mã ưu đãi đã được áp dụng.");
    } catch (error) {
      setVoucherPreview(null);
      setVoucherError(getApiErrorMessage(error));
    } finally {
      setApplyingVoucher(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionInFlight.current) return;
    if (voucherCode.trim() && !voucherPreview) {
      setVoucherError("Hãy xác nhận mã ưu đãi trước khi đặt hàng.");
      return;
    }
    let validatedAddress: ShippingAddress;
    try {
      validatedAddress = await checkoutAddressSchema.validate(address, {
        abortEarly: false,
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message.split("\n")[0]
          : "Vui lòng kiểm tra lại địa chỉ nhận hàng.",
      );
      return;
    }
    submissionInFlight.current = true;
    setSubmitting(true);
    try {
      await commerceApi.saveAddress(validatedAddress);
      const { data } = await commerceApi.createOrder({
        address: validatedAddress,
        paymentMethod,
        voucherCode: voucherPreview?.code,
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
      toast.error(
        getApiErrorMessage(error, "Không thể tạo đơn hàng. Vui lòng thử lại."),
      );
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
                        <input
                          required
                          maxLength={field === "street" ? 300 : 100}
                          type={field === "phone" ? "tel" : "text"}
                          inputMode={field === "phone" ? "tel" : undefined}
                          pattern={field === "phone" ? "[+]?[0-9 ()-]{8,20}" : undefined}
                          value={address[field]}
                          onChange={(event) => setAddress({ ...address, [field]: event.target.value })}
                          className="mt-2 h-11 w-full rounded-xl border border-line bg-white/80 px-3"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="mt-5 rounded-2xl bg-sand-50 p-4">
                    <button
                      type="button"
                      onClick={() => void fillAddressFromCurrentLocation()}
                      disabled={locating}
                      className="inline-flex items-center gap-2 rounded-full border border-olive px-4 py-2.5 text-sm font-medium text-olive transition hover:bg-olive hover:text-white disabled:opacity-50"
                    >
                      <LocateFixed size={16} />
                      {locating ? "Đang xác định vị trí..." : "Dùng vị trí hiện tại"}
                    </button>
                    <p className="mt-2 text-xs leading-5 text-muted">
                      Trình duyệt sẽ yêu cầu quyền vị trí. Địa chỉ bản đồ chỉ là gợi ý;
                      tọa độ được gửi đến dịch vụ Photon để tìm địa chỉ. Vui lòng kiểm
                      tra trước khi đặt hàng.
                    </p>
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
                <div className="mt-5">
                  <label htmlFor="voucher-code" className="block text-sm">Mã ưu đãi</label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="voucher-code"
                      value={voucherCode}
                      onChange={(event) => {
                        setVoucherCode(event.target.value.toUpperCase());
                        setVoucherPreview(null);
                        setVoucherError("");
                      }}
                      maxLength={32}
                      pattern="[A-Za-z0-9][A-Za-z0-9_-]{2,31}"
                      title="Mã gồm 3–32 ký tự: chữ, số, gạch ngang hoặc gạch dưới."
                      placeholder="Nhập mã voucher"
                      aria-describedby={voucherError ? "voucher-error" : undefined}
                      className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => void applyVoucher()}
                      disabled={applyingVoucher}
                      className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-olive px-4 text-sm font-medium text-white hover:bg-ink disabled:opacity-50"
                    >
                      <Tag size={15} />
                      {applyingVoucher ? "Đang kiểm tra" : "Áp dụng"}
                    </button>
                  </div>
                  {voucherError && (
                    <p id="voucher-error" className="mt-2 text-xs text-rose-700" role="alert">
                      {voucherError}
                    </p>
                  )}
                  {voucherPreview && (
                    <div className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900" role="status">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                        <div className="text-xs">
                          <p className="font-semibold">{voucherPreview.code} đã được áp dụng</p>
                          <p className="mt-1">Tiết kiệm {money(voucherPreview.discountAmount)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Bỏ mã ưu đãi"
                        onClick={() => {
                          setVoucherCode("");
                          setVoucherPreview(null);
                          setVoucherError("");
                        }}
                        className="rounded-full p-1 hover:bg-emerald-100"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}
                </div>
                <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                  <div className="flex justify-between"><span>Tạm tính</span><span>{money(subtotal)}</span></div>
                  {voucherPreview && (
                    <div className="flex justify-between text-emerald-800">
                      <span>Ưu đãi · {voucherPreview.code}</span>
                      <span>−{money(voucherPreview.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between"><span>Phí giao hàng dự kiến</span><span>{money(estimatedFee)}</span></div>
                  {!voucherPreview && <p className="text-xs text-muted">Áp dụng mã để xem số tiền được giảm trước khi đặt hàng.</p>}
                  <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><span>Thành tiền dự kiến</span><span>{money(estimatedTotal)}</span></div>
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
