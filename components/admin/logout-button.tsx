"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AdminLogout() {
  const router = useRouter();

  async function salir() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={salir}
      className="h-9 w-9 rounded-full bg-sm-red/10 text-center text-sm font-bold leading-9 text-sm-red"
      title="Cerrar sesión"
    >
      A
    </button>
  );
}
