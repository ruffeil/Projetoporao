/* Componentes e utilitários visuais — equivalente a src/components/app/ui.tsx + toaster (sonner). */
(function () {
  const VS = {
    cta: "bg-accent text-accent-foreground shadow-cta",
    primary: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    success: "bg-success text-success-foreground",
    outline: "border-2 border-input bg-card text-foreground",
    ghost: "bg-muted text-foreground",
  };
  const base = "inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition active:scale-[0.97] disabled:opacity-40";
  /** Classe de um botão (equivale a <Btn v big />). */
  function btnCls(v, big, extra) {
    return `${base} ${big ? "min-h-14 px-5 text-lg" : "min-h-11 px-4 text-sm"} ${VS[v || "primary"]} ${extra || ""}`;
  }

  const TS = {
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-accent",
    info: "bg-info-soft text-secondary",
    muted: "bg-muted text-muted-foreground",
  };
  function pill(tone, html) {
    return `<span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${TS[tone || "muted"]}">${html}</span>`;
  }

  function card(html, cls) {
    return `<div class="rounded-2xl border bg-card shadow-card ${cls || ""}">${html}</div>`;
  }

  function stat(label, value, tone) {
    const c = tone === "success" ? "text-success" : tone === "warning" ? "text-accent" : "text-foreground";
    return `<div class="rounded-2xl border bg-card p-3 shadow-card"><div class="text-xs font-bold text-muted-foreground">${label}</div><div class="num mt-1 text-lg font-extrabold ${c}">${value}</div></div>`;
  }

  /** Campo numérico (NumField). Use id para ler o valor depois. */
  function numField(id, label, suffix, value) {
    return `<label class="block"><span class="text-sm font-bold text-muted-foreground">${label}</span>
      <div class="mt-1 flex items-center rounded-2xl border-2 border-input bg-card px-4 focus-within:border-secondary">
        <input id="${id}" inputmode="decimal" value="${value == null ? "" : value}" class="num h-14 w-full bg-transparent text-2xl font-extrabold outline-none" placeholder="0" />
        <span class="font-bold text-muted-foreground">${suffix}</span>
      </div></label>`;
  }

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  const waLink = (num, msg) => `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;

  // ---------- Toasts (substitui sonner, position top-center richColors) ----------
  function ensureToastRoot() {
    let r = document.getElementById("toast-root");
    if (!r) {
      r = document.createElement("div");
      r.id = "toast-root";
      r.className = "pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-3";
      document.body.appendChild(r);
    }
    return r;
  }
  const TOAST_STYLE = {
    success: "bg-success text-success-foreground",
    error: "bg-destructive text-destructive-foreground",
    warning: "bg-accent text-accent-foreground",
  };
  function showToast(kind, msg, ms) {
    const r = ensureToastRoot();
    const el = document.createElement("div");
    el.className = `pointer-events-auto max-w-md rounded-2xl px-4 py-3 text-sm font-bold shadow-card ${TOAST_STYLE[kind]}`;
    el.textContent = msg;
    el.style.opacity = "0";
    el.style.transform = "translateY(-8px)";
    el.style.transition = "opacity .18s, transform .18s";
    r.appendChild(el);
    requestAnimationFrame(() => { el.style.opacity = "1"; el.style.transform = "translateY(0)"; });
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(-8px)";
      setTimeout(() => el.remove(), 200);
    }, ms || 3000);
  }
  const toast = {
    success: (m) => showToast("success", m),
    error: (m) => showToast("error", m),
    warning: (m, ms) => showToast("warning", m, ms || 6000),
  };

  /** Roda uma ação mostrando sucesso ou o erro em linguagem simples. Retorna true se deu certo. */
  function run(fn, ok) {
    try {
      fn();
      if (ok) toast.success(ok);
      return true;
    } catch (e) {
      if (e && e.status === 409) toast.warning(e.message);
      else toast.error((e && e.message) || "Não deu certo agora.");
      return false;
    }
  }

  // ---------- Sheet (modal que sobe de baixo) ----------
  function sheetRoot() {
    let r = document.getElementById("sheet-root");
    if (!r) { r = document.createElement("div"); r.id = "sheet-root"; document.body.appendChild(r); }
    return r;
  }
  /** Abre um sheet. bodyEl: elemento DOM com o conteúdo. Retorna { close }. */
  function openSheet(title, bodyEl, onClose) {
    const root = sheetRoot();
    root.innerHTML = ""; // um sheet por vez
    const overlay = document.createElement("div");
    overlay.className = "fixed inset-0 z-50 flex items-end justify-center bg-primary/50";
    const panel = document.createElement("div");
    panel.className = "max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card p-5 pb-8";
    panel.innerHTML = `<div class="mb-4 flex items-center justify-between"><h2 class="text-xl font-extrabold">${esc(title)}</h2>
      <button data-close aria-label="Fechar" class="rounded-full bg-muted p-2">${window.icon("X", "h-5 w-5")}</button></div>`;
    panel.appendChild(bodyEl);
    overlay.appendChild(panel);
    root.appendChild(overlay);
    const close = () => { overlay.remove(); if (onClose) onClose(); };
    overlay.addEventListener("click", close);
    panel.addEventListener("click", (e) => e.stopPropagation());
    panel.querySelector("[data-close]").addEventListener("click", close);
    return { close, panel };
  }
  function closeAllSheets() { sheetRoot().innerHTML = ""; }

  window.UI = { btnCls, pill, card, stat, numField, waLink, toast, run, openSheet, closeAllSheets, esc };
})();
