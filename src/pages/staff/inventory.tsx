import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import authApi from "../../api/authApi";
import InventoryDashboard from "../../features/inventory/InventoryDashboard";

export default function StaffInventoryPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);

  const verifyAccess = useCallback(async () => {
    try {
      const { data: user } = await authApi.getMe();
      if (user.role !== "admin" && user.role !== "store_manager") {
        await router.replace("/account");
        return;
      }
      setAuthorized(true);
    } catch {
      await router.replace("/auth/sign-in");
    } finally {
      setCheckingAccess(false);
    }
  }, [router]);

  useEffect(() => {
    void Promise.resolve().then(verifyAccess);
  }, [verifyAccess]);

  if (checkingAccess) {
    return (
      <main className="grid min-h-screen place-items-center bg-sand-50 px-5 text-sm text-muted">
        Đang xác minh quyền truy cập...
      </main>
    );
  }

  if (!authorized) return null;

  return <InventoryDashboard />;
}
