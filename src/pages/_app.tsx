import "@/src/styles/globals.css";
import type { ReactElement } from "react";
import type { AppPropsWithLayout } from "../components/layouts/types";
import { Toaster } from "react-hot-toast";

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  const getLayout = Component.getLayout ?? ((page: ReactElement) => page);

  return (
    <>
      {getLayout(<Component {...pageProps} />)}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3200,
          style: {
            background: "#fffdf8",
            color: "#252b25",
            border: "1px solid #ebe3d8",
            borderRadius: "16px",
            padding: "12px 16px",
            boxShadow: "0 12px 30px rgb(37 43 37 / 12%)",
          },
          success: {
            iconTheme: { primary: "#69765f", secondary: "#fffdf8" },
          },
          error: {
            iconTheme: { primary: "#c17b67", secondary: "#fffdf8" },
          },
        }}
      />
    </>
  );
}
