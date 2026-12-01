import { Bookmark, Heart, ShoppingBag, Star, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import commerceApi from "../../api/commerceApi";
import { TOKEN_STORAGE_KEY } from "../../lib/constants";
import type { Product } from "./types";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);

export default function ProductDetailsModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const [reviewSummary, setReviewSummary] = useState<{
    averageRating: number;
    reviewCount: number;
    reviews: Array<{ id: string; rating: number; comment: string; customerName: string | null; createdAt: string }>;
  } | null>(null);
  const [rating, setRating] = useState(10);
  const [comment, setComment] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const [personalState, setPersonalState] = useState({
    favorites: false,
    saved: false,
  });
  const [personalLoading, setPersonalLoading] = useState(false);
  const [updatingPersonalList, setUpdatingPersonalList] = useState<
    "favorites" | "saved" | null
  >(null);
  const addToCartInFlight = useRef(false);

  useEffect(() => {
    let active = true;
    const loadPersonalState = async () => {
      setPersonalState({ favorites: false, saved: false });
      if (!window.localStorage.getItem(TOKEN_STORAGE_KEY)) {
        setPersonalState({ favorites: false, saved: false });
        setPersonalLoading(false);
        return;
      }

      setPersonalLoading(true);
      try {
        const [favorites, saved] = await Promise.all([
          commerceApi.getPersonalProducts("favorites"),
          commerceApi.getPersonalProducts("saved"),
        ]);
        if (!active) return;
        setPersonalState({
          favorites: favorites.data.some((item) => item.id === product.id),
          saved: saved.data.some((item) => item.id === product.id),
        });
      } catch {
        if (active) toast.error("Không thể tải trạng thái yêu thích.");
      } finally {
        if (active) setPersonalLoading(false);
      }
    };

    void loadPersonalState();
    window.addEventListener("store-auth-changed", loadPersonalState);
    return () => {
      active = false;
      window.removeEventListener("store-auth-changed", loadPersonalState);
    };
  }, [product.id]);

  useEffect(() => {
    commerceApi
      .getReviews(product.id)
      .then(({ data }) => setReviewSummary(data))
      .catch(() => setReviewSummary({ averageRating: 0, reviewCount: 0, reviews: [] }));
  }, [product.id]);

  const updatePersonalList = async (kind: "favorites" | "saved") => {
    if (!window.localStorage.getItem(TOKEN_STORAGE_KEY)) {
      toast.error("Vui lòng đăng nhập để lưu sản phẩm.");
      return;
    }
    if (updatingPersonalList) return;
    setUpdatingPersonalList(kind);
    try {
      const { data } = await commerceApi.togglePersonalProduct(kind, product.id);
      setPersonalState((current) => ({ ...current, [kind]: data.saved }));
      toast.success(data.saved ? "Đã lưu sản phẩm." : "Đã bỏ khỏi danh sách.");
    } catch {
      toast.error("Không thể cập nhật danh sách.");
    } finally {
      setUpdatingPersonalList(null);
    }
  };

  const addToCart = async () => {
    if (addToCartInFlight.current) return;
    if (!window.localStorage.getItem(TOKEN_STORAGE_KEY)) {
      toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng.");
      return;
    }
    addToCartInFlight.current = true;
    setAddingToCart(true);
    try {
      const { data } = await commerceApi.getCart();
      const quantity = (data.find((item) => item.productId === product.id)?.quantity || 0) + 1;
      await commerceApi.setCartItem(product.id, quantity);
      window.dispatchEvent(new Event("store-cart-changed"));
      toast.success("Đã thêm vào giỏ hàng.");
    } catch {
      toast.error("Sản phẩm đã hết hàng hoặc chưa thể thêm.");
    } finally {
      addToCartInFlight.current = false;
      setAddingToCart(false);
    }
  };

  const submitReview = async () => {
    try {
      await commerceApi.createReview(product.id, { rating, comment });
      toast.success("Cảm ơn bạn đã đánh giá!");
      const { data } = await commerceApi.getReviews(product.id);
      setReviewSummary(data);
      setComment("");
    } catch {
      toast.error("Đánh giá cần đăng nhập và có đơn hàng đã giao.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-details-title"
        className="relative grid max-h-[92vh] w-full max-w-4xl overflow-auto rounded-3xl bg-sand-50 shadow-2xl md:grid-cols-2"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chi tiết sản phẩm"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm"
        >
          <X size={18} />
        </button>
        <div className="min-h-72 bg-sand-100">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full min-h-72 w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-72 items-center justify-center font-serif text-7xl text-olive/40">
              Len
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">
            {product.category || "Đồ len thủ công"}
          </p>
          <h2
            id="product-details-title"
            className="mt-3 font-serif text-3xl leading-tight text-ink"
          >
            {product.name}
          </h2>
          <p className="mt-4 text-sm leading-6 text-muted">
            {product.description || "Một món đồ len được làm thủ công tỉ mỉ."}
          </p>
          <p className="mt-6 font-semibold text-ink">{formatPrice(product.price)}</p>
          <p className="mt-2 text-sm text-muted">
            {product.stockQuantity > 0
              ? `Còn ${product.stockQuantity} sản phẩm`
              : "Tạm hết hàng"}
          </p>
          <p className="mt-7 border-t border-line pt-4 text-xs leading-5 text-muted">
            Mỗi sản phẩm được hoàn thiện thủ công. Số lượng tồn kho được cập
            nhật thường xuyên.
          </p>
          <div className="mt-5 grid grid-cols-3 gap-2">
            <button type="button" disabled={!product.stockQuantity || addingToCart} onClick={() => void addToCart()} className="col-span-1 inline-flex items-center justify-center gap-2 rounded-full bg-ink px-3 py-3 text-xs font-semibold text-white hover:bg-olive disabled:opacity-50">
              <ShoppingBag size={15} /> {addingToCart ? "Đang thêm..." : "Mua"}
            </button>
            <button
              type="button"
              onClick={() => void updatePersonalList("favorites")}
              disabled={personalLoading || updatingPersonalList !== null}
              aria-label={personalState.favorites ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
              aria-pressed={personalState.favorites}
              className={`inline-flex items-center justify-center gap-1 rounded-full border px-2 py-3 text-xs transition disabled:opacity-50 ${personalState.favorites ? "border-clay bg-clay/10 text-clay" : "border-line hover:bg-white"}`}
            >
              <Heart size={15} fill={personalState.favorites ? "currentColor" : "none"} />
              {personalState.favorites ? "Đã thích" : "Yêu thích"}
            </button>
            <button
              type="button"
              onClick={() => void updatePersonalList("saved")}
              disabled={personalLoading || updatingPersonalList !== null}
              aria-label={personalState.saved ? "Bỏ khỏi danh sách để dành" : "Để dành mua sau"}
              aria-pressed={personalState.saved}
              className={`inline-flex items-center justify-center gap-1 rounded-full border px-2 py-3 text-xs transition disabled:opacity-50 ${personalState.saved ? "border-olive bg-olive/10 text-olive" : "border-line hover:bg-white"}`}
            >
              <Bookmark size={15} fill={personalState.saved ? "currentColor" : "none"} />
              {personalState.saved ? "Đã lưu" : "Để dành"}
            </button>
          </div>
          <section className="mt-7 border-t border-line pt-5">
            <h3 className="flex items-center gap-2 font-serif text-xl">
              <Star size={17} className="fill-clay text-clay" />
              {reviewSummary?.averageRating.toFixed(1) || "0.0"}/10
              <span className="text-sm font-sans text-muted">({reviewSummary?.reviewCount || 0} đánh giá)</span>
            </h3>
            <div className="mt-3 space-y-3">
              {reviewSummary?.reviews.slice(0, 3).map((review) => (
                <article key={review.id} className="rounded-xl bg-white p-3 text-xs">
                  <p className="font-semibold">{review.customerName || "Khách hàng"} · {review.rating}/10</p>
                  {review.comment && <p className="mt-1 text-muted">{review.comment}</p>}
                </article>
              ))}
            </div>
            <label className="mt-4 block text-xs text-muted">Đánh giá: {rating}/10
              <input type="range" min="1" max="10" value={rating} onChange={(event) => setRating(Number(event.target.value))} className="mt-2 w-full accent-olive" />
            </label>
            <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={2000} placeholder="Chia sẻ cảm nhận của bạn..." className="mt-3 min-h-20 w-full rounded-xl border border-line bg-white p-3 text-sm" />
            <button type="button" onClick={() => void submitReview()} className="mt-2 rounded-full border border-olive px-4 py-2 text-xs font-semibold text-olive hover:bg-olive hover:text-white">Gửi đánh giá</button>
            <p className="mt-2 text-[10px] text-muted">Chỉ khách đã nhận hàng mới có thể đánh giá.</p>
          </section>
        </div>
      </section>
    </div>
  );
}
