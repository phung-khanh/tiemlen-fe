import type { OrderStatus } from "../../api/commerceApi";

export const orderStatusInfo: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending_payment: {
    label: "Chờ thanh toán",
    className: "bg-amber-100 text-amber-800",
  },
  confirmed: {
    label: "Đã xác nhận",
    className: "bg-sky-100 text-sky-800",
  },
  processing: {
    label: "Đang chuẩn bị",
    className: "bg-indigo-100 text-indigo-800",
  },
  picked_up: {
    label: "Đã lấy hàng",
    className: "bg-violet-100 text-violet-800",
  },
  in_transit: {
    label: "Đang vận chuyển",
    className: "bg-blue-100 text-blue-800",
  },
  shipped: {
    label: "Đang giao",
    className: "bg-blue-100 text-blue-800",
  },
  delivered: {
    label: "Đã giao",
    className: "bg-emerald-100 text-emerald-800",
  },
  cancelled: {
    label: "Đã hủy",
    className: "bg-rose-100 text-rose-800",
  },
};

export const nextOrderStatuses: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ["cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["picked_up", "in_transit", "shipped", "cancelled"],
  picked_up: ["in_transit", "delivered"],
  in_transit: ["delivered"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export const formatDeliveryDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
