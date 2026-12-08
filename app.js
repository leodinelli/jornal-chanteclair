/* The Chanteclair · editor de edições
   Site estático: tudo roda no navegador. A edição fica salva no localStorage
   e pode ser salva/aberta como arquivo .json. */
(function () {
  "use strict";

  var CHAVE = "chanteclair-jornal:v1";
  var LOGO_PADRAO = "assets/logo-chanteclair.png";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- ícones ---------- */
  var IC = {
    mv: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>',
    img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 8"/></svg>',
    dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'
  };

  /* ---------- edição de exemplo ---------- */
  function exemplo() {
    return {
      v: 1,
      name: "THE CHANTECLAIR",
      logo: LOGO_PADRAO,
      date: "7 de dezembro de 2026",
      tag: "Notícias da Chanteclair",
      num: "Edição nº 1",
      title: "Nova companhia aérea parceira Air Uniqon e destaque para a Myanmar Airways",
      sub: "",
      foot: "7 de dezembro de 2026 · THE CHANTECLAIR",
      cols: 2,
      mode: "colunas",
      arts: [
        { id: uid(), col: 0, k: "Destaque", t: "Air Uniqon", img: "assets/exemplo-aviao.png",
          b: '<p style="text-align: justify;">Fundada em 2025, a Air Uniqon é uma companhia aérea virtual alemã especializada em viagens aéreas regionais de passageiros. Com sede em Rüthnick, Alemanha, a empresa conecta Friedrichshafen (FDH) às cidades alemãs de Berlim (BER), Hamburgo (HAM) e Sylt (GWT). Voos físicos são operados pela companhia aérea regional alemã Avanti Air (4A) utilizando uma aeronave Bombardier Dash 8-400 de 78 lugares. Tanto serviços de classe Econômica quanto Classe Executiva estão disponíveis para reserva sob o código H1. Edição em HR-169 agora.</p><p>Descubra nossa lista completa de transportadoras parceiras <a href="#">aqui</a>.</p>' },
        { id: uid(), col: 1, k: "Tarifas especiais", t: "Myanmar Airways International", img: "",
          b: '<p>Descubra as tarifas atraentes da Myanmar Airways International.</p><p>Ao longo de dezembro, aproveite tarifas especiais com a Myanmar Airways International (8M) e ofereça aos seus clientes opções de viagem atraentes de Yangon para destinos por todo o Sudeste Asiático. Edição no HR-169 em dezembro.</p><div class="quadro"><div class="quadro-t">Rotas</div><p>Yangon (RGN) ↔ Bangkok (BKK)</p><p>Yangon (RGN) ↔ Bangkok Don Mueang (DMK)</p><p>Yangon (RGN) ↔ Chiang Mai (CNX)</p><p>Yangon (RGN) ↔ Singapura (SIN)</p><p>Yangon (RGN) ↔ Kuala Lumpur (KUL)</p><p>Yangon (RGN) ↔ Kratie (KTI)</p><p>Yangon (RGN) ↔ Hanói (HAN)</p><p>Yangon (RGN) ↔ Da Nang (PAI)</p></div><p><b>Período de viagem:</b> 1 dez 2026 – 27 mar 2027</p><p>Não perca essa oportunidade de oferecer aos seus clientes ótimas opções de viagem com a Myanmar Airways International.</p>' }
      ]
    };
  }

  function novaMateria(col) {
    return { id: uid(), col: col || 0, k: "", t: "", img: "", b: "" };
  }

  function uid() { return "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- limpeza de HTML (só o que o jornal usa) ---------- */
  var TAGS = { P: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, A: 1, UL: 1, OL: 1, LI: 1, DIV: 1 };
  function limparHtml(html) {
    var doc = new DOMParser().parseFromString("<body>" + (html || "") + "</body>", "text/html");
    (function walk(node) {
      $$(":scope > *", node).forEach(function (el) {
        var tag = el.tagName;
        if (!TAGS[tag]) {
          if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|svg|SVG|TEMPLATE|LINK|META)$/.test(tag)) { el.remove(); return; }
          walk(el);
          while (el.firstChild) el.parentNode.insertBefore(el.firstChild, el);
          el.remove();
          return;
        }
        var align = (el.style && el.style.textAlign) || "";
        var cls = el.getAttribute("class") || "";
        var href = el.getAttribute("href");
        Array.prototype.slice.call(el.attributes).forEach(function (a) { el.removeAttribute(a.name); });
        if (tag === "DIV") {
          if (cls === "quadro" || cls === "quadro-t") el.setAttribute("class", cls);
          else {
            var p = doc.createElement("p");
            while (el.firstChild) p.appendChild(el.firstChild);
            el.parentNode.replaceChild(p, el);
            el = p;
          }
        }
        if (tag === "A" && href && /^(https?:|mailto:|#)/i.test(href.trim())) {
          el.setAttribute("href", href.trim());
          if (!/^#/.test(href.trim())) { el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener"); }
        }
        if (/^(left|center|right|justify)$/.test(align) && /^(P|DIV|LI)$/.test(el.tagName)) el.style.textAlign = align;
        walk(el);
      });
    })(doc.body);
    return doc.body.innerHTML;
  }
  function srcOk(s) { return typeof s === "string" && (s === "" || /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(s) || /^assets\/[\w./-]+$/.test(s) || /^https:\/\//i.test(s)); }
  function txt(v, max) { return String(v == null ? "" : v).slice(0, max || 500); }

  function normalizar(d) {
    var e = exemplo();
    if (!d || typeof d !== "object") return e;
    var o = {
      v: 1,
      name: txt(d.name != null ? d.name : e.name, 80),
      logo: srcOk(d.logo) && d.logo ? d.logo : LOGO_PADRAO,
      date: txt(d.date, 120), tag: txt(d.tag, 160), num: txt(d.num, 80),
      title: txt(d.title, 400), sub: txt(d.sub, 600), foot: txt(d.foot, 240),
      cols: [1, 2, 3].indexOf(+d.cols) >= 0 ? +d.cols : 2,
      mode: d.mode === "livre" ? "livre" : "colunas",
      arts: []
    };
    (Array.isArray(d.arts) ? d.arts : []).slice(0, 40).forEach(function (a) {
      if (!a || typeof a !== "object") return;
      var m = {
        id: /^[\w-]{1,40}$/.test(a.id) ? a.id : uid(),
        col: Math.max(0, Math.min(2, Math.floor(+a.col) || 0)),
        k: txt(a.k, 80), t: txt(a.t, 300),
        img: srcOk(a.img) ? a.img : "",
        b: limparHtml(String(a.b || "").slice(0, 60000))
      };
      if (isFinite(+a.x) && isFinite(+a.y) && isFinite(+a.w) && a.x !== null) { m.x = +a.x; m.y = +a.y; m.w = +a.w; }
      o.arts.push(m);
    });
    return o;
  }

  /* ---------- estado, salvamento e desfazer ---------- */
  var S;
  try { S = normalizar(JSON.parse(localStorage.getItem(CHAVE))); if (!localStorage.getItem(CHAVE)) S = exemplo(); }
  catch (e) { S = exemplo(); }

  var historico = [];
  function marcar() {
    historico.push(JSON.stringify(S));
    if (historico.length > 40) historico.shift();
    $("#bDesfazer").disabled = false;
  }
  function desfazer() {
    if (!historico.length) return;
    S = JSON.parse(historico.pop());
    $("#bDesfazer").disabled = !historico.length;
    render(); salvar();
  }

  var tSalvar = null;
  function salvar(agora) {
    clearTimeout(tSalvar);
    var f = function () {
      try { localStorage.setItem(CHAVE, JSON.stringify(S)); status("Salvo neste navegador"); }
      catch (e) { status("Não coube no navegador (imagens grandes). Use “Salvar arquivo”.", true); }
    };
    if (agora) f(); else { status("Salvando…"); tSalvar = setTimeout(f, 400); }
  }
  function status(t, erro) { var s = $("#status"); s.textContent = t; s.style.color = erro ? "#ff9b8a" : ""; }

  var tToast = null;
  function toast(t, acao) {
    var el = $("#toast");
    el.textContent = t;
    if (acao) {
      var b = document.createElement("button");
      b.className = "b p"; b.type = "button"; b.textContent = acao.label;
      b.onclick = function () { el.classList.remove("show"); acao.fn(); };
      el.appendChild(b);
    }
    el.classList.add("show");
    clearTimeout(tToast);
    tToast = setTimeout(function () { el.classList.remove("show"); }, acao ? 7000 : 3500);
  }

  /* ---------- montar a página ---------- */
  var page = $("#page");

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function editavel(tag, cls, campo, ph, daMateria) {
    var e = el(tag, cls, { contenteditable: "true", spellcheck: "true", "data-ph": ph });
    e.dataset[daMateria ? "a" : "f"] = campo;
    return e;
  }

  function render() {
    page.replaceChildren();

    /* cabeçalho */
    var head = el("header", "pg-head");
    var lw = el("div", "pg-logo-w");
    var logo = el("img", "pg-logo", { alt: "Chanteclair by Flytour" });
    logo.src = S.logo || LOGO_PADRAO;
    var lb = el("button", "b logo-b no-export", { type: "button" });
    lb.textContent = "Trocar logo";
    lb.onclick = function () { pedirImagem(function (url) { marcar(); S.logo = url; render(); salvar(); }, true); };
    lw.append(logo, lb);
    var nome = editavel("h1", "pg-name", "name", "Nome do jornal");
    nome.textContent = S.name;
    head.append(lw, nome);

    var linha = el("div", "pg-line");
    [["date", "Data"], ["tag", "Frase"], ["num", "Edição nº"]].forEach(function (c) {
      var s = editavel("span", "", c[0], c[1]); s.textContent = S[c[0]]; linha.append(s);
    });

    var lead = el("div", "pg-lead");
    var tt = editavel("h2", "pg-title", "title", "Manchete da edição");
    tt.textContent = S.title;
    var sub = editavel("p", "pg-sub", "sub", "Subtítulo (opcional — some se ficar vazio)");
    sub.textContent = S.sub;
    lead.append(tt, sub);

    /* corpo */
    var body = el("div", "pg-body");
    body.id = "corpo";
    if (S.mode === "livre") {
      body.classList.add("pg-free");
      S.arts.forEach(function (a) { body.append(materia(a)); });
    } else {
      body.classList.add("pg-cols");
      body.style.setProperty("--cols", S.cols);
      for (var c = 0; c < S.cols; c++) {
        var col = el("div", "col"); col.dataset.col = c;
        S.arts.forEach(function (a) { if (Math.min(a.col, S.cols - 1) === c) col.append(materia(a)); });
        body.append(col);
      }
    }
    var drop = el("div", "drop no-export"); drop.id = "drop";
    body.append(drop);

    var foot = editavel("footer", "pg-foot", "foot", "Rodapé");
    foot.textContent = S.foot;

    page.append(head, linha, lead, body, foot);

    if (S.mode === "livre") { posicionarLivre(); ajustarAltura(); }
    $$("[data-cols]").forEach(function (b) { b.classList.toggle("on", S.mode !== "livre" && +b.dataset.cols === S.cols); b.disabled = S.mode === "livre"; });
    $("#bLivre").classList.toggle("on", S.mode === "livre");
    $("#bLivre").textContent = S.mode === "livre" ? "Voltar às colunas" : "Modo livre";
  }

  function materia(a) {
    var s = el("section", "art"); s.dataset.id = a.id;

    var tools = el("div", "art-tools no-export");
    function bt(ic, label, fn, cls) {
      var b = el("button", "at" + (cls ? " " + cls : ""), { type: "button", "aria-label": label, title: label });
      b.innerHTML = IC[ic];
      if (fn) b.onclick = fn;
      tools.append(b); return b;
    }
    var mv = bt("mv", "Arrastar para mover", null, "mv");
    mv.addEventListener("pointerdown", function (e) { iniciarArraste(e, a, s); });
    if (S.mode !== "livre") {
      bt("up", "Subir", function () { mover(a, -1); });
      bt("down", "Descer", function () { mover(a, 1); });
    }
    bt("img", a.img ? "Trocar imagem" : "Adicionar imagem", function () {
      pedirImagem(function (url) { marcar(); a.img = url; render(); salvar(); });
    });
    bt("dup", "Duplicar matéria", function () {
      marcar();
      var c = JSON.parse(JSON.stringify(a)); c.id = uid();
      if (c.x != null) { c.x = Math.min(c.x + 20, 820 - c.w); c.y += 20; }
      S.arts.splice(S.arts.indexOf(a) + 1, 0, c); render(); salvar();
    });
    bt("del", "Excluir matéria", function () {
      marcar(); S.arts.splice(S.arts.indexOf(a), 1); render(); salvar();
      toast("Matéria excluída.", { label: "Desfazer", fn: desfazer });
    });
    s.append(tools);

    var k = editavel("div", "art-k", "k", "Categoria", true); k.textContent = a.k;
    var t = editavel("h3", "art-t", "t", "Título da matéria", true); t.textContent = a.t;
    s.append(k, t);

    if (a.img) {
      var fig = el("figure", "art-fig");
      var im = el("img", "", { alt: "" }); im.src = a.img;
      im.addEventListener("load", ajustarAltura);
      var ft = el("div", "fig-tools no-export");
      var tr = el("button", "b", { type: "button" }); tr.textContent = "Trocar";
      tr.onclick = function () { pedirImagem(function (url) { marcar(); a.img = url; render(); salvar(); }); };
      var rm = el("button", "b", { type: "button" }); rm.textContent = "Remover imagem";
      rm.onclick = function () { marcar(); a.img = ""; render(); salvar(); };
      ft.append(tr, rm);
      fig.append(im, ft);
      s.append(fig);
    }

    var b = editavel("div", "art-b", "b", "Texto da matéria. Enter cria um novo parágrafo.", true);
    b.innerHTML = a.b;
    s.append(b);

    var rs = el("div", "art-rs no-export", { title: "Arraste para mudar a largura" });
    rs.addEventListener("pointerdown", function (e) { iniciarLargura(e, a, s); });
    s.append(rs);
    return s;
  }

  /* ---------- edição de texto ---------- */
  try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) {}

  page.addEventListener("input", function (e) {
    var t = e.target;
    if (t.dataset.f) S[t.dataset.f] = t.textContent;
    else if (t.dataset.a) {
      var art = t.closest(".art");
      var a = art && acharMateria(art.dataset.id);
      if (!a) return;
      if (t.dataset.a === "b") a.b = t.innerHTML;
      else a[t.dataset.a] = t.textContent;
    } else return;
    if (S.mode === "livre") ajustarAltura();
    salvar();
  });
  // Títulos e campos de uma linha: Enter não quebra linha
  page.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.isContentEditable && !e.target.closest(".art-b")) { e.preventDefault(); e.target.blur(); }
  });
  // Colar sempre como texto simples (evita lixo de formatação do Word/Outlook)
  page.addEventListener("paste", function (e) {
    if (!e.target.closest || !e.target.closest("[contenteditable]")) return;
    e.preventDefault();
    var texto = (e.clipboardData || window.clipboardData).getData("text/plain") || "";
    if (!e.target.closest(".art-b")) texto = texto.replace(/\s*\n\s*/g, " ");
    document.execCommand("insertText", false, texto);
  });

  function campoTextoAtivo() {
    var sel = window.getSelection();
    if (!sel.rangeCount) return null;
    var n = sel.anchorNode;
    n = n && (n.nodeType === 1 ? n : n.parentElement);
    return n && n.closest ? n.closest(".art-b") : null;
  }

  $$("#fmt [data-cmd]").forEach(function (b) {
    b.addEventListener("mousedown", function (e) { e.preventDefault(); });
    b.addEventListener("click", function () {
      var alvo = campoTextoAtivo();
      if (!alvo) { toast("Clique dentro do texto de uma matéria primeiro."); return; }
      var cmd = b.dataset.cmd;
      if (cmd === "link") {
        var url = prompt("Endereço do link (https://…):", "https://");
        if (!url) return;
        if (!/^(https?:|mailto:)/i.test(url)) url = "https://" + url;
        document.execCommand("createLink", false, url);
      } else if (cmd === "quadro") {
        // se o cursor estiver dentro de um quadro, o novo entra logo depois dele
        var sel = window.getSelection(), n = sel.anchorNode;
        n = n && (n.nodeType === 1 ? n : n.parentElement);
        var q = n && n.closest(".quadro");
        if (q) { var r = document.createRange(); r.setStartAfter(q); r.collapse(true); sel.removeAllRanges(); sel.addRange(r); }
        document.execCommand("insertHTML", false, '<div class="quadro"><div class="quadro-t">Título do quadro</div><p>Item 1</p><p>Item 2</p></div><p><br></p>');
      } else {
        document.execCommand(cmd, false, null);
      }
      alvo.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  /* ---------- imagens ---------- */
  var fImg = $("#fImg"), cbImg = null, imgPng = false;
  function pedirImagem(cb, manterPng) { cbImg = cb; imgPng = !!manterPng; fImg.value = ""; fImg.click(); }
  fImg.addEventListener("change", function () {
    var f = fImg.files && fImg.files[0];
    if (!f || !cbImg) return;
    if (!/^image\//.test(f.type)) { toast("Escolha um arquivo de imagem."); return; }
    reduzir(f, imgPng || f.type === "image/png" && f.size < 400000).then(cbImg).catch(function () { toast("Não foi possível ler essa imagem."); });
  });
  // Diminui a imagem para no máximo 1600 px de largura, para caber no navegador e exportar rápido
  function reduzir(file, png) {
    return new Promise(function (ok, erro) {
      var r = new FileReader();
      r.onerror = erro;
      r.onload = function () {
        var im = new Image();
        im.onerror = erro;
        im.onload = function () {
          var max = 1600, w = im.naturalWidth, h = im.naturalHeight;
          if (w > max) { h = Math.round(h * max / w); w = max; }
          var c = document.createElement("canvas"); c.width = w; c.height = h;
          var x = c.getContext("2d");
          if (!png) { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); }
          x.drawImage(im, 0, 0, w, h);
          ok(c.toDataURL(png ? "image/png" : "image/jpeg", 0.86));
        };
        im.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  /* ---------- organizar matérias ---------- */
  function acharMateria(id) { for (var i = 0; i < S.arts.length; i++) if (S.arts[i].id === id) return S.arts[i]; return null; }
  function naColuna(c) { return S.arts.filter(function (a) { return Math.min(a.col, S.cols - 1) === c; }); }

  function mover(a, dir) {
    var lista = naColuna(Math.min(a.col, S.cols - 1));
    var i = lista.indexOf(a), j = i + dir;
    if (j < 0 || j >= lista.length) return;
    marcar();
    var outro = lista[j];
    var ia = S.arts.indexOf(a), io = S.arts.indexOf(outro);
    S.arts[ia] = outro; S.arts[io] = a;
    render(); salvar();
  }

  function adicionar() {
    marcar();
    var m;
    if (S.mode === "livre") {
      m = novaMateria(0);
      var corpo = $("#corpo");
      m.x = 0; m.w = 388; m.y = Math.max(0, corpo.offsetHeight - 10);
    } else {
      // vai para a coluna mais curta
      var menor = 0, best = Infinity;
      $$(".col", page).forEach(function (c, i) {
        var h = 0; $$(".art", c).forEach(function (x) { h += x.offsetHeight; });
        if (h < best) { best = h; menor = i; }
      });
      m = novaMateria(menor);
    }
    S.arts.push(m);
    render(); salvar();
    var novo = page.querySelector('.art[data-id="' + m.id + '"] .art-t');
    if (novo) { novo.focus(); novo.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }

  /* arrastar no modo colunas: escolhe coluna e posição */
  function iniciarArraste(e, a, s) {
    if (e.button !== 0) return;
    e.preventDefault();
    if (S.mode === "livre") return arrasteLivre(e, a, s);
    var corpo = $("#corpo"), drop = $("#drop");
    var antes = JSON.stringify(S), destino = null;
    s.classList.add("drag");
    var alvo = e.currentTarget; alvo.setPointerCapture(e.pointerId);
    function mv(ev) {
      var cols = $$(".col", corpo), x = ev.clientX, y = ev.clientY, col = cols[0], dist = Infinity;
      cols.forEach(function (c) {
        var r = c.getBoundingClientRect();
        var d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
        if (d < dist) { dist = d; col = c; }
      });
      var itens = $$(".art", col).filter(function (n) { return n !== s; });
      var antesDe = null;
      for (var i = 0; i < itens.length; i++) { var r = itens[i].getBoundingClientRect(); if (y < r.top + r.height / 2) { antesDe = itens[i]; break; } }
      var cs = getComputedStyle(col);
      var top = antesDe ? antesDe.offsetTop - 14 : (itens.length ? itens[itens.length - 1].offsetTop + itens[itens.length - 1].offsetHeight + 8 : col.offsetTop + 4);
      drop.style.display = "block";
      drop.style.top = top + "px";
      drop.style.left = (col.offsetLeft + parseFloat(cs.paddingLeft)) + "px";
      drop.style.width = (col.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) + "px";
      destino = { col: +col.dataset.col, antes: antesDe ? antesDe.dataset.id : null };
    }
    function up() {
      alvo.removeEventListener("pointermove", mv);
      alvo.removeEventListener("pointerup", up);
      alvo.removeEventListener("pointercancel", up);
      drop.style.display = "none";
      s.classList.remove("drag");
      if (!destino) return;
      historico.push(antes); $("#bDesfazer").disabled = false;
      S.arts.splice(S.arts.indexOf(a), 1);
      a.col = destino.col;
      if (destino.antes) S.arts.splice(S.arts.indexOf(acharMateria(destino.antes)), 0, a);
      else {
        var ult = -1;
        S.arts.forEach(function (x, i) { if (Math.min(x.col, S.cols - 1) === destino.col) ult = i; });
        S.arts.splice(ult + 1, 0, a);
      }
      render(); salvar();
    }
    alvo.addEventListener("pointermove", mv);
    alvo.addEventListener("pointerup", up);
    alvo.addEventListener("pointercancel", up);
  }

  /* ---------- modo livre ---------- */
  var GRADE = 10;
  function largCorpo() { var c = $("#corpo"); return c ? c.clientWidth : 820; }
  function posicionarLivre() {
    S.arts.forEach(function (a) {
      var n = page.querySelector('.art[data-id="' + a.id + '"]');
      if (!n) return;
      n.style.left = a.x + "px"; n.style.top = a.y + "px"; n.style.width = a.w + "px";
    });
  }
  function ajustarAltura() {
    var corpo = $("#corpo");
    if (!corpo || S.mode !== "livre") return;
    var h = 120;
    $$(".art", corpo).forEach(function (n) { h = Math.max(h, n.offsetTop + n.offsetHeight); });
    corpo.style.height = (h + 20) + "px";
  }
  function medirColunas() {
    // Antes de ir para o modo livre, guarda onde cada matéria está nas colunas
    var corpo = $("#corpo"), cr = corpo.getBoundingClientRect();
    S.arts.forEach(function (a) {
      if (a.x != null) return;
      var n = page.querySelector('.art[data-id="' + a.id + '"]');
      if (!n) { a.x = 0; a.y = 0; a.w = 388; return; }
      var r = n.getBoundingClientRect();
      a.x = Math.round(r.left - cr.left); a.y = Math.round(r.top - cr.top); a.w = Math.round(r.width);
    });
  }
  function arrasteLivre(e, a, s) {
    var antes = JSON.stringify(S), mexeu = false;
    var x0 = e.clientX, y0 = e.clientY, ox = a.x, oy = a.y;
    var alvo = e.currentTarget; alvo.setPointerCapture(e.pointerId);
    s.classList.add("drag"); s.style.zIndex = 10;
    function mv(ev) {
      mexeu = true;
      a.x = Math.max(0, Math.min(largCorpo() - a.w, Math.round((ox + ev.clientX - x0) / GRADE) * GRADE));
      a.y = Math.max(0, Math.round((oy + ev.clientY - y0) / GRADE) * GRADE);
      s.style.left = a.x + "px"; s.style.top = a.y + "px";
      ajustarAltura();
    }
    function up() {
      alvo.removeEventListener("pointermove", mv); alvo.removeEventListener("pointerup", up); alvo.removeEventListener("pointercancel", up);
      s.classList.remove("drag"); s.style.zIndex = "";
      if (mexeu) {
        historico.push(antes); $("#bDesfazer").disabled = false;
        // a matéria arrastada vai para a frente das outras
        S.arts.splice(S.arts.indexOf(a), 1); S.arts.push(a);
        render(); salvar();
      }
    }
    alvo.addEventListener("pointermove", mv); alvo.addEventListener("pointerup", up); alvo.addEventListener("pointercancel", up);
  }
  function iniciarLargura(e, a, s) {
    if (e.button !== 0 || S.mode !== "livre") return;
    e.preventDefault();
    var antes = JSON.stringify(S), x0 = e.clientX, ow = a.w, mexeu = false;
    var alvo = e.currentTarget; alvo.setPointerCapture(e.pointerId);
    s.classList.add("drag");
    function mv(ev) {
      mexeu = true;
      a.w = Math.max(160, Math.min(largCorpo() - a.x, Math.round((ow + ev.clientX - x0) / GRADE) * GRADE));
      s.style.width = a.w + "px"; ajustarAltura();
    }
    function up() {
      alvo.removeEventListener("pointermove", mv); alvo.removeEventListener("pointerup", up); alvo.removeEventListener("pointercancel", up);
      s.classList.remove("drag");
      if (mexeu) { historico.push(antes); $("#bDesfazer").disabled = false; salvar(); }
    }
    alvo.addEventListener("pointermove", mv); alvo.addEventListener("pointerup", up); alvo.addEventListener("pointercancel", up);
  }
  if (window.ResizeObserver) new ResizeObserver(function () { ajustarAltura(); }).observe(page);

  /* ---------- botões da barra ---------- */
  $("#bAdd").onclick = adicionar;
  $("#bDesfazer").onclick = desfazer;
  $$("[data-cols]").forEach(function (b) {
    b.onclick = function () { if (S.cols === +b.dataset.cols) return; marcar(); S.cols = +b.dataset.cols; render(); salvar(); };
  });
  $("#bLivre").onclick = function () {
    marcar();
    if (S.mode === "livre") { S.mode = "colunas"; }
    else { medirColunas(); S.mode = "livre"; toast("Modo livre: arraste pela alça ⠿ e mude a largura pela borda direita."); }
    render(); salvar();
  };

  $("#bNova").onclick = function () {
    if (!confirm("Começar uma edição nova? A atual some deste navegador (salve o arquivo antes, se quiser guardar).")) return;
    marcar();
    var hoje = new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
    var n = (S.num.match(/\d+/) || [0])[0];
    S = {
      v: 1, name: S.name, logo: S.logo, date: hoje, tag: S.tag,
      num: S.num.replace(/\d+/, String(+n + 1)) || "Edição nº 1",
      title: "", sub: "", foot: hoje + " · " + S.name, cols: S.cols, mode: "colunas",
      arts: [{ id: uid(), col: 0, k: "Destaque", t: "", img: "", b: "" }].concat(S.cols > 1 ? [{ id: uid(), col: 1, k: "", t: "", img: "", b: "" }] : [])
    };
    render(); salvar(true);
    var t = $(".pg-title"); if (t) t.focus();
  };

  function nomeArquivo(ext) {
    var base = (S.num + " " + S.date).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
    return "chanteclair-" + (base || "edicao") + "." + ext;
  }
  function baixar(blob, nome) {
    var u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = nome; document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }

  $("#bSalvar").onclick = function () {
    baixar(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" }), nomeArquivo("json"));
    toast("Arquivo salvo. Use “Abrir” para continuar editando depois.");
  };
  $("#bAbrir").onclick = function () { $("#fJson").value = ""; $("#fJson").click(); };
  $("#fJson").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try { var d = JSON.parse(r.result); marcar(); S = normalizar(d); render(); salvar(true); toast("Edição aberta."); }
      catch (e) { toast("Esse arquivo não é uma edição do jornal."); }
    };
    r.readAsText(f);
  });

  /* ---------- exportar ---------- */
  function gerarImagem() {
    if (!window.htmlToImage) return Promise.reject(new Error("sem biblioteca"));
    document.activeElement && document.activeElement.blur && document.activeElement.blur();
    document.body.classList.add("exportando");
    var fim = function () { document.body.classList.remove("exportando"); };
    return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      return htmlToImage.toBlob(page, { pixelRatio: 2, backgroundColor: "#ffffff", width: page.offsetWidth, height: page.offsetHeight, style: { margin: "0", boxShadow: "none" } });
    }).then(function (b) { fim(); return b; }, function (e) { fim(); throw e; });
  }
  function ocupado(btn, t) { var o = btn.textContent; btn.textContent = t; btn.disabled = true; return function () { btn.textContent = o; btn.disabled = false; }; }

  $("#bCopiar").onclick = function () {
    var btn = this, volta = ocupado(btn, "Gerando…");
    if (!navigator.clipboard || !window.ClipboardItem) {
      gerarImagem().then(function (b) { volta(); baixar(b, nomeArquivo("png")); toast("Este navegador não copia imagem: baixei o PNG."); }, function () { volta(); toast("Não foi possível gerar a imagem."); });
      return;
    }
    // Promise dentro do ClipboardItem mantém o gesto do clique (necessário no Safari)
    var p = gerarImagem(), escrita;
    try { escrita = navigator.clipboard.write([new ClipboardItem({ "image/png": p })]); }
    catch (e) { escrita = Promise.reject(e); }
    escrita.then(function () {
      volta(); toast("Imagem copiada. É só colar (Ctrl+V) no e-mail ou no SharePoint.");
    }, function () {
      p.then(function (b) { volta(); baixar(b, nomeArquivo("png")); toast("Não deu para copiar: baixei o PNG."); }, function () { volta(); toast("Não foi possível gerar a imagem."); });
    });
  };
  $("#bPng").onclick = function () {
    var volta = ocupado(this, "Gerando…");
    gerarImagem().then(function (b) { volta(); baixar(b, nomeArquivo("png")); }, function () { volta(); toast("Não foi possível gerar a imagem."); });
  };
  $("#bPdf").onclick = function () { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.print(); };

  function paraDataUrl(src) {
    if (/^data:/.test(src)) return Promise.resolve(src);
    return fetch(src).then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.readAsDataURL(b); });
    }).catch(function () { return new URL(src, location.href).href; });
  }
  $("#bHtml").onclick = function () {
    var volta = ocupado(this, "Gerando…");
    var clone = page.cloneNode(true);
    $$(".no-export, .drop", clone).forEach(function (n) { n.remove(); });
    $$("[contenteditable]", clone).forEach(function (n) { n.removeAttribute("contenteditable"); n.removeAttribute("spellcheck"); n.removeAttribute("data-ph"); });
    $$("[data-f],[data-a],[data-id],[data-col]", clone).forEach(function (n) { delete n.dataset.f; delete n.dataset.a; delete n.dataset.id; delete n.dataset.col; });
    $$(".pg-sub", clone).forEach(function (n) { if (!n.textContent.trim()) n.remove(); });
    clone.removeAttribute("id");
    var imgs = $$("img", clone);
    Promise.all(imgs.map(function (i) { return paraDataUrl(i.getAttribute("src")).then(function (u) { i.setAttribute("src", u); }); })).then(function () {
      var css = $("#pagina-css").textContent + "\nbody{margin:0;background:#e8e6e1}.pg{margin:24px auto}.pg-free{background:#fff}";
      var html = '<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' +
        esc(S.name + " · " + S.num) + '</title>\n<link rel="stylesheet" href="' + $("#fontes").href.replace(/&/g, "&amp;") + '">\n<style>\n' + css + '\n</style>\n</head>\n<body>\n' +
        clone.outerHTML + '\n</body>\n</html>\n';
      volta(); baixar(new Blob([html], { type: "text/html" }), nomeArquivo("html"));
    });
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Ctrl+Z fora dos textos desfaz mudanças de layout
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !(e.target.isContentEditable)) { e.preventDefault(); desfazer(); }
  });

  render();
  status(localStorage.getItem(CHAVE) ? "Rascunho carregado" : "Edição de exemplo");
})();
