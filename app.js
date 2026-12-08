/* The Chanteclair · editor do jornal
   Site estático: tudo roda no navegador. A edição fica salva no navegador
   (localStorage) e pode ser guardada/aberta como arquivo .json. */
(function () {
  "use strict";

  var CHAVE = "chanteclair-jornal:v1";
  var CHAVE_AVISO = "chanteclair-jornal:aviso-ok";
  var LOGO_PADRAO = "assets/logo-chanteclair.png";
  var PAPEIS = {
    creme: { papel: "#f3ecdc", quadro: "#e9dfc8", fioc: "#b9ad93" },
    antigo: { papel: "#e8dcbf", quadro: "#dccdaa", fioc: "#a99b7b" },
    branco: { papel: "#ffffff", quadro: "#eef0f3", fioc: "#c9ccd2" }
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- ícones ---------- */
  var IC = {
    mv: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>',
    img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 8"/></svg>',
    dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'
  };

  /* ---------- edição de exemplo ---------- */
  function exemplo() {
    return {
      v: 1,
      name: "The Chanteclair News",
      logo: LOGO_PADRAO,
      date: "7 de dezembro de 2026",
      tag: "Notícias da Chanteclair",
      num: "Edição nº 1",
      title: "Nova companhia aérea parceira Air Uniqon e destaque para a Myanmar Airways",
      sub: "",
      foot: "7 de dezembro de 2026 · The Chanteclair News",
      cols: 2,
      mode: "colunas",
      papel: "creme",
      arts: [
        { id: uid(), col: 0, k: "Destaque", t: "Air Uniqon", img: "assets/exemplo-aviao.png",
          b: '<p style="text-align: justify;">Fundada em 2025, a Air Uniqon é uma companhia aérea virtual alemã especializada em viagens aéreas regionais de passageiros. Com sede em Rüthnick, Alemanha, a empresa conecta Friedrichshafen (FDH) às cidades alemãs de Berlim (BER), Hamburgo (HAM) e Sylt (GWT). Voos físicos são operados pela companhia aérea regional alemã Avanti Air (4A) utilizando uma aeronave Bombardier Dash 8-400 de 78 lugares. Tanto serviços de classe Econômica quanto Classe Executiva estão disponíveis para reserva sob o código H1. Edição em HR-169 agora.</p><p>Descubra nossa lista completa de transportadoras parceiras <a href="#">aqui</a>.</p>' },
        { id: uid(), col: 1, k: "Tarifas especiais", t: "Myanmar Airways International", img: "",
          b: '<p>Descubra as tarifas atraentes da Myanmar Airways International.</p><p>Ao longo de dezembro, aproveite tarifas especiais com a Myanmar Airways International (8M) e ofereça aos seus clientes opções de viagem atraentes de Yangon para destinos por todo o Sudeste Asiático. Edição no HR-169 em dezembro.</p><div class="quadro"><div class="quadro-t">Rotas</div><p>Yangon (RGN) ↔ Bangkok (BKK)</p><p>Yangon (RGN) ↔ Bangkok Don Mueang (DMK)</p><p>Yangon (RGN) ↔ Chiang Mai (CNX)</p><p>Yangon (RGN) ↔ Singapura (SIN)</p><p>Yangon (RGN) ↔ Kuala Lumpur (KUL)</p><p>Yangon (RGN) ↔ Kratie (KTI)</p><p>Yangon (RGN) ↔ Hanói (HAN)</p><p>Yangon (RGN) ↔ Da Nang (PAI)</p></div><p><b>Período de viagem:</b> 1 dez 2026 – 27 mar 2027</p><p>Não perca essa oportunidade de oferecer aos seus clientes ótimas opções de viagem com a Myanmar Airways International.</p>' }
      ]
    };
  }
  function novaMateria(col) { return { id: uid(), col: col || 0, k: "", t: "", img: "", b: "" }; }
  function uid() { return "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- limpeza de HTML (só o que o jornal usa) ---------- */
  var TAGS = { P: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, A: 1, UL: 1, OL: 1, LI: 1, DIV: 1, IMG: 1 };
  var TAMANHOS = { "33%": 1, "50%": 1, "100%": 1 };
  function limparHtml(html) {
    var doc = new DOMParser().parseFromString("<body>" + (html || "") + "</body>", "text/html");
    (function walk(node) {
      $$(":scope > *", node).forEach(function (el) {
        var tag = el.tagName;
        if (!TAGS[tag]) {
          if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|TEMPLATE|LINK|META|svg)$/.test(tag)) { el.remove(); return; }
          walk(el);
          while (el.firstChild) el.parentNode.insertBefore(el.firstChild, el);
          el.remove();
          return;
        }
        var align = (el.style && el.style.textAlign) || "";
        var largura = (el.style && el.style.width) || "";
        var cls = el.getAttribute("class") || "";
        var href = el.getAttribute("href");
        var src = el.getAttribute("src");
        Array.prototype.slice.call(el.attributes).forEach(function (a) { el.removeAttribute(a.name); });
        if (tag === "IMG") {
          if (!src || !srcOk(src)) { el.remove(); return; }
          el.setAttribute("src", src); el.setAttribute("alt", "");
          if (TAMANHOS[largura]) el.style.width = largura;
          return;
        }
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
      // nome antigo em maiúsculas fica ilegível na fonte gótica
      name: d.name === "THE CHANTECLAIR" || d.name == null ? e.name : txt(d.name, 80),
      logo: srcOk(d.logo) && d.logo ? d.logo : LOGO_PADRAO,
      date: txt(d.date, 120), tag: txt(d.tag, 160), num: txt(d.num, 80),
      title: txt(d.title, 400), sub: txt(d.sub, 600), foot: txt(d.foot, 240),
      cols: [1, 2, 3].indexOf(+d.cols) >= 0 ? +d.cols : 2,
      mode: d.mode === "livre" ? "livre" : "colunas",
      papel: PAPEIS[d.papel] ? d.papel : "creme",
      arts: []
    };
    (Array.isArray(d.arts) ? d.arts : []).slice(0, 40).forEach(function (a) {
      if (!a || typeof a !== "object") return;
      var m = {
        id: /^[\w-]{1,40}$/.test(a.id) ? a.id : uid(),
        col: Math.max(0, Math.min(2, Math.floor(+a.col) || 0)),
        k: txt(a.k, 80), t: txt(a.t, 300),
        img: srcOk(a.img) ? a.img : "",
        b: limparHtml(String(a.b || "").slice(0, 8000000))
      };
      if (a.x != null && isFinite(+a.x) && isFinite(+a.y) && isFinite(+a.w)) { m.x = +a.x; m.y = +a.y; m.w = +a.w; }
      o.arts.push(m);
    });
    return o;
  }

  /* ---------- estado, salvamento e desfazer ---------- */
  var S;
  try { var bruto = localStorage.getItem(CHAVE); S = bruto ? normalizar(JSON.parse(bruto)) : exemplo(); }
  catch (e) { S = exemplo(); }

  var historico = [];
  function marcar() {
    historico.push(JSON.stringify(S));
    if (historico.length > 40) historico.shift();
  }
  function desfazer() {
    if (!historico.length) { toast("Não há mais nada para desfazer."); return; }
    S = JSON.parse(historico.pop());
    render(); salvar();
  }

  var tSalvar = null;
  function salvar(agora) {
    clearTimeout(tSalvar);
    var f = function () {
      try { localStorage.setItem(CHAVE, JSON.stringify(S)); status("Tudo salvo", true); }
      catch (e) { status("Não coube no navegador: use “Salvar no computador”"); toast("As imagens estão grandes demais para guardar no navegador. Clique em “Salvar no computador” para não perder o trabalho."); }
    };
    if (agora) f(); else { status("Salvando…"); tSalvar = setTimeout(f, 400); }
  }
  function status(t, ok) { $("#status").innerHTML = (ok ? IC.ok : "") + "<span></span>"; $("#status span").textContent = t; }

  var tToast = null;
  function toast(t, acao) {
    var el = $("#toast");
    el.replaceChildren(document.createTextNode(t));
    if (acao) {
      var b = document.createElement("button");
      b.className = "bp"; b.type = "button"; b.textContent = acao.label;
      b.onclick = function () { el.classList.remove("show"); acao.fn(); };
      el.appendChild(b);
    }
    el.classList.add("show");
    clearTimeout(tToast);
    tToast = setTimeout(function () { el.classList.remove("show"); }, acao ? 8000 : 5000);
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
  function botao(cls, ic, texto, titulo, fn) {
    var b = el("button", cls, { type: "button", title: titulo || texto });
    b.innerHTML = (ic ? IC[ic] : "") + "<span></span>";
    b.lastChild.textContent = texto;
    if (fn) b.onclick = fn;
    return b;
  }

  // O nome do jornal diminui sozinho até caber na largura da página
  function ajustarNome() {
    var h = page.querySelector(".pg-name");
    if (!h) return;
    var tam = 64;
    h.classList.remove("quebra");
    h.style.fontSize = tam + "px";
    while (h.scrollWidth > h.clientWidth + 1 && tam > 30) { tam -= 2; h.style.fontSize = tam + "px"; }
    if (h.scrollWidth > h.clientWidth + 1) h.classList.add("quebra");
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajustarNome(); });

  function render() {
    esconderImgbar();
    page.replaceChildren();
    var cor = PAPEIS[S.papel] || PAPEIS.creme;
    page.style.setProperty("--papel", cor.papel);
    page.style.setProperty("--quadro", cor.quadro);
    page.style.setProperty("--fioc", cor.fioc);

    var head = el("header", "pg-head");
    var lw = el("div", "pg-logo-w");
    var logo = el("img", "pg-logo", { alt: "Chanteclair by Flytour" });
    logo.src = S.logo || LOGO_PADRAO;
    var lb = botao("at logo-b no-export", "img", "Trocar logo", "Trocar o logo do jornal", function () {
      pedirImagem(function (url) { marcar(); S.logo = url; render(); salvar(); }, true);
    });
    lw.append(logo, lb);
    var nome = editavel("h1", "pg-name", "name", "Nome do jornal");
    nome.textContent = S.name;
    head.append(lw, nome);

    var linha = el("div", "pg-line");
    [["date", "Data"], ["tag", "Frase"], ["num", "Edição nº"]].forEach(function (c) {
      var s = editavel("span", "", c[0], c[1]); s.textContent = S[c[0]]; linha.append(s);
    });

    var lead = el("div", "pg-lead");
    var tt = editavel("h2", "pg-title", "title", "Clique aqui e escreva a manchete");
    tt.textContent = S.title;
    var sub = editavel("p", "pg-sub", "sub", "Subtítulo (se não quiser, deixe em branco que ele some)");
    sub.textContent = S.sub;
    lead.append(tt, sub);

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
    var drop = el("span", "drop no-export"); drop.id = "drop";
    body.append(drop);

    var foot = editavel("footer", "pg-foot", "foot", "Rodapé");
    foot.textContent = S.foot;

    page.append(head, linha, lead, body, foot);

    ajustarNome();
    if (S.mode === "livre") { posicionarLivre(); ajustarAltura(); }
    $$("[data-cols]").forEach(function (b) { b.classList.toggle("on", S.mode !== "livre" && +b.dataset.cols === S.cols); b.disabled = S.mode === "livre"; });
    $$("[data-papel]").forEach(function (b) { b.classList.toggle("on", b.dataset.papel === S.papel); });
    $("#bLivre").classList.toggle("on", S.mode === "livre");
    $("#bLivreT").textContent = S.mode === "livre" ? "Voltar às colunas" : "Mover à vontade";
  }

  function materia(a) {
    var s = el("section", "art"); s.dataset.id = a.id;

    var tools = el("div", "art-tools no-export");
    var mv = botao("at mv", "mv", "Mover", "Segure e arraste para mudar a matéria de lugar");
    mv.addEventListener("pointerdown", function (e) { iniciarArraste(e, a, s); });
    tools.append(mv);
    if (S.mode !== "livre") {
      tools.append(botao("at", "up", "Subir", "Passar esta matéria para cima", function () { mover(a, -1); }));
      tools.append(botao("at", "down", "Descer", "Passar esta matéria para baixo", function () { mover(a, 1); }));
    }
    tools.append(botao("at", "img", a.img ? "Trocar foto" : "Pôr foto", "Foto grande no alto da matéria", function () {
      pedirImagem(function (url) { marcar(); a.img = url; render(); salvar(); });
    }));
    tools.append(botao("at", "dup", "Duplicar", "Fazer uma cópia desta matéria", function () {
      marcar();
      var c = JSON.parse(JSON.stringify(a)); c.id = uid();
      if (c.x != null) { c.x = Math.min(c.x + 20, 820 - c.w); c.y += 20; }
      S.arts.splice(S.arts.indexOf(a) + 1, 0, c); render(); salvar();
    }));
    tools.append(botao("at del", "del", "Apagar", "Apagar esta matéria", function () {
      marcar(); S.arts.splice(S.arts.indexOf(a), 1); render(); salvar();
      toast("Matéria apagada.", { label: "Desfazer", fn: desfazer });
    }));
    s.append(tools);

    var k = editavel("div", "art-k", "k", "Categoria (ex.: Destaque)", true); k.textContent = a.k;
    var t = editavel("h3", "art-t", "t", "Título da matéria", true); t.textContent = a.t;
    s.append(k, t);

    if (a.img) {
      var fig = el("figure", "art-fig");
      var im = el("img", "", { alt: "" }); im.src = a.img;
      im.addEventListener("load", ajustarAltura);
      var ft = el("div", "fig-tools no-export");
      ft.append(botao("at", "img", "Trocar foto", "", function () { pedirImagem(function (url) { marcar(); a.img = url; render(); salvar(); }); }));
      ft.append(botao("at del", "del", "Tirar foto", "", function () { marcar(); a.img = ""; render(); salvar(); }));
      fig.append(im, ft);
      s.append(fig);
    }

    var b = editavel("div", "art-b", "b", "Escreva o texto da matéria aqui. Aperte Enter para começar outro parágrafo.", true);
    b.innerHTML = a.b;
    $$("img", b).forEach(function (i) { i.addEventListener("load", ajustarAltura); });
    s.append(b);

    var rs = el("div", "art-rs no-export", { title: "Arraste para deixar a matéria mais larga ou mais estreita" });
    rs.addEventListener("pointerdown", function (e) { iniciarLargura(e, a, s); });
    s.append(rs);
    return s;
  }

  /* ---------- edição de texto ---------- */
  try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) {}

  function registrar(t) {
    if (!t || !t.dataset) return;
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
  }
  page.addEventListener("input", function (e) { if (e.target.classList && e.target.classList.contains("pg-name")) ajustarNome(); registrar(e.target); });

  // Títulos e campos de uma linha só: Enter termina a edição
  page.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.isContentEditable && !e.target.closest(".art-b")) { e.preventDefault(); e.target.blur(); }
  });

  // Colar: imagem (print) entra como imagem; texto entra sem a formatação do Word/Outlook
  page.addEventListener("paste", function (e) {
    var alvo = e.target.closest && e.target.closest("[contenteditable]");
    if (!alvo) return;
    var dados = e.clipboardData || window.clipboardData;
    var arquivo = null;
    if (dados && dados.items) for (var i = 0; i < dados.items.length; i++) {
      if (dados.items[i].kind === "file" && /^image\//.test(dados.items[i].type)) { arquivo = dados.items[i].getAsFile(); break; }
    }
    e.preventDefault();
    if (arquivo) {
      if (!alvo.classList.contains("art-b")) { toast("Para colar uma imagem, clique antes dentro do texto de uma matéria."); return; }
      var faixa = cursorAtual();
      reduzir(arquivo, false).then(function (url) { inserirImagem(url, faixa); });
      return;
    }
    var texto = (dados && dados.getData("text/plain")) || "";
    if (!alvo.classList.contains("art-b")) texto = texto.replace(/\s*\n\s*/g, " ");
    document.execCommand("insertText", false, texto);
  });

  // Lembra onde o cursor estava no texto (o botão "Imagem" abre uma janela e o cursor se perde)
  var ultimoCursor = null;
  document.addEventListener("selectionchange", function () {
    var sel = window.getSelection();
    if (!sel.rangeCount) return;
    var n = sel.anchorNode; n = n && (n.nodeType === 1 ? n : n.parentElement);
    if (n && n.closest && n.closest(".art-b")) ultimoCursor = sel.getRangeAt(0).cloneRange();
  });
  function cursorAtual() {
    var sel = window.getSelection();
    if (sel.rangeCount) {
      var n = sel.anchorNode; n = n && (n.nodeType === 1 ? n : n.parentElement);
      if (n && n.closest && n.closest(".art-b")) return sel.getRangeAt(0).cloneRange();
    }
    return ultimoCursor && document.contains(ultimoCursor.startContainer) ? ultimoCursor : null;
  }
  function inserirImagem(url, faixa) {
    if (!faixa || !document.contains(faixa.startContainer)) return false;
    var caixa = faixa.startContainer.nodeType === 1 ? faixa.startContainer : faixa.startContainer.parentElement;
    caixa = caixa.closest(".art-b");
    if (!caixa) return false;
    caixa.focus();
    var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(faixa);
    document.execCommand("insertHTML", false, '<img src="' + url + '" alt="" style="width: 100%;"><p><br></p>');
    registrar(caixa);
    return true;
  }

  function campoTextoAtivo() {
    var sel = window.getSelection();
    if (!sel.rangeCount) return null;
    var n = sel.anchorNode;
    n = n && (n.nodeType === 1 ? n : n.parentElement);
    return n && n.closest ? n.closest(".art-b") : null;
  }

  $$("[data-cmd]").forEach(function (b) {
    b.addEventListener("mousedown", function (e) { e.preventDefault(); });
    b.addEventListener("click", function () {
      var alvo = campoTextoAtivo();
      if (!alvo) { toast("Primeiro clique dentro do texto de uma matéria (e selecione as palavras, se for formatar)."); return; }
      var cmd = b.dataset.cmd;
      if (cmd === "link") {
        if (window.getSelection().isCollapsed) { toast("Selecione com o mouse as palavras que vão virar link."); return; }
        var url = prompt("Cole aqui o endereço do link (por exemplo, www.flytour.com.br):", "");
        if (!url) return;
        url = url.trim();
        if (!/^(https?:|mailto:)/i.test(url)) url = (/@/.test(url) && !/\//.test(url) ? "mailto:" : "https://") + url;
        document.execCommand("createLink", false, url);
      } else if (cmd === "quadro") {
        var sel = window.getSelection(), n = sel.anchorNode;
        n = n && (n.nodeType === 1 ? n : n.parentElement);
        var q = n && n.closest(".quadro");
        if (q) { var r = document.createRange(); r.setStartAfter(q); r.collapse(true); sel.removeAllRanges(); sel.addRange(r); }
        document.execCommand("insertHTML", false, '<div class="quadro"><div class="quadro-t">Título do quadro</div><p>Item 1</p><p>Item 2</p></div><p><br></p>');
      } else {
        document.execCommand(cmd, false, null);
      }
      registrar(alvo);
    });
  });

  /* ---------- imagens ---------- */
  var fImg = $("#fImg"), cbImg = null, imgPng = false;
  function pedirImagem(cb, manterPng) { cbImg = cb; imgPng = !!manterPng; fImg.value = ""; fImg.click(); }
  fImg.addEventListener("change", function () {
    var f = fImg.files && fImg.files[0];
    if (!f || !cbImg) return;
    if (!/^image\//.test(f.type)) { toast("Esse arquivo não é uma imagem. Escolha uma foto (JPG ou PNG)."); return; }
    reduzir(f, imgPng || (f.type === "image/png" && f.size < 400000)).then(cbImg).catch(function () { toast("Não consegui abrir essa imagem. Tente outra."); });
  });
  // Diminui a imagem para no máximo 1600 px de largura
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

  // Botão "Imagem": coloca a imagem onde está o cursor (como no Word)
  $("#bImg").addEventListener("mousedown", function (e) { e.preventDefault(); });
  $("#bImg").onclick = function () {
    var faixa = cursorAtual();
    if (!faixa) { toast("Clique primeiro dentro do texto de uma matéria, no lugar onde a imagem deve entrar."); return; }
    pedirImagem(function (url) {
      if (!inserirImagem(url, faixa)) toast("Não encontrei o lugar da imagem. Clique no texto e tente de novo.");
    });
  };

  // Clicar numa imagem do texto mostra os tamanhos
  var imgbar = $("#imgbar"), imgSel = null;
  function esconderImgbar() { if (imgSel) imgSel.classList.remove("sel"); imgSel = null; imgbar.classList.remove("show"); }
  page.addEventListener("click", function (e) {
    var im = e.target.closest && e.target.closest(".art-b img");
    if (!im) { esconderImgbar(); return; }
    esconderImgbar();
    imgSel = im; im.classList.add("sel");
    var r = im.getBoundingClientRect();
    imgbar.style.left = (r.left + window.scrollX + 6) + "px";
    imgbar.style.top = (r.top + window.scrollY + 6) + "px";
    imgbar.classList.add("show");
  });
  $$("[data-tam]", imgbar).forEach(function (b) {
    b.addEventListener("mousedown", function (e) { e.preventDefault(); });
    b.onclick = function () {
      if (!imgSel) return;
      var caixa = imgSel.closest(".art-b");
      if (b.dataset.tam === "x") imgSel.remove(); else imgSel.style.width = b.dataset.tam;
      esconderImgbar();
      registrar(caixa);
    };
  });
  document.addEventListener("keydown", function (e) {
    if (!imgSel) return;
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); var c = imgSel.closest(".art-b"); imgSel.remove(); esconderImgbar(); registrar(c); }
    else if (e.key === "Escape") esconderImgbar();
  });

  // Arrastar uma foto do computador para cima de uma matéria
  page.addEventListener("dragover", function (e) {
    var art = e.target.closest && e.target.closest(".art");
    if (!art || !e.dataTransfer || Array.prototype.indexOf.call(e.dataTransfer.types, "Files") < 0) return;
    e.preventDefault();
    $$(".art.solta").forEach(function (n) { if (n !== art) n.classList.remove("solta"); });
    art.classList.add("solta");
  });
  page.addEventListener("dragleave", function (e) { if (e.target.classList && e.target.classList.contains("art")) e.target.classList.remove("solta"); });
  page.addEventListener("drop", function (e) {
    $$(".art.solta").forEach(function (n) { n.classList.remove("solta"); });
    var art = e.target.closest && e.target.closest(".art");
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!art || !f) return;
    e.preventDefault();
    if (!/^image\//.test(f.type)) { toast("Só dá para soltar imagens aqui."); return; }
    var a = acharMateria(art.dataset.id);
    var faixa = null;
    if (e.target.closest(".art-b") && document.caretRangeFromPoint) faixa = document.caretRangeFromPoint(e.clientX, e.clientY);
    reduzir(f, false).then(function (url) {
      if (faixa && inserirImagem(url, faixa)) return;
      marcar(); a.img = url; render(); salvar();
    });
  });

  /* ---------- organizar matérias ---------- */
  function acharMateria(id) { for (var i = 0; i < S.arts.length; i++) if (S.arts[i].id === id) return S.arts[i]; return null; }
  function naColuna(c) { return S.arts.filter(function (a) { return Math.min(a.col, S.cols - 1) === c; }); }

  function mover(a, dir) {
    var lista = naColuna(Math.min(a.col, S.cols - 1));
    var i = lista.indexOf(a), j = i + dir;
    if (j < 0 || j >= lista.length) { toast(dir < 0 ? "Esta matéria já é a primeira da coluna." : "Esta matéria já é a última da coluna."); return; }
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
      // entra na coluna mais curta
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
    toast("Matéria nova criada. Escreva o título e depois o texto.");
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
      historico.push(antes);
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

  /* ---------- mover à vontade (modo livre) ---------- */
  var GRADE = 10;
  function largCorpo() { var c = $("#corpo"); return c ? c.clientWidth : 820; }
  function posicionarLivre() {
    S.arts.forEach(function (a) {
      var n = page.querySelector('.art[data-id="' + a.id + '"]');
      if (!n) return;
      n.style.left = a.x + "px"; n.style.top = a.y + "px"; n.style.width = a.w + "px";
      n.classList.toggle("dir", a.x + 540 > 820);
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
        historico.push(antes);
        S.arts.splice(S.arts.indexOf(a), 1); S.arts.push(a);   // a matéria arrastada fica por cima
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
      if (mexeu) { historico.push(antes); salvar(); }
    }
    alvo.addEventListener("pointermove", mv); alvo.addEventListener("pointerup", up); alvo.addEventListener("pointercancel", up);
  }
  if (window.ResizeObserver) new ResizeObserver(function () { ajustarAltura(); }).observe(page);

  /* ---------- botões da faixa ---------- */
  $("#bAdd").onclick = adicionar;
  $("#bDesfazer").addEventListener("mousedown", function (e) { e.preventDefault(); });
  $("#bDesfazer").onclick = function () {
    // dentro de um texto, desfaz a digitação; fora, desfaz a última mudança de página
    var a = document.activeElement;
    if (a && a.isContentEditable && document.queryCommandEnabled("undo")) { document.execCommand("undo"); registrar(a); }
    else desfazer();
  };
  $$("[data-cols]").forEach(function (b) {
    b.onclick = function () { if (S.cols === +b.dataset.cols) return; marcar(); S.cols = +b.dataset.cols; render(); salvar(); };
  });
  $$("[data-papel]").forEach(function (b) {
    b.onclick = function () { if (S.papel === b.dataset.papel) return; marcar(); S.papel = b.dataset.papel; render(); salvar(); };
  });
  $("#bLivre").onclick = function () {
    marcar();
    if (S.mode === "livre") { S.mode = "colunas"; toast("Voltou para as colunas."); }
    else { medirColunas(); S.mode = "livre"; toast("Agora segure o botão “Mover” de uma matéria e arraste para onde quiser."); }
    render(); salvar();
  };

  $("#bNova").onclick = function () {
    if (!confirm("Começar uma edição nova?\n\nA edição que está na tela vai ser apagada daqui.\nSe quiser guardar, clique em Cancelar e depois em “Salvar no computador”.")) return;
    marcar();
    var hoje = new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
    var n = (S.num.match(/\d+/) || [0])[0];
    S = {
      v: 1, name: S.name, logo: S.logo, date: hoje, tag: S.tag,
      num: /\d+/.test(S.num) ? S.num.replace(/\d+/, String(+n + 1)) : "Edição nº 1",
      title: "", sub: "", foot: hoje + " · " + S.name, cols: S.cols, mode: "colunas", papel: S.papel,
      arts: [{ id: uid(), col: 0, k: "Destaque", t: "", img: "", b: "" }].concat(S.cols > 1 ? [{ id: uid(), col: 1, k: "", t: "", img: "", b: "" }] : [])
    };
    render(); salvar(true);
    var t = $(".pg-title"); if (t) t.focus();
    toast("Edição nova pronta. Comece pela manchete.");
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
    toast("Pronto! O arquivo foi para a pasta Downloads. Para continuar depois, use “Abrir”.");
  };
  $("#bAbrir").onclick = function () { $("#fJson").value = ""; $("#fJson").click(); };
  $("#fJson").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try { var d = JSON.parse(r.result); marcar(); S = normalizar(d); render(); salvar(true); toast("Edição aberta."); }
      catch (e) { toast("Esse arquivo não é uma edição do jornal. Escolha o arquivo que termina em .json."); }
    };
    r.readAsText(f);
  });

  /* ---------- enviar ---------- */
  function gerarImagem() {
    if (!window.htmlToImage) return Promise.reject(new Error("sem biblioteca"));
    esconderImgbar();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    document.body.classList.add("exportando");
    var fim = function () { document.body.classList.remove("exportando"); };
    return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      return htmlToImage.toBlob(page, { pixelRatio: 2, backgroundColor: (PAPEIS[S.papel] || PAPEIS.creme).papel, width: page.offsetWidth, height: page.offsetHeight, style: { margin: "0", boxShadow: "none" } });
    }).then(function (b) { fim(); return b; }, function (e) { fim(); throw e; });
  }
  function ocupado(btn) { var o = btn.innerHTML; btn.disabled = true; btn.lastChild.textContent = "Aguarde…"; return function () { btn.innerHTML = o; btn.disabled = false; }; }

  $("#bCopiar").onclick = function () {
    var volta = ocupado(this);
    if (!navigator.clipboard || !window.ClipboardItem) {
      gerarImagem().then(function (b) { volta(); baixar(b, nomeArquivo("png")); toast("Este navegador não deixa copiar imagem. Baixei a imagem na pasta Downloads."); }, function () { volta(); toast("Não consegui gerar a imagem. Tente de novo."); });
      return;
    }
    var p = gerarImagem(), escrita;
    try { escrita = navigator.clipboard.write([new ClipboardItem({ "image/png": p })]); }
    catch (e) { escrita = Promise.reject(e); }
    escrita.then(function () {
      volta(); toast("Copiado! Agora abra o e-mail e aperte Ctrl+V para colar.");
    }, function () {
      p.then(function (b) { volta(); baixar(b, nomeArquivo("png")); toast("Não deu para copiar, então baixei a imagem na pasta Downloads."); }, function () { volta(); toast("Não consegui gerar a imagem. Tente de novo."); });
    });
  };
  $("#bPng").onclick = function () {
    var volta = ocupado(this);
    gerarImagem().then(function (b) { volta(); baixar(b, nomeArquivo("png")); toast("A imagem foi para a pasta Downloads."); }, function () { volta(); toast("Não consegui gerar a imagem. Tente de novo."); });
  };
  $("#bPdf").onclick = function () { esconderImgbar(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); window.print(); };

  // Ctrl+Z fora dos textos desfaz mudanças de página
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !(e.target.isContentEditable)) { e.preventDefault(); desfazer(); }
  });

  /* ---------- aviso de boas-vindas ---------- */
  try { if (localStorage.getItem(CHAVE_AVISO)) $("#aviso").hidden = true; } catch (e) {}
  $("#bAvisoOk").onclick = function () { $("#aviso").hidden = true; try { localStorage.setItem(CHAVE_AVISO, "1"); } catch (e) {} };

  render();
  status(localStorage.getItem(CHAVE) ? "Tudo salvo" : "Edição de exemplo", !!localStorage.getItem(CHAVE));
})();
