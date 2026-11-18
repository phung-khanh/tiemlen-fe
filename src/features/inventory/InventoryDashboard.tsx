import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Boxes,
  Check,
  Clock3,
  LayoutDashboard,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import productApi from "../products/api";
import {
  InventoryMovement,
  InventorySummary,
  Product,
  ProductInput,
} from "../products/types";

const PAGE_SIZE = 20;

const initialForm = {
  name: "",
  sku: "",
  category: "",
  price: "",
  description: "",
  image: "",
  stockQuantity: "0",
  reorderThreshold: "3",
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);

const formatCount = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(value);

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "data" in error.response &&
    typeof error.response.data === "object" &&
    error.response.data !== null &&
    "message" in error.response.data &&
    typeof error.response.data.message === "string"
  ) {
    return error.response.data.message;
  }
  return "Vui lòng thử lại.";
};

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-olive focus:ring-2 focus:ring-olive/10";

export default function InventoryDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [summary, setSummary] = useState<InventorySummary>({
    productCount: 0,
    stockUnits: 0,
    lowStockCount: 0,
    inventoryValue: 0,
  });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [adjustment, setAdjustment] = useState({ delta: "1", reason: "" });
  const [historyProduct, setHistoryProduct] = useState<Product | null>(null);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [listResponse, summaryResponse] = await Promise.all([
        lowStockOnly
          ? productApi.listLowStock({
              page,
              limit: PAGE_SIZE,
              search: search || undefined,
            })
          : productApi.listProducts({
              page,
              limit: PAGE_SIZE,
              search: search || undefined,
            }),
        productApi.getInventorySummary(),
      ]);
      setProducts(listResponse.data.data);
      setTotal(listResponse.data.total);
      setSummary(summaryResponse.data);
    } catch (error) {
      console.error("Could not load inventory:", error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [lowStockOnly, page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    void Promise.resolve().then(loadInventory);
  }, [loadInventory]);

  const startCreate = () => {
    setEditingProduct(null);
    setFormData(initialForm);
    setFormOpen(true);
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      category: product.category || "",
      price: String(product.price),
      description: product.description,
      image: product.image,
      stockQuantity: String(product.stockQuantity),
      reorderThreshold: String(product.reorderThreshold),
    });
    setFormOpen(true);
  };

  const submitProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: ProductInput = {
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      category: formData.category.trim(),
      price: Number(formData.price),
      description: formData.description.trim(),
      image: formData.image.trim(),
      reorderThreshold: Number(formData.reorderThreshold),
    };

    setSubmitting(true);
    try {
      if (editingProduct) {
        await productApi.updateProduct(editingProduct.id, payload);
        toast.success("Đã cập nhật sản phẩm.");
      } else {
        await productApi.createProduct({
          ...payload,
          stockQuantity: Number(formData.stockQuantity),
        });
        toast.success("Đã thêm sản phẩm vào kho.");
      }
      setFormOpen(false);
      await loadInventory();
    } catch (error) {
      console.error("Could not save product:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const submitAdjustment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!adjustingProduct) return;
    setSubmitting(true);
    try {
      await productApi.adjustInventory(adjustingProduct.id, {
        delta: Number(adjustment.delta),
        reason: adjustment.reason.trim(),
      });
      toast.success("Đã ghi nhận điều chỉnh tồn kho.");
      setAdjustingProduct(null);
      setAdjustment({ delta: "1", reason: "" });
      await loadInventory();
    } catch (error) {
      console.error("Could not adjust inventory:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const archiveProduct = async (product: Product) => {
    if (!window.confirm(`Ẩn sản phẩm “${product.name}” khỏi cửa hàng?`)) return;
    try {
      await productApi.deleteProduct(product.id);
      toast.success("Đã ẩn sản phẩm khỏi cửa hàng.");
      await loadInventory();
    } catch (error) {
      console.error("Could not archive product:", error);
      toast.error(getErrorMessage(error));
    }
  };

  const openHistory = async (product: Product) => {
    try {
      const response = await productApi.getInventoryMovements(product.id);
      setMovements(response.data);
      setHistoryProduct(product);
    } catch (error) {
      console.error("Could not load stock history:", error);
      toast.error(getErrorMessage(error));
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  if (loadError) {
    return (
      <main className="grid min-h-screen place-items-center bg-sand-50 px-5">
        <section className="max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-clay/10 text-clay">
            <AlertTriangle size={22} />
          </div>
          <h1 className="mt-4 font-serif text-2xl text-ink">
            Không thể tải kho hàng
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Hãy đăng nhập bằng tài khoản quản trị hoặc thử tải lại trang.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/auth/sign-in"
              className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white"
            >
              Đăng nhập
            </Link>
            <button
              type="button"
              onClick={() => void loadInventory()}
              className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink"
            >
              Thử lại
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-sand-50 text-ink">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-line bg-white px-5 py-6 lg:flex">
        <Link href="/" className="flex items-center gap-3 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-olive text-white">
            <Package size={20} />
          </span>
          <span>
            <span className="block font-serif text-lg font-semibold">
              Tiệm Len Của Ly
            </span>
            <span className="text-[10px] uppercase tracking-[0.16em] text-muted">
              Quản trị cửa hàng
            </span>
          </span>
        </Link>

        <p className="mb-2 mt-10 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
          Cửa hàng
        </p>
        <nav className="space-y-1">
          <a
            href="#inventory"
            className="flex items-center gap-3 rounded-xl bg-sand-100 px-3 py-2.5 text-sm font-semibold text-olive"
          >
            <LayoutDashboard size={17} />
            Tổng quan kho
          </a>
          <button
            type="button"
            onClick={() => setLowStockOnly((current) => !current)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-muted transition hover:bg-sand-50 hover:text-ink"
          >
            <AlertTriangle size={17} />
            Sắp hết hàng
            {summary.lowStockCount > 0 && (
              <span className="ml-auto rounded-full bg-clay/10 px-2 py-0.5 text-[10px] font-semibold text-clay">
                {summary.lowStockCount}
              </span>
            )}
          </button>
        </nav>

        <div className="mt-auto rounded-2xl bg-olive p-4 text-white">
          <p className="font-serif text-lg">Làm bằng sự tỉ mỉ</p>
          <p className="mt-1 text-xs leading-5 text-white/70">
            Theo dõi số lượng để mỗi món đồ luôn sẵn sàng đến tay khách hàng.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-sand-100 hover:text-white"
          >
            <ArrowLeft size={14} />
            Về cửa hàng
          </Link>
        </div>
      </aside>

      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-line bg-sand-50/95 backdrop-blur">
          <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between px-5 sm:px-8">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-clay">
                Tiệm Len Của Ly
              </p>
              <h1 className="font-serif text-xl font-medium sm:text-2xl">
                Quản lý tồn kho
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="hidden items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-ink transition hover:border-olive sm:inline-flex"
              >
                Xem cửa hàng
              </Link>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-clay/15 text-xs font-semibold text-clay">
                LY
              </span>
            </div>
          </div>
        </header>

        <div id="inventory" className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm text-muted">Không gian quản lý cửa hàng</p>
              <h2 className="mt-1 font-serif text-3xl font-medium tracking-tight">
                Tổng quan cửa hàng
              </h2>
            </div>
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition hover:bg-olive"
            >
              <Plus size={17} />
              Thêm sản phẩm
            </button>
          </div>

          <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              icon={<Boxes size={18} />}
              label="Sản phẩm đang bán"
              value={formatCount(summary.productCount)}
              detail="Danh mục đang hoạt động"
            />
            <SummaryCard
              icon={<Package size={18} />}
              label="Tổng số lượng"
              value={formatCount(summary.stockUnits)}
              detail="Đơn vị trong kho"
            />
            <SummaryCard
              icon={<AlertTriangle size={18} />}
              label="Cần nhập thêm"
              value={formatCount(summary.lowStockCount)}
              detail="Dưới hoặc bằng ngưỡng tối thiểu"
              emphasis={summary.lowStockCount > 0}
            />
            <SummaryCard
              icon={<Check size={18} />}
              label="Giá trị tồn kho"
              value={formatPrice(summary.inventoryValue)}
              detail="Ước tính theo giá bán hiện tại"
            />
          </section>

          <section className="mt-8 overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h3 className="font-serif text-xl font-medium">
                  Danh sách sản phẩm
                </h3>
                <p className="mt-1 text-xs text-muted">
                  Quản lý mã hàng, giá bán và số lượng tồn kho.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="flex h-10 items-center gap-2 rounded-full border border-line px-3 text-muted focus-within:border-olive sm:w-64">
                  <Search size={16} />
                  <input
                    type="search"
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Tìm tên hoặc mã SKU..."
                    className="w-full bg-transparent text-xs text-ink outline-none placeholder:text-muted/70"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setLowStockOnly((current) => !current);
                    setPage(1);
                  }}
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-full border px-4 text-xs font-medium transition ${
                    lowStockOnly
                      ? "border-clay bg-clay text-white"
                      : "border-line text-ink hover:border-olive"
                  }`}
                >
                  <AlertTriangle size={15} />
                  Sắp hết hàng
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left">
                <thead className="bg-sand-50 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  <tr>
                    <th className="px-6 py-3.5">Sản phẩm</th>
                    <th className="px-4 py-3.5">Danh mục · SKU</th>
                    <th className="px-4 py-3.5">Giá bán</th>
                    <th className="px-4 py-3.5">Tồn kho</th>
                    <th className="px-4 py-3.5">Trạng thái</th>
                    <th className="px-6 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center text-sm text-muted">
                        <LoaderCircle
                          className="mx-auto mb-2 animate-spin"
                          size={20}
                        />
                        Đang tải dữ liệu kho...
                      </td>
                    </tr>
                  ) : products.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center">
                        <Package className="mx-auto text-muted/50" size={28} />
                        <p className="mt-3 font-medium text-ink">
                          Chưa có sản phẩm phù hợp
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Thử thay đổi từ khóa hoặc thêm sản phẩm mới.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => {
                      const lowStock =
                        product.stockQuantity <= product.reorderThreshold;
                      const stockPercent =
                        product.reorderThreshold > 0
                          ? Math.min(
                              100,
                              (product.stockQuantity /
                                (product.reorderThreshold * 3)) *
                                100,
                            )
                          : product.stockQuantity > 0
                            ? 100
                            : 0;
                      return (
                        <tr
                          key={product.id}
                          className="transition hover:bg-sand-50/70"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                                {product.image ? (
                                  <img
                                    src={product.image}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="grid h-full place-items-center text-olive/50">
                                    <Package size={20} />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-ink">
                                  {product.name}
                                </p>
                                <p className="mt-1 text-[11px] text-muted">
                                  Cập nhật{" "}
                                  {new Date(product.updatedAt).toLocaleDateString(
                                    "vi-VN",
                                  )}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <p className="text-xs font-medium text-ink">
                              {product.category || "Chưa phân loại"}
                            </p>
                            <p className="mt-1 text-[11px] text-muted">
                              {product.sku}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-ink">
                            {formatPrice(product.price)}
                          </td>
                          <td className="px-4 py-4">
                            <div className="w-28">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-ink">
                                  {product.stockQuantity}
                                </span>
                                <span className="text-[10px] text-muted">
                                  min {product.reorderThreshold}
                                </span>
                              </div>
                              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand-100">
                                <div
                                  className={`h-full rounded-full ${
                                    lowStock ? "bg-clay" : "bg-olive"
                                  }`}
                                  style={{ width: `${stockPercent}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                lowStock
                                  ? "bg-clay/10 text-clay"
                                  : "bg-olive/10 text-olive"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  lowStock ? "bg-clay" : "bg-olive"
                                }`}
                              />
                              {product.stockQuantity === 0
                                ? "Hết hàng"
                                : lowStock
                                  ? "Sắp hết"
                                  : "Đủ hàng"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-1">
                              <button
                                type="button"
                                title="Điều chỉnh tồn kho"
                                onClick={() => {
                                  setAdjustingProduct(product);
                                  setAdjustment({ delta: "1", reason: "" });
                                }}
                                className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-olive/10 hover:text-olive"
                              >
                                <Boxes size={16} />
                              </button>
                              <button
                                type="button"
                                title="Lịch sử tồn kho"
                                onClick={() => void openHistory(product)}
                                className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-sand-100 hover:text-ink"
                              >
                                <Clock3 size={16} />
                              </button>
                              <button
                                type="button"
                                title="Sửa sản phẩm"
                                onClick={() => startEdit(product)}
                                className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-sand-100 hover:text-ink"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                type="button"
                                title="Ẩn sản phẩm"
                                onClick={() => void archiveProduct(product)}
                                className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Archive size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-line px-5 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <span>
                Hiển thị {products.length ? (page - 1) * PAGE_SIZE + 1 : 0}–
                {(page - 1) * PAGE_SIZE + products.length} trên {total} sản phẩm
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Trước
                </button>
                <span>
                  {page} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={page >= pageCount || loading}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Tiếp
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {formOpen && (
        <Modal
          title={editingProduct ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
          onClose={() => setFormOpen(false)}
        >
          <form onSubmit={submitProduct} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tên sản phẩm">
                <input
                  required
                  maxLength={200}
                  className={inputClass}
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({ ...formData, name: event.target.value })
                  }
                  placeholder="Ví dụ: Hoa tulip len"
                />
              </Field>
              <Field label="Mã SKU">
                <input
                  required
                  maxLength={100}
                  className={inputClass}
                  value={formData.sku}
                  onChange={(event) =>
                    setFormData({ ...formData, sku: event.target.value })
                  }
                  placeholder="WOOL-001"
                />
              </Field>
              <Field label="Danh mục">
                <input
                  className={inputClass}
                  value={formData.category}
                  onChange={(event) =>
                    setFormData({ ...formData, category: event.target.value })
                  }
                  placeholder="Thú len, hoa len..."
                />
              </Field>
              <Field label="Giá bán (VNĐ)">
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={formData.price}
                  onChange={(event) =>
                    setFormData({ ...formData, price: event.target.value })
                  }
                  placeholder="120000"
                />
              </Field>
              <Field label="Ngưỡng nhập thêm">
                <input
                  required
                  type="number"
                  min="0"
                  className={inputClass}
                  value={formData.reorderThreshold}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      reorderThreshold: event.target.value,
                    })
                  }
                />
              </Field>
              {!editingProduct && (
                <Field label="Số lượng ban đầu">
                  <input
                    required
                    type="number"
                    min="0"
                    className={inputClass}
                    value={formData.stockQuantity}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        stockQuantity: event.target.value,
                      })
                    }
                  />
                </Field>
              )}
            </div>
            <Field label="Đường dẫn hình ảnh">
              <input
                className={inputClass}
                value={formData.image}
                onChange={(event) =>
                  setFormData({ ...formData, image: event.target.value })
                }
                placeholder="https://..."
              />
            </Field>
            <Field label="Mô tả">
              <textarea
                rows={3}
                maxLength={10000}
                className={`${inputClass} h-auto py-3`}
                value={formData.description}
                onChange={(event) =>
                  setFormData({ ...formData, description: event.target.value })
                }
                placeholder="Chất liệu, kích thước, cách bảo quản..."
              />
            </Field>
            {editingProduct && (
              <p className="rounded-xl bg-sand-100 px-3.5 py-3 text-xs leading-5 text-muted">
                Tồn kho được thay đổi riêng để lưu lý do và lịch sử điều chỉnh.
              </p>
            )}
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-full border border-line px-4 py-2.5 text-sm font-medium text-ink"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {submitting && <LoaderCircle size={15} className="animate-spin" />}
                {editingProduct ? "Lưu thay đổi" : "Tạo sản phẩm"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {adjustingProduct && (
        <Modal
          title="Điều chỉnh tồn kho"
          onClose={() => setAdjustingProduct(null)}
        >
          <form onSubmit={submitAdjustment} className="space-y-4">
            <div className="rounded-2xl bg-sand-100 p-4">
              <p className="text-sm font-semibold text-ink">
                {adjustingProduct.name}
              </p>
              <p className="mt-1 text-xs text-muted">
                Hiện có {adjustingProduct.stockQuantity} sản phẩm trong kho
              </p>
            </div>
            <Field label="Thay đổi số lượng (dùng số âm để trừ)">
              <input
                required
                type="number"
                step="1"
                min={-adjustingProduct.stockQuantity}
                className={inputClass}
                value={adjustment.delta}
                onChange={(event) =>
                  setAdjustment({ ...adjustment, delta: event.target.value })
                }
              />
            </Field>
            <Field label="Lý do điều chỉnh">
              <input
                required
                maxLength={500}
                className={inputClass}
                value={adjustment.reason}
                onChange={(event) =>
                  setAdjustment({ ...adjustment, reason: event.target.value })
                }
                placeholder="Nhập hàng mới, kiểm kê, hàng lỗi..."
              />
            </Field>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setAdjustingProduct(null)}
                className="rounded-full border border-line px-4 py-2.5 text-sm font-medium text-ink"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting || Number(adjustment.delta) === 0}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {Number(adjustment.delta) > 0 ? (
                  <ArrowUp size={15} />
                ) : (
                  <ArrowDown size={15} />
                )}
                Lưu điều chỉnh
              </button>
            </div>
          </form>
        </Modal>
      )}

      {historyProduct && (
        <Modal
          title={`Lịch sử kho · ${historyProduct.name}`}
          onClose={() => setHistoryProduct(null)}
        >
          <div className="max-h-[55vh] space-y-3 overflow-y-auto">
            {movements.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">
                Chưa có lịch sử điều chỉnh.
              </p>
            ) : (
              movements.map((movement) => (
                <div
                  key={movement.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-line p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {movement.reason}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {new Date(movement.createdAt).toLocaleString("vi-VN")}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={`text-sm font-semibold ${
                        movement.quantityDelta > 0 ? "text-olive" : "text-clay"
                      }`}
                    >
                      {movement.quantityDelta > 0 ? "+" : ""}
                      {movement.quantityDelta}
                    </p>
                    <p className="mt-1 text-[11px] text-muted">
                      Còn {movement.stockAfter}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  detail,
  emphasis = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
  emphasis?: boolean;
}) {
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-muted">{label}</p>
        <span
          className={`grid h-9 w-9 place-items-center rounded-xl ${
            emphasis ? "bg-clay/10 text-clay" : "bg-olive/10 text-olive"
          }`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 truncate font-serif text-2xl font-medium text-ink">
        {value}
      </p>
      <p className="mt-1 text-[11px] text-muted">{detail}</p>
    </article>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-sand-50 p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
          <h2 className="font-serif text-2xl font-medium text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-muted hover:text-ink"
          >
            <X size={17} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

