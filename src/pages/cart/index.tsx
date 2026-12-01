import { Minus, Plus, Trash2 } from "lucide-react";
import Head from "next/head";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import commerceApi, { CartItem } from "../../api/commerceApi";
import type { NextPageWithLayout } from "../../components/layouts/types";
import StoreLayout from "../../components/layouts/StoreLayout";

const money = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value);

const CartPage: NextPageWithLayout = () => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingItems, setPendingItems] = useState<Set<string>>(new Set());
  const inFlightItems = useRef(new Set<string>());

  const beginItemMutation = (productId: string) => {
    if (inFlightItems.current.has(productId)) return false;
    inFlightItems.current.add(productId);
    setPendingItems(new Set(inFlightItems.current));
    return true;
  };

  const finishItemMutation = (productId: string) => {
    inFlightItems.current.delete(productId);
    setPendingItems(new Set(inFlightItems.current));
  };

  const refresh = async () => {
    try {
      const { data } = await commerceApi.getCart();
      setItems(data);
    } catch {
      toast.error("Vui lòng đăng nhập để xem giỏ hàng.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { void Promise.resolve().then(refresh); }, []);

  const updateQuantity = async (item: CartItem, quantity: number) => {
    if (!beginItemMutation(item.productId)) return;
    try {
      const { data } = await commerceApi.setCartItem(item.productId, quantity);
      setItems(data);
      window.dispatchEvent(new Event("store-cart-changed"));
    } catch {
      toast.error("Số lượng vượt quá tồn kho.");
    } finally {
      finishItemMutation(item.productId);
    }
  };
  const remove = async (productId: string) => {
    if (!beginItemMutation(productId)) return;
    try {
      const { data } = await commerceApi.removeCartItem(productId);
      setItems(data);
      window.dispatchEvent(new Event("store-cart-changed"));
    } catch {
      toast.error("Không thể xóa sản phẩm.");
    } finally {
      finishItemMutation(productId);
    }
  };
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      <Head><title>Giỏ hàng · Tiệm Len Của Ly</title></Head>
      <main className="min-h-screen bg-sand-50 px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <Link href="/" className="font-serif text-xl font-semibold">Tiệm Len Của Ly</Link>
          <h1 className="mt-10 font-serif text-4xl">Giỏ hàng của bạn</h1>
          {loading ? <p className="mt-8 text-muted">Đang tải giỏ hàng...</p> : items.length ? (
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
              <div className="space-y-4">
                {items.map((item) => {
                  const itemPending = pendingItems.has(item.productId);
                  return (
                  <article key={item.productId} className="flex gap-4 rounded-3xl border border-line bg-white p-4 sm:p-5">
                    {item.image && <img src={item.image} alt={item.name} className="h-24 w-24 rounded-2xl object-cover sm:h-32 sm:w-32" />}
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex justify-between gap-3"><h2 className="font-serif text-xl">{item.name}</h2><button type="button" disabled={itemPending} onClick={() => void remove(item.productId)} aria-label={`Xóa ${item.name}`} className="text-muted hover:text-clay disabled:opacity-50"><Trash2 size={17} /></button></div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center gap-3 rounded-full border border-line px-2 py-1"><button type="button" disabled={item.quantity <= 1 || itemPending} onClick={() => void updateQuantity(item, item.quantity - 1)} aria-label="Giảm số lượng"><Minus size={14} /></button><span className="text-sm">{item.quantity}</span><button type="button" disabled={item.quantity >= item.stockQuantity || itemPending} onClick={() => void updateQuantity(item, item.quantity + 1)} aria-label="Tăng số lượng"><Plus size={14} /></button></div>
                        <p className="font-semibold">{money(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  </article>
                  );
                })}
              </div>
              <aside className="h-fit rounded-3xl border border-line bg-white p-6">
                <h2 className="font-serif text-2xl">Tóm tắt đơn hàng</h2>
                <div className="mt-5 flex justify-between text-sm"><span>Tạm tính</span><span>{money(total)}</span></div>
                <p className="mt-2 text-xs leading-5 text-muted">Phí giao hàng và voucher được tính ở bước thanh toán.</p>
                <div className="my-5 border-t border-line" />
                <div className="flex justify-between font-semibold"><span>Tạm tính</span><span>{money(total)}</span></div>
                <Link href="/checkout" className="mt-6 flex h-12 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white hover:bg-olive">Tiến hành thanh toán</Link>
              </aside>
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-line bg-white p-10 text-center">
              <p className="font-serif text-2xl">Giỏ hàng đang trống</p>
              <Link href="/" className="mt-5 inline-flex rounded-full bg-ink px-6 py-3 text-sm text-white">Khám phá sản phẩm</Link>
            </div>
          )}
        </div>
      </main>
    </>
  );
};

CartPage.getLayout = (page) => <StoreLayout>{page}</StoreLayout>;

export default CartPage;
