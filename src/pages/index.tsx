import {
  ArrowRight,
  Search,
} from "lucide-react";
import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import productApi from "../features/products/api";
import ProductCard from "../features/products/ProductCard";
import ProductDetailsModal from "../features/products/ProductDetailsModal";
import { Category, Product } from "../features/products/types";
import type { NextPageWithLayout } from "../components/layouts/types";
import StoreLayout from "../components/layouts/StoreLayout";

const PAGE_SIZE = 12;

const Home: NextPageWithLayout = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [searchText, setSearchText] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;
    productApi
      .listProducts({
        page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        category: activeCategory || undefined,
      })
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.data);
        setTotal(data.total);
      })
      .catch((error: unknown) => {
        console.error("Could not load products:", error);
        if (active) toast.error("Không thể tải danh sách sản phẩm.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, activeCategory]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    productApi
      .listCategories()
      .then(({ data }) => setCategories(data))
      .catch((error: unknown) => {
        console.error("Could not load product categories:", error);
      });
  }, []);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <Head>
        <title>Tiệm Len Của Ly | Đồ len thủ công</title>
        <meta
          name="description"
          content="Khám phá những món đồ len thủ công được làm tỉ mỉ tại Tiệm Len Của Ly."
        />
      </Head>

      <div className="min-h-screen bg-sand-50 text-ink">
        <main>
          <section className="mx-auto max-w-7xl px-5 pb-12 pt-7 sm:px-8 sm:pb-16 sm:pt-10">
            <div className="relative isolate min-h-[420px] overflow-hidden rounded-[2rem] bg-olive px-7 py-12 text-white sm:px-12 sm:py-16 lg:flex lg:items-center lg:px-20">
              <div className="absolute -right-20 -top-32 -z-10 h-[420px] w-[420px] rounded-full border border-white/10 sm:right-0" />
              <div className="absolute right-8 top-12 -z-10 h-64 w-64 rounded-full border border-white/15 sm:right-24 sm:top-16 sm:h-80 sm:w-80" />
              <div className="absolute right-24 top-28 -z-10 h-32 w-32 rounded-full bg-clay/80 blur-[1px] sm:right-44 sm:top-36 sm:h-44 sm:w-44" />
              <div className="absolute right-36 top-40 -z-10 h-16 w-16 rounded-full border-[10px] border-sand-100/70 sm:right-56 sm:top-52 sm:h-20 sm:w-20" />

              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-sand-100 sm:text-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-clay" />
                  Bộ sưu tập thủ công
                </span>
                <h1 className="mt-6 max-w-xl font-serif text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                  Dịu dàng từ
                  <span className="block italic text-sand-100">
                    từng mũi len.
                  </span>
                </h1>
                <p className="mt-5 max-w-md text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
                  Những món đồ nhỏ xinh được đan móc bằng sự kiên nhẫn, dành cho
                  những khoảnh khắc đáng yêu mỗi ngày.
                </p>
                <a
                  href="#shop"
                  className="mt-8 inline-flex items-center gap-3 rounded-full bg-sand-50 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-white"
                >
                  Xem sản phẩm
                  <ArrowRight size={16} />
                </a>
              </div>

              <div className="mt-12 flex items-center gap-4 text-xs text-white/60 lg:absolute lg:bottom-12 lg:right-16 lg:mt-0">
                <span className="h-px w-10 bg-white/40" />
                Mỗi sản phẩm là một phiên bản riêng
              </div>
            </div>
          </section>

          <section
            id="shop"
            className="mx-auto max-w-7xl scroll-mt-28 px-5 pb-20 sm:px-8"
          >
            <div className="flex flex-col gap-6 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
                  Chọn món bạn yêu
                </p>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                  Sản phẩm thủ công
                </h2>
              </div>
              <label className="flex h-12 w-full items-center gap-3 rounded-full border border-line bg-white px-4 text-muted transition focus-within:border-olive sm:max-w-xs">
                <Search size={17} />
                <input
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Tìm sản phẩm..."
                  aria-label="Tìm sản phẩm"
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
                />
              </label>
            </div>

            <div className="flex gap-2 overflow-x-auto py-6">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("");
                  setPage(1);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                  activeCategory
                    ? "border border-line bg-white text-muted hover:border-olive hover:text-ink"
                    : "bg-ink text-white"
                }`}
              >
                Tất cả
              </button>
              {categories.map((category) => (
                <button
                  type="button"
                  key={category.id}
                  onClick={() => {
                    setActiveCategory(category.name);
                    setPage(1);
                  }}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                    activeCategory === category.name
                      ? "bg-ink text-white"
                      : "border border-line bg-white text-muted hover:border-olive hover:text-ink"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }, (_, index) => (
                  <div
                    key={index}
                    className="aspect-[4/5.4] animate-pulse rounded-3xl bg-sand-100"
                  />
                ))}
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
              <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-20 text-center">
                <p className="font-serif text-2xl text-ink">
                  Chưa tìm thấy sản phẩm
                </p>
                <p className="mt-2 text-sm text-muted">
                  Thử một từ khóa khác hoặc chọn danh mục khác nhé.
                </p>
              </div>
            )}

            {pageCount > 1 && (
              <div className="mt-10 flex items-center justify-center gap-5">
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
              </div>
            )}

            <p className="mt-8 text-center text-xs text-muted">
              {total} sản phẩm · Được cập nhật thường xuyên
            </p>
          </section>

          <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
            <div className="grid gap-4 md:grid-cols-3">
              {[
                ["Ưu đãi đầu mùa", "Ưu đãi mới được cập nhật tại giỏ hàng."],
                ["Làm thủ công", "Mỗi món đồ được đan móc riêng tại Việt Nam."],
                [
                  "Giao hàng tận nơi",
                  "Theo dõi trạng thái giao hàng trong tài khoản.",
                ],
              ].map(([title, description], index) => (
                <article
                  key={title}
                  className={`relative overflow-hidden rounded-3xl border border-white/60 p-6 shadow-lg backdrop-blur-xl ${index === 1 ? "bg-olive text-white" : "bg-white/65 text-ink"}`}
                >
                  <span className="absolute -right-7 -top-8 h-28 w-28 rounded-full border border-current/10" />
                  <p className="text-[10px] font-semibold uppercase tracking-[.2em] opacity-70">
                    Tiệm Len Của Ly
                  </p>
                  <h3 className="mt-3 font-serif text-2xl">{title}</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 opacity-75">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section id="story" className="border-y border-line bg-white">
            <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto] md:items-center md:py-16">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
                  Làm chậm, thương lâu
                </p>
                <h2 className="mt-3 max-w-xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
                  Một chút ấm áp, đan bằng đôi tay.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
                  Tiệm Len Của Ly chọn những thiết kế gần gũi, dễ thương và biến
                  chúng thành món quà nhỏ mang dấu ấn riêng.
                </p>
              </div>
              <Link
                href="/staff"
                className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-olive hover:text-clay"
              >
                Quản lý cửa hàng
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        </main>

        <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} Tiệm Len Của Ly</span>
          <span>Đồ len thủ công, làm bằng sự tỉ mỉ.</span>
        </footer>
      </div>
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
};

Home.getLayout = (page) => (
  <StoreLayout
    announcement={
      <div className="bg-olive px-4 py-2 text-center text-[11px] font-medium tracking-[0.16em] text-white sm:text-xs">
        ĐỒ LEN THỦ CÔNG · ĐƯỢC LÀM TỈ MỈ TẠI VIỆT NAM
      </div>
    }
  >
    {page}
  </StoreLayout>
);

export default Home;
