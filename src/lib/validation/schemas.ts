import * as yup from "yup";

const email = yup
  .string()
  .trim()
  .lowercase()
  .email("Vui lòng nhập email hợp lệ.")
  .max(254)
  .required("Vui lòng nhập email.");

export const signInSchema = yup.object({
  email,
  password: yup.string().required("Vui lòng nhập mật khẩu.").max(128),
});

export const signUpSchema = yup.object({
  email,
  fullName: yup
    .string()
    .trim()
    .min(2, "Tên cần có ít nhất 2 ký tự.")
    .max(100)
    .required("Vui lòng nhập tên."),
  password: yup
    .string()
    .min(10, "Mật khẩu cần có ít nhất 10 ký tự.")
    .max(128)
    .matches(/[a-z]/, "Mật khẩu cần có chữ thường.")
    .matches(/[A-Z]/, "Mật khẩu cần có chữ hoa.")
    .matches(/[0-9]/, "Mật khẩu cần có chữ số.")
    .required("Vui lòng nhập mật khẩu."),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Mật khẩu xác nhận chưa khớp.")
    .required("Vui lòng xác nhận mật khẩu."),
});

export const emailSchema = yup.object({ email });

export const otpSchema = yup.object({
  email,
  otp: yup
    .string()
    .matches(/^\d{6}$/, "Mã xác minh gồm 6 chữ số.")
    .required("Vui lòng nhập mã xác minh."),
});

export const passwordSchema = yup.object({
  password: yup
    .string()
    .min(10, "Mật khẩu cần có ít nhất 10 ký tự.")
    .max(128)
    .matches(/[a-z]/, "Mật khẩu cần có chữ thường.")
    .matches(/[A-Z]/, "Mật khẩu cần có chữ hoa.")
    .matches(/[0-9]/, "Mật khẩu cần có chữ số.")
    .required("Vui lòng nhập mật khẩu."),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Mật khẩu xác nhận chưa khớp.")
    .required("Vui lòng xác nhận mật khẩu."),
});

export const checkoutAddressSchema = yup.object({
  recipientName: yup.string().trim().min(2).max(100).required("Vui lòng nhập tên người nhận."),
  phone: yup
    .string()
    .trim()
    .matches(/^\+?[0-9 ()-]{8,20}$/, "Số điện thoại chưa đúng định dạng.")
    .required("Vui lòng nhập số điện thoại."),
  province: yup.string().trim().min(1).max(100).required("Vui lòng nhập tỉnh / thành phố."),
  district: yup.string().trim().min(1).max(100).required("Vui lòng nhập quận / huyện."),
  ward: yup.string().trim().min(1).max(100).required("Vui lòng nhập phường / xã."),
  street: yup.string().trim().min(1).max(300).required("Vui lòng nhập địa chỉ cụ thể."),
});

export type SignInForm = yup.InferType<typeof signInSchema>;
export type SignUpForm = yup.InferType<typeof signUpSchema>;
