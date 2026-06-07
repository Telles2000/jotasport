"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    setCarregando(false);
    if (error) { setErro("E-mail ou senha inválidos."); return; }
    router.push("/admin");
  }

  return (
    <div className="admin" style={{ alignItems: "center", justifyContent: "center" }}>
      <form onSubmit={entrar} style={{ background: "#fff", border: "1px solid #e6e8ec", borderRadius: 12, padding: 32, width: 360, maxWidth: "90vw" }}>
        <div style={{ fontFamily: "var(--titulo)", fontSize: 26, letterSpacing: 1, color: "#14151A", marginBottom: 4 }}>JOTASPORT</div>
        <div style={{ color: "#8a93a0", fontSize: 14, marginBottom: 22 }}>Painel do administrador</div>

        <label style={{ fontSize: 12, color: "#5a6573", fontWeight: 500 }}>E-mail</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email"
          style={{ width: "100%", border: "1px solid #d3d8df", borderRadius: 6, padding: "10px 11px", margin: "5px 0 14px", fontSize: 14 }} />

        <label style={{ fontSize: 12, color: "#5a6573", fontWeight: 500 }}>Senha</label>
        <input value={senha} onChange={(e) => setSenha(e.target.value)} type="password"
          style={{ width: "100%", border: "1px solid #d3d8df", borderRadius: 6, padding: "10px 11px", margin: "5px 0 18px", fontSize: 14 }} />

        {erro && <div style={{ color: "#a32d2d", fontSize: 13, marginBottom: 12 }}>{erro}</div>}

        <button className="abtn" disabled={carregando} style={{ width: "100%" }}>
          {carregando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
