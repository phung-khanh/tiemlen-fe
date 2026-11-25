import { ArrowRight, Heart, PackageCheck, Sparkles } from "lucide-react";
import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import productApi from "../features/products/api";
import { Category } from "../features/products/types";
import type { NextPageWithLayout } from "../components/layouts/types";
import StoreLayout from "../components/layouts/StoreLayout";

const Home: NextPageWithLayout = () => {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    productApi
      .listCategories()
      .then(({ data }) => setCategories(data))
      .catch((error: unknown) =>
        console.error("Could not load product categories:", error),
      );
  }, []);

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
                  Khám phá theo danh mục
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
                  Bắt đầu từ điều bạn thích
                </p>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                  Khám phá theo danh mục
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
                  Chọn một nhóm sản phẩm để tìm món đồ phù hợp — hoặc xem toàn
                  bộ bộ sưu tập.
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition hover:bg-olive"
              >
                Xem tất cả sản phẩm <ArrowRight size={16} />
              </Link>
            </div>

            {categories.length > 0 ? (
              <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {categories.slice(0, 4).map((category, index) => (
                  <Link
                    key={category.id}
                    href={`/products?category=${encodeURIComponent(category.name)}`}
                    className="group rounded-3xl border border-line bg-white p-5 transition hover:-translate-y-1 hover:border-olive/40 hover:shadow-lg"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand-100 font-serif text-lg text-olive transition group-hover:bg-olive group-hover:text-white">
                      0{index + 1}
                    </span>
                    <h3 className="mt-5 font-serif text-xl font-medium">
                      {category.name}
                    </h3>
                    <p className="mt-2 min-h-10 text-sm leading-5 text-muted">
                      {category.description || "Những món đồ len làm thủ công tỉ mỉ."}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-olive">
                      Khám phá <ArrowRight size={14} />
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-7 rounded-3xl border border-line bg-white p-6 text-sm text-muted">
                Đang cập nhật các danh mục sản phẩm. Bạn vẫn có thể xem toàn bộ
                bộ sưu tập.
              </div>
            )}

            {categories.length > 4 && (
              <Link
                href="/products"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-clay"
              >
                Còn {categories.length - 4} danh mục khác
                <ArrowRight size={15} />
              </Link>
            )}
          </section>

          <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
            <div className="grid gap-4 md:grid-cols-3">
              {[
                ["Dễ chọn", "Khám phá bộ sưu tập theo từng danh mục riêng."],
                ["Làm thủ công", "Mỗi món đồ được đan móc riêng tại Việt Nam."],
                [
                  "Đồng hành cùng bạn",
                  "Lưu món yêu thích và theo dõi đơn hàng trong tài khoản.",
                ],
              ].map(([title, description], index) => (
                <article
                  key={title}
                  className={`relative overflow-hidden rounded-3xl border border-white/60 p-6 shadow-lg backdrop-blur-xl ${index === 1 ? "bg-olive text-white" : "bg-white/65 text-ink"}`}
                >
                  <span className="absolute -right-7 -top-8 h-28 w-28 rounded-full border border-current/10" />
                  <span className="inline-flex items-center justify-center rounded-full bg-current/10 p-2">
                    {index === 0 ? (
                      <Sparkles size={16} />
                    ) : index === 1 ? (
                      <Heart size={16} />
                    ) : (
                      <PackageCheck size={16} />
                    )}
                  </span>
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
                href="/products"
                className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-olive hover:text-clay"
              >
                Tìm món đồ của bạn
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
