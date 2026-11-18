import { useRouter } from "next/router";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import authApi from "../../api/authApi";
import { TOKEN_STORAGE_KEY } from "../../lib/constants";
import { getErrorMessage } from "./getErrorMessage";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme: string;
              size: string;
              shape: string;
              width: number;
            },
          ) => void;
        };
      };
    };
  }
}

export default function GoogleSignIn() {
  const router = useRouter();
  const button = useRef<HTMLDivElement>(null);
  const signInInFlight = useRef(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const google = window.google;
    if (!scriptLoaded || !button.current || !clientId || !google) return;

    google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        if (signInInFlight.current) return;
        signInInFlight.current = true;
        setSigningIn(true);
        void authApi
          .signInWithGoogle(response.credential)
          .then(async ({ data }) => {
            window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
            window.localStorage.setItem(
              "store_user",
              JSON.stringify(data.user),
            );
            window.dispatchEvent(new Event("store-auth-changed"));
            toast.success("Đăng nhập thành công.");
            await router.replace(
              data.user.role === "admin" || data.user.role === "store_manager"
                ? "/staff"
                : "/account",
            );
          })
          .catch((error: unknown) => toast.error(getErrorMessage(error)))
          .finally(() => {
            signInInFlight.current = false;
            setSigningIn(false);
          });
      },
    });
    google.accounts.id.renderButton(button.current, {
      theme: "outline",
      size: "large",
      shape: "pill",
      width: 320,
    });
  }, [router, scriptLoaded]);

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />
      {!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
        <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
          Google sign-in needs NEXT_PUBLIC_GOOGLE_CLIENT_ID configured.
        </p>
      ) : (
        <>
          <div
            className={`flex min-h-12 justify-center ${signingIn ? "pointer-events-none opacity-60" : ""}`}
            ref={button}
          />
          {signingIn && (
            <p className="mt-3 text-center text-sm text-muted" role="status">
              Đang đăng nhập...
            </p>
          )}
        </>
      )}
    </>
  );
}
