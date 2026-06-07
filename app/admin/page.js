"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

const brl = (n) => "R$ " + Number(n || 0).toFixed(2).replace(".", ",");

export default function Painel() {
  const [m, setM] = useState({ produtos: 0, pedidos: 0, faturamento: 0, visitas: 0 });
  const [maisVistos, setMaisVistos] = useState([]);
  const [ultimos, setUltimos] = useState([]);

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    const [{ count: produtos }, pedidosRes, statsRes, vistosRes] = await Promise.all([
      supabase.from("produtos").select("*", { count: "exact", head: true }),
      supabase.from("pedidos").select("total, criado_em, cliente_nome, status"),
      supabase.from("site_stats").select("visitas").eq("id", 1).single(),
      supabase.from("produtos").select("nome, categoria, visualizacoes").order("visualizacoes", { ascending: false }).limit(5),
    ]);
    const pedidos = pedidosRes.data || [];
    const faturamento = pedidos.reduce((s, p) => s + Number(p.total || 0), 0);
    setM({ produtos: produtos || 0, pedidos: pedidos.length, faturamento, visitas: statsRes.data?.visitas || 0 });
    setMaisVistos(vistosRes.data || []);
    setUltimos(pedidos.slice(-5).reverse());
  }

  return (
    <>
      <h1>Painel</h1>
      <p className="sub">Resumo da loja em tempo real.</p>

      <div className="cards">
        <div className="metric"><div className="label">Visitas ao site</div><div className="num">{m.visitas}</div></div>
        <div className="metric"><div className="label">Produtos cadastrados</div><div className="num">{m.produtos}</div></div>
        <div className="metric"><div className="label">Pedidos</div><div className="num">{m.pedidos}</div></div>
        <div className="metric"><div className="label">Faturamento</div><div className="num">{brl(m.faturamento)}</div></div>
      </div>

      <div className="painel">
        <div className="ph">Produtos mais vistos</div>
        <table>
          <thead><tr><th>Produto</th><th>Categoria</th><th>Visualizações</th></tr></thead>
          <tbody>
            {maisVistos.length === 0 ? <tr><td colSpan="3" style={{ color: "#8a93a0" }}>Sem dados ainda.</td></tr> :
              maisVistos.map((p, i) => (
                <tr key={i}><td>{p.nome}</td><td>{p.categoria}</td><td>{p.visualizacoes || 0}</td></tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="painel">
        <div className="ph">Últimos pedidos</div>
        <table>
          <thead><tr><th>Cliente</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {ultimos.length === 0 ? <tr><td colSpan="3" style={{ color: "#8a93a0" }}>Nenhum pedido ainda.</td></tr> :
              ultimos.map((p, i) => (
                <tr key={i}><td>{p.cliente_nome}</td><td>{brl(p.total)}</td>
                  <td><span className={"badge " + (p.status === "enviado" ? "enviado" : "novo")}>{p.status}</span></td></tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
