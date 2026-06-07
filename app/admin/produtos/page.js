"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabaseClient";

const brl = (n) => "R$ " + Number(n || 0).toFixed(2).replace(".", ",");
const vazio = { nome: "", categoria: "Seleções", preco: "", tag: "", tamanhos: "P,M,G,GG", img: "", ativo: true };

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState(null); // null | objeto em edição

  useEffect(() => { carregar(); }, []);
  async function carregar() {
    const { data } = await supabase.from("produtos").select("*").order("criado_em", { ascending: false });
    setProdutos(data || []);
  }

  function novo() { setForm({ ...vazio }); }
  function editar(p) { setForm({ ...p, tamanhos: (p.tamanhos || []).join(",") }); }

  async function salvar() {
    if (!form.nome || !form.preco) return alert("Preencha nome e preço.");
    const payload = {
      nome: form.nome,
      categoria: form.categoria,
      preco: Number(form.preco),
      tag: form.tag,
      img: form.img,
      ativo: form.ativo,
      tamanhos: form.tamanhos.split(",").map((t) => t.trim()).filter(Boolean),
    };
    let error;
    if (form.id) ({ error } = await supabase.from("produtos").update(payload).eq("id", form.id));
    else ({ error } = await supabase.from("produtos").insert(payload));
    if (error) return alert("Erro: " + error.message);
    setForm(null); carregar();
  }

  async function excluir(id) {
    if (!confirm("Excluir este produto?")) return;
    await supabase.from("produtos").delete().eq("id", id);
    carregar();
  }

  return (
    <>
      <h1>Produtos</h1>
      <p className="sub">Cadastre, edite e remova as camisas da loja.</p>

      <div style={{ marginBottom: 18 }}><button className="abtn" onClick={novo}>+ Novo produto</button></div>

      {form && (
        <div className="painel">
          <div className="ph">{form.id ? "Editar produto" : "Novo produto"}</div>
          <div className="aform">
            <div><label>Nome</label><input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
            <div><label>Categoria</label>
              <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
                <option>Seleções</option><option>Retrô</option><option>Clubes</option>
              </select>
            </div>
            <div><label>Preço (ex: 119.90)</label><input value={form.preco} onChange={(e) => setForm({ ...form, preco: e.target.value })} /></div>
            <div><label>Tag (ex: Mais vendida) — opcional</label><input value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} /></div>
            <div><label>Tamanhos (separados por vírgula)</label><input value={form.tamanhos} onChange={(e) => setForm({ ...form, tamanhos: e.target.value })} /></div>
            <div><label>Ativo na loja?</label>
              <select value={form.ativo ? "1" : "0"} onChange={(e) => setForm({ ...form, ativo: e.target.value === "1" })}>
                <option value="1">Sim</option><option value="0">Não</option>
              </select>
            </div>
            <div className="full"><label>Link da foto (URL da imagem)</label><input value={form.img} onChange={(e) => setForm({ ...form, img: e.target.value })} placeholder="https://..." /></div>
            <div className="full" style={{ display: "flex", gap: 10 }}>
              <button className="abtn" onClick={salvar}>Salvar</button>
              <button className="abtn sec" onClick={() => setForm(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      <div className="painel">
        <table>
          <thead><tr><th>Produto</th><th>Categoria</th><th>Preço</th><th>Visualizações</th><th>Ativo</th><th></th></tr></thead>
          <tbody>
            {produtos.length === 0 ? <tr><td colSpan="6" style={{ color: "#8a93a0" }}>Nenhum produto. Clique em “+ Novo produto”.</td></tr> :
              produtos.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td><td>{p.categoria}</td><td>{brl(p.preco)}</td>
                  <td>{p.visualizacoes || 0}</td>
                  <td>{p.ativo ? "Sim" : "Não"}</td>
                  <td style={{ display: "flex", gap: 8 }}>
                    <button className="abtn sec" onClick={() => editar(p)}>Editar</button>
                    <button className="abtn del" onClick={() => excluir(p.id)}>Excluir</button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
