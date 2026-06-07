"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabaseClient";

const brl = (n) => "R$ " + Number(n || 0).toFixed(2).replace(".", ",");
const data = (s) => new Date(s).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);

  useEffect(() => { carregar(); }, []);
  async function carregar() {
    const { data } = await supabase.from("pedidos").select("*").order("criado_em", { ascending: false });
    setPedidos(data || []);
  }
  async function alternarStatus(p) {
    const novo = p.status === "enviado" ? "novo" : "enviado";
    await supabase.from("pedidos").update({ status: novo }).eq("id", p.id);
    carregar();
  }

  return (
    <>
      <h1>Pedidos</h1>
      <p className="sub">Todas as vendas registradas pela loja.</p>

      <div className="painel">
        <table>
          <thead><tr><th>Data</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {pedidos.length === 0 ? <tr><td colSpan="6" style={{ color: "#8a93a0" }}>Nenhum pedido ainda.</td></tr> :
              pedidos.map((p) => (
                <tr key={p.id}>
                  <td>{data(p.criado_em)}</td>
                  <td>{p.cliente_nome}<br /><span style={{ color: "#8a93a0", fontSize: 12 }}>{p.cliente_email}</span></td>
                  <td>{(p.itens || []).map((it, i) => <div key={i} style={{ fontSize: 13 }}>{it.nome} ({it.tam})</div>)}</td>
                  <td>{brl(p.total)}</td>
                  <td><span className={"badge " + (p.status === "enviado" ? "enviado" : "novo")}>{p.status}</span></td>
                  <td><button className="abtn sec" onClick={() => alternarStatus(p)}>
                    {p.status === "enviado" ? "Marcar novo" : "Marcar enviado"}
                  </button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
