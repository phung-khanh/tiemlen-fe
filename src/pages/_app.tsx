import "@/src/styles/globals.css";
import type { ReactElement } from "react";
import type { AppPropsWithLayout } from "../components/layouts/types";
import { Toaster } from "react-hot-toast";

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  const getLayout = Component.getLayout ?? ((page: ReactElement) => page);

  return (
    <>
      {getLayout(<Component {...pageProps} />)}
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
    </>
  );
}
