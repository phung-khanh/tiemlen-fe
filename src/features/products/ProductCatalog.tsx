import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import productApi from "./api";
import ProductCard from "./ProductCard";
import ProductDetailsModal from "./ProductDetailsModal";
import type { Category, Product } from "./types";

const PAGE_SIZE = 12;

export default function ProductCatalog() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [categoryOverride, setCategoryOverride] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const activeCategory =
    categoryOverride ??
    (router.isReady && typeof router.query.category === "string"
      ? router.query.category
      : "");
  const requestKey = JSON.stringify([
    page,
    search,
    activeCategory,
    reloadKey,
  ]);
  const [loadResult, setLoadResult] = useState<{
    key: string;
    error: boolean;
  } | null>(null);
  const loading = loadResult?.key !== requestKey;
  const loadError = !loading && loadResult?.error;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    let active = true;
    productApi
      .listProducts({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        category: activeCategory || undefined,
      })
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.data);
        setTotal(data.total);
        setLoadResult({ key: requestKey, error: false });
      })
      .catch((error: unknown) => {
        console.error("Could not load products:", error);
        if (!active) return;
        setProducts([]);
        setLoadResult({ key: requestKey, error: true });
        toast.error("Không thể tải danh sách sản phẩm.");
      });

    return () => {
      active = false;
    };
  }, [activeCategory, page, reloadKey, requestKey, search]);

  useEffect(() => {
    productApi
      .listCategories()
      .then(({ data }) => setCategories(data))
      .catch((error: unknown) => {
        console.error("Could not load product categories:", error);
        toast.error("Không thể tải danh mục sản phẩm.");
      });
  }, []);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(searchText.trim() || activeCategory);

  const clearFilters = () => {
    setSearchText("");
    setSearch("");
    setCategoryOverride("");
    setPage(1);
    void router.replace("/products", undefined, { shallow: true });
  };

  return (
    <>
      <main className="min-h-screen bg-sand-50 px-5 py-10 text-ink sm:px-8 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <header className="mb-8 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
              Bộ sưu tập Tiệm Len Của Ly
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl">
              Tìm món đồ dành cho bạn
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted">
              Lọc theo danh mục hoặc tìm kiếm theo tên để khám phá bộ sưu tập
              một cách dễ dàng.
            </p>
          </header>

          <section
            aria-label="Tìm kiếm và lọc sản phẩm"
            className="mb-7 rounded-3xl border border-line bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(220px,280px)]">
              <label className="flex h-12 items-center gap-3 rounded-2xl border border-line bg-sand-50 px-4 text-muted transition focus-within:border-olive">
                <Search size={17} aria-hidden="true" />
                <input
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Tìm theo tên sản phẩm..."
                  aria-label="Tìm sản phẩm theo tên"
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
                />
              </label>
              <label className="flex h-12 items-center gap-3 rounded-2xl border border-line bg-sand-50 px-4 text-sm text-muted focus-within:border-olive">
                <span className="shrink-0">Danh mục</span>
                <select
                  value={activeCategory}
                  onChange={(event) => {
                    setCategoryOverride(event.target.value);
                    setPage(1);
                  }}
                  aria-label="Lọc theo danh mục"
                  className="min-w-0 flex-1 bg-transparent text-ink outline-none"
                >
                  <option value="">Tất cả danh mục</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p className="text-sm text-muted" aria-live="polite">
                {loading
                  ? "Đang tìm sản phẩm..."
                  : `${total} sản phẩm${activeCategory ? ` trong ${activeCategory}` : ""}`}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm font-medium text-olive hover:text-clay"
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          </section>

          {loading ? (
            <div
              aria-label="Đang tải sản phẩm"
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {Array.from({ length: 8 }, (_, index) => (
                <div
                  key={index}
                  className="aspect-[4/5.4] animate-pulse rounded-3xl bg-sand-100"
                />
              ))}
            </div>
          ) : loadError ? (
            <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
              <p className="font-serif text-2xl">Chưa thể tải sản phẩm</p>
              <p className="mt-2 text-sm text-muted">
                Vui lòng thử lại sau ít phút.
              </p>
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm text-white hover:bg-olive"
              >
                Thử lại
              </button>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={setSelectedProduct}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
              <p className="font-serif text-2xl">Chưa tìm thấy sản phẩm</p>
              <p className="mt-2 text-sm text-muted">
                Hãy thử từ khóa khác hoặc chọn một danh mục khác.
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-full border border-line px-5 py-2.5 text-sm hover:border-olive"
                >
                  Xem tất cả sản phẩm
                </button>
              )}
            </div>
          )}

          {!loading && !loadError && pageCount > 1 && (
            <nav
              aria-label="Phân trang sản phẩm"
              className="mt-10 flex items-center justify-center gap-5"
            >
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-full border border-line bg-white px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Trước
              </button>
              <span className="text-sm text-muted">
                Trang {page} / {pageCount}
              </span>
              <button
                type="button"
                disabled={page === pageCount}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-full border border-line bg-white px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Tiếp
              </button>
            </nav>
          )}
        </div>
      </main>
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}
