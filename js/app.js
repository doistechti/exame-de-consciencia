/* Lógica do exame. O conteúdo fica em js/data.js (const CMDS). */
(() => {
  const KEY = "exame-consciencia-v1";      // marcações (ids "mandamento-pergunta")
  const NKEY = "exame-consciencia-notas";  // anotações pessoais
  const SKEY = "exame-consciencia-passo";  // última etapa aberta
  const ZKEY = "exame-consciencia-tamanho";// tamanho do texto (0, 1, 2)
  const RKEY = "exame-consciencia-revisados"; // etapas marcadas como revisadas
  const PKEY = "exame-consciencia-pesquisa";  // respostas da pesquisa (só no aparelho)
  const AKEY = "exame-consciencia-avaliacao"; // estrelas: { exame, pesquisa, refs }
  const OKEY = "exame-consciencia-envios";    // fila de envios ao servidor ainda não confirmados

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const total = CMDS.length;
  const valid = id => { const m = /^(\d+)-(\d+)$/.exec(id); return m && CMDS[+m[1]] && CMDS[+m[1]].i[+m[2]] != null; };
  const clamp = n => Math.min(Math.max(n, 0), total - 1);

  /* Migração do conteúdo: a versão 2 inseriu os 5 mandamentos da Igreja antes de
     "Amor ao próximo", que passou da etapa 10 para a 15 (contando de 0). */
  const CVKEY = "exame-consciencia-conteudo";
  if ((+store.get(CVKEY, 1) || 1) < 2) {
    const moved = CMDS.findIndex(c => c.k);
    const mv = ci => (ci === 10 ? moved : ci);
    const ids = (store.get(KEY, []) || []).map(id => {
      const m = /^(\d+)-(\d+)$/.exec(id);
      return m ? mv(+m[1]) + "-" + m[2] : id;
    });
    store.set(KEY, ids);
    store.set(RKEY, (store.get(RKEY, []) || []).map(mv));
    store.set(SKEY, mv(+store.get(SKEY, 0) || 0));
    store.set(CVKEY, 2);
  }

  let sel = new Set((store.get(KEY, []) || []).filter(valid));
  let notes = String(store.get(NKEY, "") || "");
  let step = clamp(+store.get(SKEY, 0) || 0);
  let size = [0, 1, 2].includes(+store.get(ZKEY, 1)) ? +store.get(ZKEY, 1) : 1;
  let rev = new Set((store.get(RKEY, []) || []).filter(n => Number.isInteger(n) && CMDS[n]));
  const asArr = v => Array.isArray(v) ? v : [];
  let answers = asArr(store.get(PKEY, []));
  const stars = v => Number.isInteger(v) && v >= 1 && v <= 5 ? v : 0;
  const savedRating = store.get(AKEY, {}) || {};
  const REF_RE = /^[A-Za-z0-9_-]{16,64}$/;
  const savedRefs = savedRating.refs || {};
  const okRef = v => (typeof v === "string" && REF_RE.test(v) ? v : null);
  let rating = {
    exame: stars(savedRating.exame), pesquisa: stars(savedRating.pesquisa),
    refs: { exame: okRef(savedRefs.exame), pesquisa: okRef(savedRefs.pesquisa) }
  };
  let sug = new Set();
  let sugOutra = "";

  const saveSel = () => store.set(KEY, [...sel]);
  const saveRev = () => store.set(RKEY, [...rev]);
  const countIn = ci => CMDS[ci].i.filter((_, qi) => sel.has(ci + "-" + qi)).length;
  // Número do mandamento dentro do seu grupo (Deus ou Igreja), a partir de 1
  const nth = ci => CMDS.slice(0, ci + 1).filter(c => !c.k && c.g === CMDS[ci].g).length;
  const ordinal = ci => nth(ci) + "º mandamento" + (CMDS[ci].g === "igreja" ? " da Igreja" : "");
  const label = ci => CMDS[ci].k ? "Além dos mandamentos" : ordinal(ci);
  const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X"];
  const num = ci => CMDS[ci].k || ROMAN[nth(ci) - 1] || nth(ci);
  const groupStart = ci => ci > 0 && !CMDS[ci].k && CMDS[ci].g !== CMDS[ci - 1].g;
  const check = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>';
  const plural = (n, a, b) => n === 1 ? a : b;

  /* ---------- Tamanho do texto ---------- */
  const SIZES = ["pequeno", "médio", "grande"];
  function applySize() {
    document.documentElement.dataset.size = size;
    $("#size").setAttribute("aria-label", "Tamanho do texto: " + SIZES[size] + ". Toque para mudar");
  }
  $("#size").addEventListener("click", () => { size = (size + 1) % 3; store.set(ZKEY, size); applySize(); });

  /* ---------- Toast (com desfazer) ---------- */
  let toastTimer;
  function toast(msg, actLabel, act) {
    $("#toast-msg").textContent = msg;
    const b = $("#toast-act");
    b.hidden = !actLabel;
    b.textContent = actLabel || "";
    b.onclick = () => { clearTimeout(toastTimer); $("#toast").hidden = true; act && act(); };
    $("#toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $("#toast").hidden = true; }, actLabel ? 8000 : 2500);
  }

  /* ---------- Cabeçalho / contagens ---------- */
  function updateGlobal() {
    const b = $("#badge");
    b.hidden = !sel.size;
    b.textContent = sel.size;
    $("#seelist").hidden = !sel.size;
    $("#seelist").textContent = `Ver minha lista (${sel.size})`;
    $("#start").textContent = (sel.size || step > 0) ? `Continuar na etapa ${step + 1}` : "Começar o exame";
    $("#start").setAttribute("href", "#exame-" + (step + 1));
  }

  /* ---------- Exame (uma etapa por vez) ---------- */
  function renderSegs() {
    $("#segs").innerHTML = CMDS.map((c, ci) => {
      const n = countIn(ci);
      const r = rev.has(ci);
      const cls = (ci === step ? "cur " : "") + (r ? "rev " : "") + (groupStart(ci) ? "gs " : "") + (n ? "has" : "");
      return `<button type="button" class="seg ${cls}" data-go="${ci}" aria-label="${esc(label(ci))}: ${esc(c.t)}${n ? ", " + n + " " + plural(n, "marcado", "marcados") : ""}${r ? ", revisado" : ""}"${ci === step ? ' aria-current="step"' : ""}></button>`;
    }).join("");
  }
  function updateBar() {
    $("#rev-count").textContent = `${rev.size} de ${total} revisados`;
    const r = rev.has(step);
    $("#review").setAttribute("aria-pressed", r);
    $("#review").textContent = r ? "✓ Revisado" : "Revisei este mandamento";
    $("#bar-status").innerHTML = sel.size
      ? `<b>${sel.size}</b> ${plural(sel.size, "item marcado", "itens marcados")}`
      : "Nada marcado ainda";
  }
  function renderExame() {
    const c = CMDS[step];
    $("#step-label").textContent = `Etapa ${step + 1} de ${total}`;
    $("#bignum").textContent = num(step);
    $("#stage-eyebrow").textContent = c.k ? "Para finalizar" : ordinal(step);
    $("#section-intro").hidden = !c.s;
    $("#section-intro").innerHTML = c.s
      ? `<h2>${esc(c.s.t)}</h2>${c.s.p.map(t => `<p>${esc(t)}</p>`).join("")}${c.s.imp ? `<p class="imp"><b>Importante:</b> ${esc(c.s.imp)}</p>` : ""}`
      : "";
    $("#stage-desc").hidden = !c.d;
    $("#stage-desc").textContent = c.d || "";
    const last = step === total - 1;
    $("#reflexao").hidden = !last;
    $("#reflexao").innerHTML = last
      ? `<h2>${esc(REFLEXAO.t)}</h2>${REFLEXAO.p.map(t => `<p>${esc(t)}</p>`).join("")}<p class="q">${esc(REFLEXAO.q)}</p><p>${esc(REFLEXAO.f)}</p><p class="oracao">“${esc(REFLEXAO.oracao)}”</p>`
      : "";
    $("#stage-title").textContent = c.t;
    $("#opts").innerHTML = c.i.map((q, qi) => {
      const id = step + "-" + qi;
      return `<label class="opt"><input type="checkbox" data-id="${id}"${sel.has(id) ? " checked" : ""}><span class="box" aria-hidden="true">${check}</span><span class="txt">${esc(q)}</span></label>`;
    }).join("");
    $("#prev").disabled = step === 0;
    $("#next").textContent = step === total - 1 ? "Revisar minha lista" : "Próximo";
    renderSegs();
    updateBar();
  }
  function go(n) { location.hash = "exame-" + (clamp(n) + 1); }
  $("#prev").addEventListener("click", () => go(step - 1));
  $("#next").addEventListener("click", () => { step === total - 1 ? (location.hash = "lista") : go(step + 1); });
  $("#segs").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(+b.dataset.go); });
  $("#review").addEventListener("click", () => {
    rev.has(step) ? rev.delete(step) : rev.add(step);
    saveRev(); renderSegs(); updateBar();
  });
  $("#opts").addEventListener("change", e => {
    const id = e.target.dataset && e.target.dataset.id;
    if (!id) return;
    e.target.checked ? sel.add(id) : sel.delete(id);
    saveSel(); renderSegs(); updateBar(); updateGlobal();
  });

  /* ---------- Lista ---------- */
  function listText() {
    let t = "";
    CMDS.forEach((c, ci) => {
      const its = c.i.filter((_, qi) => sel.has(ci + "-" + qi));
      if (!its.length) return;
      t += `${c.k ? "" : label(ci) + ": "}${c.t}\n` + its.map(q => "- " + q).join("\n") + "\n\n";
    });
    if (notes.trim()) t += "Anotações:\n" + notes.trim() + "\n";
    return t.trim();
  }
  function renderLista() {
    const n = sel.size;
    $("#list-sum").textContent = n
      ? `${n} ${plural(n, "item marcado", "itens marcados")}. Leve esta lista como lembrete para a confissão.`
      : "Aqui ficam reunidos os itens que você marcar no exame.";
    $("#list").innerHTML = n ? CMDS.map((c, ci) => {
      const its = c.i.map((q, qi) => [q, ci + "-" + qi]).filter(([, id]) => sel.has(id));
      if (!its.length) return "";
      return `<section class="group"><h3><span class="gn" aria-hidden="true">${num(ci)}</span>${esc(c.t)}</h3><ul>${its.map(([q, id]) => `<li><span>${esc(q)}</span><button type="button" class="rm" data-id="${id}" aria-label="Remover da lista: ${esc(q)}">×</button></li>`).join("")}</ul></section>`;
    }).join("") : `<div class="empty"><p>Nada marcado ainda.</p><a class="btn primary" href="#exame">Fazer o exame de consciência</a></div>`;
    ["veil", "copy", "clear"].forEach(id => { $("#" + id).hidden = !n && !notes; });
    $("#notes").value = notes;
    $("#after-list").hidden = !n;
    if (!n) setVeil(false);
  }
  function setVeil(on) {
    $("#list").classList.toggle("veiled", on);
    $("#veil").setAttribute("aria-pressed", on);
    $("#veil").textContent = on ? "Mostrar" : "Ocultar";
  }
  $("#veil").addEventListener("click", () => setVeil(!$("#list").classList.contains("veiled")));
  $("#list").addEventListener("click", e => {
    const b = e.target.closest(".rm");
    if (!b) return;
    const id = b.dataset.id;
    sel.delete(id); saveSel(); renderLista(); updateGlobal();
    toast("Item removido", "Desfazer", () => { sel.add(id); saveSel(); renderLista(); updateGlobal(); });
  });
  $("#notes").addEventListener("input", e => { notes = e.target.value; store.set(NKEY, notes); });
  $("#copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(listText()); toast("Lista copiada"); }
    catch (e) { toast("Não foi possível copiar"); }
  });
  $("#clear").addEventListener("click", () => {
    const snap = { s: new Set(sel), n: notes, p: step, r: new Set(rev) };
    clearAll();
    renderLista(); updateGlobal();
    toast("Lista limpa", "Desfazer", () => {
      sel = snap.s; notes = snap.n; step = snap.p; rev = snap.r;
      saveSel(); saveRev(); store.set(NKEY, notes); store.set(SKEY, step);
      renderLista(); updateGlobal();
    });
  });
  function clearAll() {
    sel.clear(); rev.clear(); notes = ""; step = 0;
    saveSel(); saveRev(); store.set(NKEY, ""); store.set(SKEY, 0);
  }

  /* ---------- Como me confessar / "Já me confessei" ---------- */
  function renderOracoes() {
    $("#confessed").hidden = !sel.size && !notes.trim();
    setSheet(false);
  }
  function setSheet(on) {
    $("#sheet").hidden = !on;
    $("#confessed").setAttribute("aria-expanded", on);
    if (on) $("#sheet-no").focus();
  }
  $("#confessed").addEventListener("click", () => setSheet(true));
  $("#sheet-no").addEventListener("click", () => { setSheet(false); $("#confessed").focus(); });
  $("#sheet-yes").addEventListener("click", () => {
    clearAll();
    // Nova confissão, nova avaliação do exame
    rating.exame = 0; rating.refs.exame = null; store.set(AKEY, rating);
    location.hash = "fim";
  });

  /* ---------- Envio ao servidor (fila com novas tentativas) ----------
     Cada envio leva uma referência aleatória: reenviar não duplica o registro.
     Não enviamos nada que identifique a pessoa. */
  const uid = () => {
    try { if (crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    return [...b].map(x => x.toString(16).padStart(2, "0")).join("");
  };
  let outbox = asArr(store.get(OKEY, [])).filter(o => o && (o.k === "pesquisa" || o.k === "avaliacao") && o.p && okRef(o.p.ref));
  let flushing = false;
  function queue(kind, payload) {
    outbox = outbox.filter(o => o.p.ref !== payload.ref).concat({ k: kind, p: payload });
    store.set(OKEY, outbox);
    flush();
  }
  async function flush() {
    if (flushing || !outbox.length || !/^https?:$/.test(location.protocol)) return;
    flushing = true;
    try {
      for (const item of [...outbox]) {
        let r;
        try {
          r = await fetch("api/" + item.k, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item.p) });
        } catch (e) { break; } // sem rede: tenta de novo depois
        // 2xx: gravado. 4xx (exceto 429): inválido, não adianta repetir.
        if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429)) {
          outbox = outbox.filter(o => o !== item);
          store.set(OKEY, outbox);
        } else break;
      }
    } finally {
      flushing = false;
    }
  }
  addEventListener("online", flush);

  /* ---------- Avaliação (estrelas) ---------- */
  function renderStars(key) {
    const n = rating[key] || 0;
    $("#stars-" + key).innerHTML = [1, 2, 3, 4, 5].map(i =>
      `<button type="button" class="star${i <= n ? " on" : ""}" data-n="${i}" aria-label="Dar ${i} de 5 estrelas" aria-pressed="${i === n}">${i <= n ? "★" : "☆"}</button>`).join("");
    $("#stars-" + key + "-l").textContent = n ? `Nota ${n} de 5. Obrigado!` : "Toque nas estrelas para avaliar";
  }
  $$(".stars").forEach(el => el.addEventListener("click", e => {
    const b = e.target.closest("[data-n]");
    if (!b) return;
    const key = el.dataset.key;
    rating[key] = +b.dataset.n;
    if (!rating.refs[key]) rating.refs[key] = uid();
    store.set(AKEY, rating);
    queue("avaliacao", { ref: rating.refs[key], tipo: key, nota: rating[key] });
    renderStars(key);
  }));

  /* ---------- Pesquisa (cópia no aparelho + envio ao servidor) ---------- */
  const canSend = () => sug.size > 0 || sugOutra.trim().length > 0;
  function updateSend() {
    $("#sug-send").disabled = !canSend();
    $("#sug-send").textContent = canSend() ? "Enviar sugestões" : "Escolha ao menos uma";
  }
  function renderPesquisa() {
    $("#sug-opts").innerHTML = SUGESTOES.map((t, i) =>
      `<label class="opt"><input type="checkbox" data-i="${i}"${sug.has(i) ? " checked" : ""}><span class="box" aria-hidden="true">${check}</span><span class="txt">${esc(t)}</span></label>`).join("");
    $("#sug-outra").value = sugOutra;
    updateSend();
  }
  $("#sug-opts").addEventListener("change", e => {
    const i = e.target.dataset && e.target.dataset.i;
    if (i == null) return;
    e.target.checked ? sug.add(+i) : sug.delete(+i);
    updateSend();
  });
  $("#sug-outra").addEventListener("input", e => { sugOutra = e.target.value; updateSend(); });
  $("#survey").addEventListener("submit", e => {
    e.preventDefault();
    if (!canSend()) return;
    const resposta = { itens: SUGESTOES.filter((_, i) => sug.has(i)), outra: sugOutra.trim().slice(0, 1000) };
    answers.push({ data: new Date().toISOString().slice(0, 10), ...resposta });
    store.set(PKEY, answers);
    queue("pesquisa", { ref: uid(), ...resposta });
    rating.pesquisa = 0; rating.refs.pesquisa = null; store.set(AKEY, rating);
    sug = new Set(); sugOutra = "";
    location.hash = "obrigado";
  });
  function renderObrigado() {
    const last = answers[answers.length - 1];
    const itens = last ? asArr(last.itens).map(String) : [];
    const outra = last && typeof last.outra === "string" ? last.outra : "";
    $("#sug-resumo").hidden = !last;
    $("#sug-resumo").innerHTML = (itens.length ? `<ul class="sug-list">${itens.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : "")
      + (outra ? `<p class="sug-outra">“${esc(outra)}”</p>` : "");
    const n = answers.length;
    $("#sug-count").textContent = n ? `${n} ${plural(n, "sugestão anotada", "sugestões anotadas")} neste aparelho.` : "";
    renderStars("pesquisa");
  }

  // Impressão só onde o navegador permite (fora de moldura incorporada)
  try { if (window.top === window.self) { $("#print").hidden = false; $("#print").onclick = () => window.print(); } } catch (e) {}

  /* ---------- Rotas por #hash ---------- */
  const VIEWS = ["inicio", "exame", "lista", "oracoes", "fim", "pesquisa", "obrigado"];
  function route() {
    const h = (location.hash || "#inicio").slice(1);
    let v = "inicio";
    const m = /^exame(?:-(\d+))?$/.exec(h);
    if (m) { v = "exame"; if (m[1]) step = clamp(+m[1] - 1); store.set(SKEY, step); }
    else if (h === "lista" || h === "meus-pecados") v = "lista";
    else if (VIEWS.includes(h)) v = h;
    VIEWS.forEach(k => { $("#v-" + k).hidden = k !== v; });
    document.body.dataset.view = v;
    $$(".tabs a").forEach(a => a.dataset.v === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (v === "exame") renderExame();
    if (v === "lista") renderLista();
    if (v === "oracoes") renderOracoes();
    if (v === "fim") renderStars("exame");
    if (v === "pesquisa") renderPesquisa();
    if (v === "obrigado") renderObrigado();
    updateGlobal();
    window.scrollTo(0, 0);
    $("#main").focus({ preventScroll: true });
  }

  applySize();
  flush();
  addEventListener("hashchange", route);
  route();
})();
