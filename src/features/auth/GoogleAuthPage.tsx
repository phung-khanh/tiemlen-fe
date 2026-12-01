import Head from "next/head";
import AuthShell from "./AuthShell";
import EmailAuthPanel from "./EmailAuthPanel";
import GoogleSignIn from "./GoogleSignIn";

export default function GoogleAuthPage({ signUp = false }: { signUp?: boolean }) {
  return (
    <>
      <Head>
        <title>{signUp ? "Tạo tài khoản" : "Đăng nhập"} · Tiệm Len Của Ly</title>
      </Head>
      <AuthShell
        title={signUp ? "Bắt đầu hành trình đan móc" : "Chào mừng trở lại"}
        description="Đăng nhập hoặc tạo tài khoản để lưu món đồ yêu thích và theo dõi đơn hàng thủ công của bạn."
        footer={
          <span>
            Đăng ký bằng email cần xác minh trước khi sử dụng. Đăng nhập Google
            vẫn khả dụng; quyền nhân viên do quản trị viên cấp riêng.
          </span>
        }
      >
        <EmailAuthPanel signUp={signUp} />
        <div className="my-6 flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" />
          <span>HOẶC TIẾP TỤC VỚI</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        <GoogleSignIn />
      </AuthShell>
    </>
  );
}
