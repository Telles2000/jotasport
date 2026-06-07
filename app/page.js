"use client";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

// 👉 Ajustes rápidos de texto da vitrine:
const CONFIG = {
  marca: "JOTASPORT",
  aviso: "FRETE GRÁTIS ACIMA DE R$ 250  •  5% OFF NO PIX  •  ENVIO EM ATÉ 3 DIAS ÚTEIS",
  heroTitulo: "Veste a Copa.",
  heroTexto: "As camisas que todo torcedor quer, com a pegada da JOTASPORT.",
  heroBotao: "Ver camisas",
  rodape: "© 2026 JOTASPORT · streetwear / sportlife",
};

const brl = (n) => "R$ " + Number(n).toFixed(2).replace(".", ",");

export default function Loja() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("Tudo");
  const [escolhas, setEscolhas] = useState({});
  const [carrinho, setCarrinho] = useState([]);
  const [tela, setTela] = useState(null); // null | "carrinho" | "checkout"
  const [cliente, setCliente] = useState({ nome: "", email: "", tel: "", cep: "", num: "", end: "" });
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    carregarProdutos();
    supabase.rpc("inc_visita"); // conta a visita ao site
  }, []);

  async function carregarProdutos() {
    const { data } = await supabase
      .from("produtos")
      .select("*")
      .eq("ativo", true)
      .order("criado_em", { ascending: false });
    setProdutos(data || []);
    setCarregando(false);
  }

  const categorias = ["Tudo", ...new Set(produtos.map((p) => p.categoria).filter(Boolean))];
  const lista = produtos.filter((p) => filtro === "Tudo" || p.categoria === filtro);
  const total = carrinho.reduce((s, it) => s + Number(it.preco), 0);

  function adicionar(p) {
    const tam = escolhas[p.id];
    if (!tam) return alert("Escolha um tamanho.");
    setCarrinho([...carrinho, { id: p.id, nome: p.nome, preco: p.preco, tam, img: p.img }]);
    setTela("carrinho");
    supabase.rpc("inc_visualizacao", { pid: p.id }); // conta interesse no produto
  }

  async function finalizar() {
    if (!cliente.nome || !cliente.email) return alert("Preencha nome e e-mail.");
    setEnviando(true);
    const { error } = await supabase.from("pedidos").insert({
      cliente_nome: cliente.nome,
      cliente_email: cliente.email,
      cliente_tel: cliente.tel,
      itens: carrinho,
      total,
      status: "novo",
    });
    setEnviando(false);
    if (error) return alert("Erro ao salvar pedido: " + error.message);
    alert("Pedido registrado! Em breve o pagamento (PIX/cartão) será integrado aqui.");
    setCarrinho([]); setTela(null);
    setCliente({ nome: "", email: "", tel: "", cep: "", num: "", end: "" });
  }

  return (
    <div className="loja">
      <div className="aviso">{CONFIG.aviso}</div>
      <header className="topo"><div className="wrap topo-in">
        <span className="marca">{CONFIG.marca}</span>
        <span className="topo-acoes">
          <button className="cart-btn" onClick={() => setTela("carrinho")}>
            Sacola <span className="cart-n">{carrinho.length}</span>
          </button>
        </span>
      </div></header>

      <section className="hero"><div className="wrap">
        <h1>{CONFIG.heroTitulo}</h1>
        <p>{CONFIG.heroTexto}</p>
        <a className="btn" href="#loja">{CONFIG.heroBotao}</a>
      </div></section>

      <section className="secao" id="loja"><div className="wrap">
        <h2>Camisas de time</h2>
        <div className="filtros">
          {categorias.map((c) => (
            <button key={c} className={"filtro " + (filtro === c ? "on" : "")} onClick={() => setFiltro(c)}>{c}</button>
          ))}
        </div>

        {carregando ? <p style={{ color: "var(--suave)" }}>Carregando…</p> :
          lista.length === 0 ? <p style={{ color: "var(--suave)" }}>Nenhum produto ainda. Cadastre no painel /admin.</p> :
          <div className="grade">
            {lista.map((p) => (
              <div className="card" key={p.id}>
                <div className="foto">
                  {p.tag ? <span className="tag">{p.tag}</span> : null}
                  {p.img ? <img src={p.img} alt={p.nome} /> :
                    <div className="nofoto"><b>{p.nome}</b>sem foto</div>}
                </div>
                <div className="cinfo">
                  <span className="ccat">{p.categoria}</span>
                  <span className="cnome">{p.nome}</span>
                  <span className="cpreco">{brl(p.preco)}</span>
                  <div className="tams">
                    {(p.tamanhos || []).map((t) => (
                      <button key={t} className={"tam " + (escolhas[p.id] === t ? "on" : "")}
                        onClick={() => setEscolhas({ ...escolhas, [p.id]: t })}>{t}</button>
                    ))}
                  </div>
                  <button className="btn" style={{ marginTop: 4 }} onClick={() => adicionar(p)}>Adicionar</button>
                </div>
              </div>
            ))}
          </div>}
      </div></section>

      <footer className="rodape">{CONFIG.rodape}</footer>

      {tela && <div className="cobre" onClick={() => setTela(null)} />}

      {tela === "carrinho" && (
        <aside className="drawer">
          <div className="drawer-topo"><h3>Sua sacola</h3><button className="x" onClick={() => setTela(null)}>×</button></div>
          <div className="drawer-corpo">
            {carrinho.length === 0 ? <p style={{ color: "var(--suave)", textAlign: "center", marginTop: 40 }}>Sacola vazia.</p> :
              carrinho.map((it, i) => (
                <div className="item" key={i}>
                  <div className="mini">{it.img ? <img src={it.img} alt="" /> : it.nome}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, textTransform: "uppercase", fontSize: 14 }}>{it.nome}</div>
                    <div style={{ fontSize: 12, color: "var(--suave)" }}>Tam {it.tam}</div>
                    <div style={{ color: "var(--prata)", fontWeight: 700, fontSize: 14 }}>{brl(it.preco)}</div>
                    <button className="rem" onClick={() => setCarrinho(carrinho.filter((_, j) => j !== i))}>remover</button>
                  </div>
                </div>
              ))}
          </div>
          <div className="drawer-pe">
            <div className="total"><span>Total</span><b>{brl(total)}</b></div>
            <button className="btn" style={{ width: "100%" }} onClick={() => carrinho.length ? setTela("checkout") : alert("Adicione uma camisa.")}>Finalizar compra</button>
          </div>
        </aside>
      )}

      {tela === "checkout" && (
        <aside className="drawer">
          <div className="drawer-topo"><h3>Checkout</h3><button className="x" onClick={() => setTela(null)}>×</button></div>
          <div className="drawer-corpo">
            <button className="rem" onClick={() => setTela("carrinho")}>‹ voltar pra sacola</button>
            <div className="campo"><label>Nome completo</label><input value={cliente.nome} onChange={(e) => setCliente({ ...cliente, nome: e.target.value })} /></div>
            <div className="campo"><label>E-mail</label><input value={cliente.email} onChange={(e) => setCliente({ ...cliente, email: e.target.value })} /></div>
            <div className="dois">
              <div className="campo"><label>Celular</label><input value={cliente.tel} onChange={(e) => setCliente({ ...cliente, tel: e.target.value })} /></div>
              <div className="campo"><label>CEP</label><input value={cliente.cep} onChange={(e) => setCliente({ ...cliente, cep: e.target.value })} /></div>
            </div>
            <div className="campo"><label>Endereço e número</label><input value={cliente.end} onChange={(e) => setCliente({ ...cliente, end: e.target.value })} /></div>
          </div>
          <div className="drawer-pe">
            <div className="total"><span>Total</span><b>{brl(total)}</b></div>
            <p style={{ fontSize: 12, color: "var(--suave)", marginBottom: 12 }}>
              O pedido é salvo no painel. O pagamento (Asaas) é o próximo passo a integrar.
            </p>
            <button className="btn" style={{ width: "100%" }} disabled={enviando} onClick={finalizar}>
              {enviando ? "Salvando…" : "Confirmar pedido"}
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
