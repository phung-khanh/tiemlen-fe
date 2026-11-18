import Head from "next/head";
import AuthShell from "./AuthShell";
import GoogleSignIn from "./GoogleSignIn";

export default function GoogleAuthPage({ signUp = false }: { signUp?: boolean }) {
  return (
    <>
      <Head>
        <title>{signUp ? "Tạo tài khoản" : "Đăng nhập"} · Tiệm Len Của Ly</title>
      </Head>
      <AuthShell
        title={signUp ? "Tài khoản của bạn" : "Chào mừng trở lại"}
        description="Đăng nhập an toàn bằng Google để mua sắm, lưu sản phẩm yêu thích và theo dõi đơn hàng."
        footer={
          <span>
            Tài khoản được tạo tự động lần đầu bạn đăng nhập Google. Nhân viên
            cửa hàng cần được quản trị viên cấp quyền riêng.
          </span>
        }
      >
        <GoogleSignIn />
      </AuthShell>
    </>
  );
}
