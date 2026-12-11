/* Portal da pesquisa: login único e consulta das respostas. */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = n => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  let pagina = 1;

  async function api(path, opts = {}) {
    const r = await fetch("../api/" + path, {
      credentials: "same-origin",
      ...opts,
      headers: opts.body ? { "Content-Type": "application/json" } : undefined,
    });
    if (r.status === 401 && path !== "admin/login") { show("login"); throw new Error("Sessão encerrada. Entre novamente."); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.erro || "Não foi possível carregar.");
    return data;
  }

  function show(view) {
    $("#v-login").hidden = view !== "login";
    $("#v-painel").hidden = view !== "painel";
    $("#logout").hidden = view !== "painel";
    if (view === "login") $("#usuario").focus();
  }
  function err(el, msg) { el.hidden = !msg; el.textContent = msg || ""; }

  /* ---------- Login ---------- */
  $("#login-form").addEventListener("submit", async e => {
    e.preventDefault();
    err($("#login-err"), "");
    const usuario = $("#usuario").value.trim(), senha = $("#senha").value;
    if (!usuario || !senha) return err($("#login-err"), "Preencha usuário e senha.");
    $("#login-btn").disabled = true;
    try {
      await api("admin/login", { method: "POST", body: JSON.stringify({ usuario, senha }) });
      $("#senha").value = "";
      show("painel");
      carregar();
    } catch (x) {
      err($("#login-err"), x.message);
    } finally {
      $("#login-btn").disabled = false;
    }
  });
  $("#logout").addEventListener("click", async () => {
    try { await api("admin/logout", { method: "POST", body: "{}" }); } catch (x) {}
    show("login");
  });

  /* ---------- Filtro ---------- */
  const hoje = new Date();
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $("#ate").value = iso(hoje);
  $("#de").value = iso(new Date(hoje.getTime() - 29 * 86400000));
  const query = () => {
    const q = new URLSearchParams();
    if ($("#de").value) q.set("de", $("#de").value);
    if ($("#ate").value) q.set("ate", $("#ate").value);
    return q;
  };
  $("#filtro").addEventListener("submit", e => { e.preventDefault(); pagina = 1; carregar(); });

  /* ---------- Painel ---------- */
  async function carregar() {
    err($("#painel-err"), "");
    const q = query();
    $("#csv").href = "../api/admin/respostas.csv?" + q;
    try {
      const [resumo] = await Promise.all([api("admin/resumo?" + q), carregarRespostas()]);
      renderResumo(resumo);
    } catch (x) {
      err($("#painel-err"), x.message);
    }
  }

  function renderResumo(r) {
    const av = tipo => r.avaliacoes.find(a => a.tipo === tipo);
    const kpi = (valor, rotulo) => `<div class="kpi"><b>${valor}</b><span>${esc(rotulo)}</span></div>`;
    const estrelas = (a, rotulo) => a ? kpi(fmt(a.media) + " ★", `${rotulo} · ${a.n} ${a.n === 1 ? "nota" : "notas"}`) : kpi("—", `${rotulo} · sem notas`);
    $("#kpis").innerHTML = kpi(r.respostas, r.respostas === 1 ? "resposta" : "respostas")
      + kpi(r.comTexto, "com sugestão escrita")
      + estrelas(av("exame"), "Experiência com o exame")
      + estrelas(av("pesquisa"), "Experiência com a pesquisa");
    const max = Math.max(1, ...r.itens.map(i => i.n));
    const linhas = [...r.itens].sort((a, b) => b.n - a.n).map(i => {
      const pct = r.respostas ? (100 * i.n) / r.respostas : 0;
      return `<tr><td>${esc(i.item)}<span class="meter" aria-hidden="true"><i data-w="${(100 * i.n) / max}"></i></span></td><td class="num">${i.n}</td><td class="num">${fmt(pct)}%</td></tr>`;
    });
    $("#itens tbody").innerHTML = linhas.join("");
    // Largura via CSSOM: a CSP não permite atributos style no HTML
    document.querySelectorAll("#itens [data-w]").forEach(el => { el.style.width = el.dataset.w + "%"; });
  }

  async function carregarRespostas() {
    const q = query();
    q.set("pagina", pagina);
    const d = await api("admin/respostas?" + q);
    $("#respostas tbody").innerHTML = d.respostas.length
      ? d.respostas.map(r => `<tr><td class="data">${esc(r.data)}</td><td>${r.itens.length ? `<ul>${r.itens.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : "—"}</td><td>${r.outra ? esc(r.outra) : "—"}</td></tr>`).join("")
      : `<tr><td colspan="3" class="vazio">Nenhuma resposta neste período.</td></tr>`;
    $("#prev").disabled = pagina === 1;
    $("#next").disabled = !d.temMais;
    $("#pagina").textContent = `Página ${pagina}`;
  }
  $("#prev").addEventListener("click", () => { pagina = Math.max(1, pagina - 1); carregarRespostas().catch(x => err($("#painel-err"), x.message)); });
  $("#next").addEventListener("click", () => { pagina += 1; carregarRespostas().catch(x => err($("#painel-err"), x.message)); });

  /* ---------- Início ---------- */
  api("admin/sessao").then(() => { show("painel"); carregar(); }).catch(() => show("login"));
})();
