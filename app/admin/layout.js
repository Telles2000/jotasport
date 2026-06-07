"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

// E-mail do super admin (o seu). Definido no .env.local.
const SUPER_ADMIN = process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL;

export default function AdminLayout({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [estado, setEstado] = useState("checando"); // checando | negado | ok

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (!user) { router.replace("/login"); return; }
      if (SUPER_ADMIN && user.email !== SUPER_ADMIN) { setEstado("negado"); return; }
      setEstado("ok");
    });
  }, [router]);

  async function sair() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (estado === "checando")
    return <div className="admin"><main className="conteudo">Verificando acesso…</main></div>;

  if (estado === "negado")
    return (
      <div className="admin"><main className="conteudo">
        <h1>Acesso negado</h1>
        <p className="sub">Esta conta não é o super admin desta loja.</p>
        <button className="abtn" onClick={sair}>Sair</button>
      </main></div>
    );

  const on = (href) => (path === href ? "on" : "");
  return (
    <div className="admin">
      <nav className="side">
        <div className="logo">JOTASPORT</div>
        <Link href="/admin" className={on("/admin")}>Painel</Link>
        <Link href="/admin/produtos" className={on("/admin/produtos")}>Produtos</Link>
        <Link href="/admin/pedidos" className={on("/admin/pedidos")}>Pedidos</Link>
        <a href="/" target="_blank" style={{ marginTop: 18, color: "#185fa5" }}>Ver a loja ↗</a>
        <a onClick={sair} style={{ cursor: "pointer", color: "#a32d2d", marginTop: 6 }}>Sair</a>
      </nav>
      <main className="conteudo">{children}</main>
    </div>
  );
}
