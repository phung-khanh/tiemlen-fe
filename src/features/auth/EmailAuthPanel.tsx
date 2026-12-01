import { FormEvent, useState } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import authApi, { AuthResponse } from "../../api/authApi";
import { TOKEN_STORAGE_KEY } from "../../lib/constants";
import {
  emailSchema,
  otpSchema,
  passwordSchema,
  signInSchema,
  signUpSchema,
} from "../../lib/validation/schemas";
import { getErrorMessage } from "./getErrorMessage";

type Flow = "credentials" | "registrationOtp" | "forgotEmail" | "resetOtp" | "newPassword";

const fieldClass =
  "mt-2 h-12 w-full rounded-xl border border-line bg-white px-4 text-sm text-ink outline-none transition focus:border-olive";

export default function EmailAuthPanel({ signUp = false }: { signUp?: boolean }) {
  const router = useRouter();
  const [flow, setFlow] = useState<Flow>("credentials");
  const [isSignUp, setIsSignUp] = useState(signUp);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const validate = async (schema: {
    validate: (value: unknown, options?: { abortEarly?: boolean }) => Promise<unknown>;
  }, value: unknown) => {
    try {
      return await schema.validate(value, { abortEarly: false });
    } catch (error) {
      const message = getErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
      return null;
    }
  };

  const startSession = async ({ data }: { data: AuthResponse }) => {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    window.localStorage.setItem("store_user", JSON.stringify(data.user));
    window.dispatchEvent(new Event("store-auth-changed"));
    toast.success("Đăng nhập thành công.");
    await router.replace(
      data.user.role === "admin" || data.user.role === "store_manager"
        ? "/staff"
        : "/account",
    );
  };

  const submitCredentials = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setPending(true);
    try {
      if (isSignUp) {
        const values = await validate(signUpSchema, {
          email,
          fullName,
          password,
          confirmPassword,
        });
        if (!values) return;
        const normalized = values as {
          email: string;
          fullName: string;
          password: string;
        };
        await authApi.register(normalized);
        setEmail(normalized.email);
        setOtp("");
        setFlow("registrationOtp");
        toast.success("Mã xác minh đã được gửi đến email của bạn.");
      } else {
        const values = await validate(signInSchema, { email, password });
        if (!values) return;
        const normalized = values as { email: string; password: string };
        await startSession(await authApi.signInWithEmail(normalized));
      }
    } catch (error) {
      const message = getErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  };

  const verifyRegistration = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = await validate(otpSchema, { email, otp });
    if (!values) return;
    setPending(true);
    setErrorMessage("");
    try {
      await startSession(
        await authApi.verifyRegistration(values as { email: string; otp: string }),
      );
    } catch (error) {
      const message = getErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  };

  const requestReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = await validate(emailSchema, { email });
    if (!values) return;
    setPending(true);
    setErrorMessage("");
    try {
      const normalizedEmail = (values as { email: string }).email;
      await authApi.requestPasswordReset(normalizedEmail);
      setEmail(normalizedEmail);
      setOtp("");
      setFlow("resetOtp");
      toast.success("Nếu tài khoản tồn tại, mã xác minh đã được gửi.");
    } catch (error) {
      const message = getErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  };

  const verifyResetOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = await validate(otpSchema, { email, otp });
    if (!values) return;
    setPending(true);
    setErrorMessage("");
    try {
      const { data } = await authApi.verifyPasswordResetOtp(
        values as { email: string; otp: string },
      );
      setResetToken(data.resetToken);
      setFlow("newPassword");
      toast.success("Mã xác minh hợp lệ. Hãy tạo mật khẩu mới.");
    } catch (error) {
      const message = getErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  };

  const submitNewPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = await validate(passwordSchema, { password, confirmPassword });
    if (!values) return;
    setPending(true);
    setErrorMessage("");
    try {
      await authApi.resetPassword({
        resetToken,
        password: (values as { password: string }).password,
      });
      setPassword("");
      setConfirmPassword("");
      setFlow("credentials");
      setIsSignUp(false);
      toast.success("Mật khẩu đã được cập nhật. Bạn có thể đăng nhập.");
    } catch (error) {
      const message = getErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  };

  const resendRegistrationCode = async () => {
    setPending(true);
    setErrorMessage("");
    try {
      await authApi.resendRegistrationOtp(email);
      toast.success("Mã xác minh mới đã được gửi.");
    } catch (error) {
      const message = getErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  };

  const showError = errorMessage ? (
    <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
      {errorMessage}
    </p>
  ) : null;

  if (flow === "registrationOtp" || flow === "resetOtp") {
    const isRegistration = flow === "registrationOtp";
    return (
      <form
        onSubmit={isRegistration ? verifyRegistration : verifyResetOtp}
        className="space-y-4"
      >
        <p className="text-sm leading-6 text-muted">
          Nhập mã gồm 6 chữ số đã gửi đến <strong className="text-ink">{email}</strong>.
          Mã có hiệu lực trong 10 phút.
        </p>
        <label className="block text-sm font-medium">
          Mã xác minh
          <input
            className={fieldClass}
            autoComplete="one-time-code"
            inputMode="numeric"
            maxLength={6}
            pattern="[0-9]{6}"
            required
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
          />
        </label>
        {showError}
        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-full bg-ink text-sm font-semibold text-white transition hover:bg-olive disabled:opacity-50"
        >
          {pending ? "Đang xác minh..." : "Xác minh"}
        </button>
        {isRegistration && (
          <button
            type="button"
            disabled={pending}
            onClick={() => void resendRegistrationCode()}
            className="w-full text-sm font-medium text-olive hover:text-clay disabled:opacity-50"
          >
            Gửi lại mã
          </button>
        )}
        <button
          type="button"
          onClick={() => setFlow("credentials")}
          className="w-full text-sm text-muted hover:text-ink"
        >
          Quay lại đăng nhập
        </button>
      </form>
    );
  }

  if (flow === "forgotEmail") {
    return (
      <form onSubmit={requestReset} className="space-y-4">
        <p className="text-sm leading-6 text-muted">
          Nhập email tài khoản của bạn. Nếu tài khoản tồn tại, chúng tôi sẽ gửi mã đặt lại mật khẩu.
        </p>
        <label className="block text-sm font-medium">
          Email
          <input
            className={fieldClass}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        {showError}
        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-full bg-ink text-sm font-semibold text-white hover:bg-olive disabled:opacity-50"
        >
          {pending ? "Đang gửi..." : "Gửi mã đặt lại"}
        </button>
        <button
          type="button"
          onClick={() => setFlow("credentials")}
          className="w-full text-sm text-muted hover:text-ink"
        >
          Quay lại đăng nhập
        </button>
      </form>
    );
  }

  if (flow === "newPassword") {
    return (
      <form onSubmit={submitNewPassword} className="space-y-4">
        <label className="block text-sm font-medium">
          Mật khẩu mới
          <input
            className={fieldClass}
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <label className="block text-sm font-medium">
          Xác nhận mật khẩu
          <input
            className={fieldClass}
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>
        {showError}
        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-full bg-ink text-sm font-semibold text-white hover:bg-olive disabled:opacity-50"
        >
          {pending ? "Đang cập nhật..." : "Đặt mật khẩu mới"}
        </button>
      </form>
    );
  }

  return (
    <div>
      <form onSubmit={submitCredentials} className="space-y-4">
        {isSignUp && (
          <label className="block text-sm font-medium">
            Họ và tên
            <input
              className={fieldClass}
              autoComplete="name"
              maxLength={100}
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </label>
        )}
        <label className="block text-sm font-medium">
          Email
          <input
            className={fieldClass}
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="block text-sm font-medium">
          Mật khẩu
          <input
            className={fieldClass}
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {isSignUp && (
            <span className="mt-2 block text-xs font-normal text-muted">
              Tối thiểu 10 ký tự, gồm chữ hoa, chữ thường và chữ số.
            </span>
          )}
        </label>
        {isSignUp && (
          <label className="block text-sm font-medium">
            Xác nhận mật khẩu
            <input
              className={fieldClass}
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </label>
        )}
        {!isSignUp && (
          <button
            type="button"
            onClick={() => {
              setErrorMessage("");
              setFlow("forgotEmail");
            }}
            className="block text-sm font-medium text-olive hover:text-clay"
          >
            Quên mật khẩu?
          </button>
        )}
        {showError}
        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-full bg-ink text-sm font-semibold text-white transition hover:bg-olive disabled:opacity-50"
        >
          {pending
            ? "Đang xử lý..."
            : isSignUp
              ? "Tạo tài khoản"
              : "Đăng nhập bằng email"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        {isSignUp ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
        <button
          type="button"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setErrorMessage("");
          }}
          className="font-semibold text-olive hover:text-clay"
        >
          {isSignUp ? "Đăng nhập" : "Đăng ký"}
        </button>
      </p>
    </div>
  );
}
