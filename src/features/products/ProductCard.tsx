import { Package } from "lucide-react";
import type { Product } from "./types";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);

export default function ProductCard({
  product,
  onSelect,
}: {
  product: Product;
  onSelect: (product: Product) => void;
}) {
  const isOutOfStock = product.stockQuantity === 0;

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`Xem chi tiết ${product.name}`}
      onClick={() => onSelect(product)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(product);
        }
      }}
      className="group cursor-pointer overflow-hidden rounded-3xl border border-line bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
    >
      <div className="relative aspect-[4/4.2] overflow-hidden bg-sand-100">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-sand-100 to-sand-200 text-olive/50">
            <Package size={52} strokeWidth={1.2} />
          </div>
        )}
        {product.isBestSeller && (
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-olive shadow-sm">
            Bán chạy
          </span>
        )}
        {isOutOfStock && (
          <span className="absolute inset-x-0 bottom-0 bg-ink/75 py-2 text-center text-xs font-medium text-white">
            Tạm hết hàng
          </span>
        )}
      </div>

      <div className="p-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="truncate text-[11px] font-semibold uppercase tracking-[0.13em] text-clay">
            {product.category || "Đồ len thủ công"}
          </span>
          <span className="shrink-0 text-[11px] text-muted">
            {product.stockQuantity > 0
              ? `Còn ${product.stockQuantity}`
              : "Hết hàng"}
          </span>
        </div>
        <h2 className="line-clamp-1 font-serif text-xl font-medium text-ink">
          {product.name}
        </h2>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
          {product.description || "Một món đồ len được làm thủ công tỉ mỉ."}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
          <span className="font-semibold text-ink">{formatPrice(product.price)}</span>
          <span className="text-xs font-medium text-olive transition group-hover:translate-x-0.5">
            Xem chi tiết →
          </span>
        </div>
      </div>
    </article>
  );
}
