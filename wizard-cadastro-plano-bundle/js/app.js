"use strict";
(() => {
  const STORAGE_KEY = "wizard-cadastro-plano-bundle:v1";

  const STEP_TITLES = [
    "Criar produto",
    "Vincular bundle e campanha",
    "Selecionar plano na pricing",
    "Conteúdo e tradução",
    "Validação inline",
    "Preview e publicar",
  ];

  const STEP_NEXT_LABELS = {
    1: "Continuar → Bundle e campanha",
    2: "Continuar → Selecionar plano",
    3: "Continuar → Conteúdo",
    4: "Continuar → Validação",
    5: "Corrigir e continuar",
    6: "Publicar plano",
  };

  const PRODUCT_GROUPS = ["ExitLag Partner Bundles", "ExitLag Standard", "ExitLag LATAM"];
  const CURRENCY_CODES = ["BRL", "USD", "EUR", "GBP"];
  const ALL_UPGRADES = [
    "ADPS 6M US", "ADPS 12M US", "ADPS Lifetime",
    "ADPS 6M BR", "ADPS 12M BR", "ADPS Lifetime BR",
    "ADPS 3M EU", "ADPS 6M EU",
  ];

  const DUPLICATE_PRESETS = [
    {
      id: "US-ADPS-3M-T2",
      label: "US-ADPS-3M-T2 — ADPS 3 Meses US Tier 2",
      tier: 2,
      group: "ExitLag Partner Bundles",
      currencies: {
        BRL: { enabled: true, price: "175,00" },
        USD: { enabled: true, price: "35,00" },
        EUR: { enabled: false, price: "" },
        GBP: { enabled: false, price: "" },
      },
      upgrades: ["ADPS 6M US", "ADPS 12M US", "ADPS Lifetime"],
    },
    {
      id: "US-ADPS-6M-T2",
      label: "US-ADPS-6M-T2 — ADPS 6 Meses US Tier 2",
      tier: 2,
      group: "ExitLag Partner Bundles",
      currencies: {
        BRL: { enabled: true, price: "320,00" },
        USD: { enabled: true, price: "64,00" },
        EUR: { enabled: false, price: "" },
        GBP: { enabled: false, price: "" },
      },
      upgrades: ["ADPS 12M US", "ADPS Lifetime"],
    },
    {
      id: "EU-ADPS-3M-T3",
      label: "EU-ADPS-3M-T3 — ADPS 3 Meses EU Tier 3",
      tier: 3,
      group: "ExitLag Standard",
      currencies: {
        BRL: { enabled: false, price: "" },
        USD: { enabled: true, price: "39,00" },
        EUR: { enabled: true, price: "36,00" },
        GBP: { enabled: false, price: "" },
      },
      upgrades: ["ADPS 3M EU", "ADPS 6M EU"],
    },
  ];

  const PLAN_CATALOG = [
    { group: "ExitLag Partner Bundles", product: "BR-ADPS-6M-T3", tier: 3 },
    { group: "ExitLag Standard", product: "US-ADPS-3M-T2", tier: 2 },
    { group: "ExitLag Standard", product: "US-ADPS-12M-T1", tier: 1 },
    { group: "ExitLag LATAM", product: "MX-ADPS-3M-T3", tier: 3 },
    { group: "ExitLag LATAM", product: "AR-ADPS-3M-T4", tier: 4 },
  ];

  const COUNTRY_TO_LANG = { "Brasil": "pt-BR", "México": "es", "Argentina": "es", "Estados Unidos": "en", "Portugal": "pt-BR" };
  const COUNTRY_TO_CURRENCY = { "Brasil": "BRL", "México": "USD", "Argentina": "USD", "Estados Unidos": "USD", "Portugal": "EUR" };
  const COUNTRY_FLAG = { "Brasil": "🇧🇷", "México": "🇲🇽", "Argentina": "🇦🇷", "Estados Unidos": "🇺🇸", "Portugal": "🇵🇹" };

  function defaultState() {
    return {
      step: 1,
      maxStepReached: 1,
      status: "draft",
      product: {
        duplicateFrom: DUPLICATE_PRESETS[0].id,
        tier: 3,
        name: "BR-ADPS-3M-T3 — ADPS 3 Meses BR Tier 3",
        group: "ExitLag Partner Bundles",
        currencies: {
          BRL: { enabled: true, price: "175,00" },
          USD: { enabled: true, price: "35,00" },
          EUR: { enabled: false, price: "" },
          GBP: { enabled: false, price: "" },
        },
        upgrades: ["ADPS 6M US", "ADPS 12M US", "ADPS Lifetime"],
      },
      bundleEnabled: true,
      campaignModuleEnabled: true,
      campaign: {
        name: "LATAM Launch — Brasil",
        country: "Brasil",
        date: "2026-07-17",
        advanced: true,
      },
      planTierFilter: null,
      planSearch: "",
      addedPlans: [{ product: "BR-ADPS-3M-T3", tier: 3 }],
      content: {
        activeLang: "pt-BR",
        applyToAll: true,
        langs: {
          "pt-BR": { title: "Assine o ADPS com desconto exclusivo", slug: "/latam-launch-br", banner: "", terms: "" },
          "es": { title: "", slug: "", banner: "", terms: "" },
          "en": { title: "", slug: "", banner: "", terms: "" },
        },
      },
      previewDevice: "desktop",
      previewCountry: "Brasil",
      addingUpgrade: false,
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.product) return defaultState();
      return parsed;
    } catch {
      return defaultState();
    }
  }

  let saveTimer = null;
  function saveState() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
    }, 150);
  }

  // ---------- helpers ----------

  function $(id) { return document.getElementById(id); }

  function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function setValueIfChanged(el, val) {
    if (!el) return;
    if (el.value !== val) el.value = val;
  }

  function setTextIfChanged(el, val) {
    if (!el) return;
    if (el.textContent !== val) el.textContent = val;
  }

  function slugify(str) {
    return String(str ?? "")
      .toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function extractCode(name) {
    const raw = String(name ?? "");
    const idx = raw.indexOf("—");
    const code = idx >= 0 ? raw.slice(0, idx) : raw;
    return code.trim() || "PRODUTO";
  }

  function toast(msg) {
    const el = $("wz-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("wz-show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("wz-show"), 2400);
  }

  function buildProductName(presetId, tier) {
    const parts = presetId.split("-");
    const region = "BR";
    const family = parts[1] || "ADPS";
    const duration = parts[2] || "3M";
    const num = parseInt(duration, 10) || 3;
    const unit = duration.replace(/[0-9]/g, "") || "M";
    const unitLabel = unit === "Y" ? (num > 1 ? "Anos" : "Ano") : "Meses";
    const durationLabel = `${num} ${unitLabel}`;
    const code = `${region}-${family}-${duration}-T${tier}`;
    return `${code} — ${family} ${durationLabel} ${region} Tier ${tier}`;
  }

  function getPreset(id) {
    return DUPLICATE_PRESETS.find((p) => p.id === id) || DUPLICATE_PRESETS[0];
  }

  // ---------- validation ----------

  function usdResolved() {
    const usd = state.product.currencies.USD;
    return !!(usd.enabled && usd.price && usd.price.trim() !== "");
  }

  function missingLangs() {
    return Object.keys(state.content.langs).filter((k) => !state.content.langs[k].title.trim());
  }

  function pendingCount() {
    let n = 0;
    if (!usdResolved()) n += 1;
    if (missingLangs().length > 0) n += 1;
    return n;
  }

  function step1Valid() {
    const name = state.product.name.trim();
    const anyCurrency = CURRENCY_CODES.some((c) => state.product.currencies[c].enabled && state.product.currencies[c].price.trim() !== "");
    return name !== "" && state.product.group !== "" && usdResolved() && anyCurrency;
  }

  function step3Valid() {
    return state.campaign.name.trim() !== "" && state.addedPlans.length > 0;
  }

  function step4Valid() {
    return state.content.langs["pt-BR"].title.trim() !== "";
  }

  function stepValid(step) {
    if (step === 1) return step1Valid();
    if (step === 3) return step3Valid();
    if (step === 4) return step4Valid();
    if (step === 5) return pendingCount() === 0;
    return true;
  }

  // ---------- init (static wiring, runs once) ----------

  function init() {
    if (state.content.applyToAll) propagatePtBr();

    populateSelect($("dupSelect"), DUPLICATE_PRESETS.map((p) => ({ value: p.id, label: p.label })));
    populateSelect($("productGroup"), PRODUCT_GROUPS.map((g) => ({ value: g, label: g })));

    $("dupSelect").addEventListener("change", (e) => {
      const preset = getPreset(e.target.value);
      state.product.duplicateFrom = preset.id;
      state.product.tier = preset.tier;
      state.product.group = preset.group;
      state.product.currencies = JSON.parse(JSON.stringify(preset.currencies));
      state.product.upgrades = preset.upgrades.slice();
      state.product.name = buildProductName(preset.id, preset.tier);
      render();
    });

    $("productGroup").addEventListener("change", (e) => {
      state.product.group = e.target.value;
      render();
    });

    $("productName").addEventListener("input", (e) => {
      state.product.name = e.target.value;
      render();
    });

    CURRENCY_CODES.forEach((code) => {
      $(`cur-${code}-check`).addEventListener("click", () => {
        state.product.currencies[code].enabled = !state.product.currencies[code].enabled;
        render();
      });
      $(`cur-${code}-price`).addEventListener("input", (e) => {
        state.product.currencies[code].price = e.target.value;
        render();
      });
    });

    $("curSelectAllLabel").addEventListener("click", () => {
      const allOn = CURRENCY_CODES.every((c) => state.product.currencies[c].enabled);
      CURRENCY_CODES.forEach((c) => { state.product.currencies[c].enabled = !allOn; });
      render();
    });

    $("bundleSwitch").addEventListener("click", () => { state.bundleEnabled = !state.bundleEnabled; render(); });
    $("campaignSwitch").addEventListener("click", () => { state.campaignModuleEnabled = !state.campaignModuleEnabled; render(); });
    $("campaignAdvancedSwitch").addEventListener("click", () => { state.campaign.advanced = !state.campaign.advanced; render(); });

    $("campaignName").addEventListener("input", (e) => { state.campaign.name = e.target.value; render(); });
    $("campaignCountry").addEventListener("change", (e) => { state.campaign.country = e.target.value; render(); });
    $("campaignDate").addEventListener("change", (e) => { state.campaign.date = e.target.value; render(); });

    $("planSearch").addEventListener("input", (e) => { state.planSearch = e.target.value; render(); });

    $("langTabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".wz-tab");
      if (!btn) return;
      state.content.activeLang = btn.dataset.lang;
      render();
    });

    $("applyAllLabel").addEventListener("click", () => {
      state.content.applyToAll = !state.content.applyToAll;
      if (state.content.applyToAll) propagatePtBr();
      render();
    });

    $("contentTitle").addEventListener("input", (e) => {
      state.content.langs[state.content.activeLang].title = e.target.value;
      if (state.content.applyToAll && state.content.activeLang === "pt-BR") propagatePtBr();
      render();
    });
    $("contentSlug").addEventListener("input", (e) => {
      state.content.langs[state.content.activeLang].slug = e.target.value;
      if (state.content.applyToAll && state.content.activeLang === "pt-BR") propagatePtBr();
      render();
    });

    $("bannerEditor").addEventListener("input", (e) => {
      state.content.langs[state.content.activeLang].banner = e.target.innerHTML;
      if (state.content.applyToAll && state.content.activeLang === "pt-BR") propagatePtBr();
      render();
    });
    $("termsEditor").addEventListener("input", (e) => {
      state.content.langs[state.content.activeLang].terms = e.target.innerHTML;
      if (state.content.applyToAll && state.content.activeLang === "pt-BR") propagatePtBr();
      render();
    });

    document.querySelectorAll(".wz-etool").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.target === "terms" ? $("termsEditor") : $("bannerEditor");
        target.focus();
        const cmd = btn.dataset.cmd;
        try {
          if (cmd === "createLink") {
            const url = window.prompt("URL do link:", "https://");
            if (url) document.execCommand("createLink", false, url);
          } else if (cmd === "insertImage") {
            const url = window.prompt("URL da imagem:", "https://");
            if (url) document.execCommand("insertImage", false, url);
          } else if (cmd === "rect") {
            document.execCommand("insertHTML", false, "<div style=\"border:1px dashed #999;padding:8px;margin:4px 0;\">[bloco]</div>");
          } else {
            document.execCommand(cmd, false, null);
          }
        } catch { /* execCommand unsupported in this browser */ }
        target.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });

    $("btnSaveDraftInline").addEventListener("click", saveDraft);

    $("devDesktop").addEventListener("click", () => { state.previewDevice = "desktop"; render(); });
    $("devMobile").addEventListener("click", () => { state.previewDevice = "mobile"; render(); });
    $("previewCountry").addEventListener("change", (e) => { state.previewCountry = e.target.value; render(); });

    $("wz-btn-back").addEventListener("click", () => {
      if (state.step > 1) { state.step -= 1; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });

    $("wz-btn-next").addEventListener("click", () => {
      if (state.step === 6) { publish(); return; }
      if (!stepValid(state.step)) {
        toast("Preencha os campos obrigatórios antes de continuar.");
        render();
        return;
      }
      state.step += 1;
      state.maxStepReached = Math.max(state.maxStepReached, state.step);
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    $("wz-stepper").addEventListener("click", (e) => {
      const btn = e.target.closest(".wz-step");
      if (!btn) return;
      const target = parseInt(btn.dataset.step, 10);
      if (target <= state.maxStepReached) {
        state.step = target;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    $("wz-btn-reset").addEventListener("click", () => {
      if (window.confirm("Reiniciar o wizard? O progresso salvo será perdido.")) {
        try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
        state = defaultState();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    render();
  }

  function populateSelect(select, options) {
    select.innerHTML = options.map((o) => `<option value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</option>`).join("");
  }

  function propagatePtBr() {
    const src = state.content.langs["pt-BR"];
    ["es", "en"].forEach((lang) => {
      state.content.langs[lang].title = src.title;
      state.content.langs[lang].slug = src.slug;
      state.content.langs[lang].banner = src.banner;
      state.content.langs[lang].terms = src.terms;
    });
  }

  function saveDraft() {
    state.status = "draft";
    render();
    toast("Salvo como rascunho.");
  }

  function publish() {
    if (pendingCount() > 0) {
      toast("Resolva as pendências da Etapa 5 antes de publicar.");
      state.step = 5;
      render();
      return;
    }
    state.status = "published";
    render();
  }

  // ---------- render ----------

  function render() {
    if (state.status === "published" && pendingCount() > 0) {
      state.status = "draft";
    }
    renderStepper();
    renderHeader();
    renderStepVisibility();
    renderStep1();
    renderStep2();
    renderStep3();
    renderStep4();
    renderStep5();
    renderStep6();
    renderFooter();
    renderSidebar();
    saveState();
  }

  function renderHeader() {
    setTextIfChanged($("wz-step-title"), STEP_TITLES[state.step - 1]);

    const badge = $("wz-status-badge");
    badge.className = "wz-badge";
    if (state.step === 5) {
      const n = pendingCount();
      if (n > 0) {
        badge.classList.add("wz-badge-destructive");
        badge.textContent = `${n} pendência${n > 1 ? "s" : ""}`;
      } else {
        badge.classList.add("wz-badge-secondary");
        badge.textContent = "Sem pendências";
      }
    } else if (state.step === 6) {
      badge.classList.add("wz-badge-default");
      badge.textContent = state.status === "published" ? "Publicado" : "Pronto para publicar";
    } else {
      badge.classList.add("wz-badge-secondary");
      badge.textContent = "Rascunho";
    }
  }

  function renderStepper() {
    document.querySelectorAll(".wz-step").forEach((btn) => {
      const n = parseInt(btn.dataset.step, 10);
      const dot = btn.querySelector(".wz-dot");
      btn.dataset.clickable = n <= state.maxStepReached ? "true" : "false";
      if (n === state.step) {
        btn.dataset.state = "current";
        dot.textContent = String(n);
      } else if (n < state.maxStepReached || (n <= state.maxStepReached && n < state.step)) {
        btn.dataset.state = "done";
        dot.textContent = "✓";
      } else if (n === 5 && state.maxStepReached >= 5 && pendingCount() > 0 && n < state.step) {
        btn.dataset.state = "error";
        dot.textContent = "!";
      } else {
        btn.dataset.state = "upcoming";
        dot.textContent = String(n);
      }
    });
  }

  function renderStepVisibility() {
    document.querySelectorAll(".wz-step-panel").forEach((panel) => {
      panel.dataset.active = String(parseInt(panel.dataset.stepPanel, 10) === state.step);
    });
  }

  function renderStep1() {
    setValueIfChanged($("dupSelect"), state.product.duplicateFrom);
    setValueIfChanged($("productName"), state.product.name);
    setValueIfChanged($("productGroup"), state.product.group);

    const code = slugify(extractCode(state.product.name));
    setTextIfChanged($("productUrl"), `/cart.php?a=add&pid=${code}`);

    const tiers = $("tierChips");
    tiers.innerHTML = [1, 2, 3, 4].map((t) => {
      const selected = t === state.product.tier;
      return `<button type="button" class="wz-chip ${selected ? "wz-chip-selected" : "wz-chip-outline"}" data-tier="${t}">Tier ${t}${selected ? " ✓" : ""}</button>`;
    }).join("");
    tiers.querySelectorAll("[data-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = parseInt(btn.dataset.tier, 10);
        state.product.tier = t;
        state.product.name = buildProductName(state.product.duplicateFrom, t);
        render();
      });
    });

    CURRENCY_CODES.forEach((c) => {
      const cur = state.product.currencies[c];
      const checkEl = $(`cur-${c}-check`);
      checkEl.classList.toggle("wz-on", cur.enabled);
      checkEl.textContent = cur.enabled ? "✓" : "";
      const priceEl = $(`cur-${c}-price`);
      setValueIfChanged(priceEl, cur.price);
      priceEl.disabled = !cur.enabled;
    });
    const allOn = CURRENCY_CODES.every((c) => state.product.currencies[c].enabled);
    const allCheck = $("curSelectAllCheck");
    allCheck.classList.toggle("wz-on", allOn);
    allCheck.textContent = allOn ? "✓" : "";

    setTextIfChanged($("upgradeCount"), `${state.product.upgrades.length} de ${ALL_UPGRADES.length} selecionadas — mantidas do produto duplicado.`);
    const upgradeWrap = $("upgradeChips");
    const available = ALL_UPGRADES.filter((u) => !state.product.upgrades.includes(u));
    let html = state.product.upgrades.map((u) => `
      <span class="wz-chip">${escapeHtml(u)} <button type="button" class="wz-chip-remove" data-remove-upgrade="${escapeHtml(u)}" aria-label="Remover ${escapeHtml(u)}">✕</button></span>
    `).join("");
    if (state.addingUpgrade && available.length) {
      html += `<select class="wz-select" id="upgradeAddSelect" style="width:200px;height:28px;">` +
        `<option value="">Selecionar…</option>` +
        available.map((u) => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join("") +
        `</select>`;
    } else if (available.length) {
      html += `<button type="button" class="wz-chip wz-chip-dashed" id="addUpgradeBtn">+ adicionar upgrade</button>`;
    }
    upgradeWrap.innerHTML = html;
    upgradeWrap.querySelectorAll("[data-remove-upgrade]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.product.upgrades = state.product.upgrades.filter((u) => u !== btn.dataset.removeUpgrade);
        render();
      });
    });
    const addBtn = $("addUpgradeBtn");
    if (addBtn) addBtn.addEventListener("click", () => { state.addingUpgrade = true; render(); });
    const addSelect = $("upgradeAddSelect");
    if (addSelect) {
      addSelect.focus();
      addSelect.addEventListener("change", (e) => {
        if (e.target.value) state.product.upgrades.push(e.target.value);
        state.addingUpgrade = false;
        render();
      });
      addSelect.addEventListener("blur", () => { state.addingUpgrade = false; render(); });
    }
  }

  function renderStep2() {
    setTextIfChanged($("ref-group"), state.product.group);
    setTextIfChanged($("ref-product"), `${extractCode(state.product.name)} 🔒`);
    $("bundleSwitch").setAttribute("aria-checked", String(state.bundleEnabled));
    $("campaignSwitch").setAttribute("aria-checked", String(state.campaignModuleEnabled));
  }

  function renderStep3() {
    setValueIfChanged($("campaignName"), state.campaign.name);
    setValueIfChanged($("campaignCountry"), state.campaign.country);
    setValueIfChanged($("campaignDate"), state.campaign.date);
    $("campaignAdvancedSwitch").setAttribute("aria-checked", String(state.campaign.advanced));
    $("campaignLinkField").style.display = state.campaign.advanced ? "" : "none";
    setTextIfChanged($("campaignLink"), `pricing.exitlag.com/${slugify(state.campaign.name)}`);

    const tierChips = $("planTierChips");
    tierChips.innerHTML = [1, 2, 3, 4].map((t) => {
      const selected = t === state.planTierFilter;
      return `<button type="button" class="wz-chip ${selected ? "wz-chip-selected" : "wz-chip-outline"}" data-plan-tier="${t}">Tier ${t}${selected ? " ✓" : ""}</button>`;
    }).join("");
    tierChips.querySelectorAll("[data-plan-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = parseInt(btn.dataset.planTier, 10);
        state.planTierFilter = state.planTierFilter === t ? null : t;
        render();
      });
    });

    const currentProduct = { group: state.product.group, product: extractCode(state.product.name), tier: state.product.tier };
    const catalog = [currentProduct, ...PLAN_CATALOG];
    const addedCodes = new Set(state.addedPlans.map((p) => p.product));
    const q = state.planSearch.trim().toLowerCase();
    const filtered = catalog.filter((p) => {
      if (state.planTierFilter && p.tier !== state.planTierFilter) return false;
      if (q && !(`${p.group} ${p.product}`.toLowerCase().includes(q))) return false;
      return true;
    });

    const results = $("planResults");
    results.innerHTML = filtered.map((p) => {
      const already = addedCodes.has(p.product);
      return `<div class="wz-select" style="justify-content:flex-start;gap:10px;cursor:default;">
        <span style="flex:1;">${escapeHtml(p.group)} → ${escapeHtml(p.product)} <span class="wz-inline-tag">Tier ${p.tier}</span></span>
        <button type="button" class="wz-btn wz-btn-primary wz-btn-sm" data-add-plan="${escapeHtml(p.product)}" data-add-tier="${p.tier}" data-add-group="${escapeHtml(p.group)}" ${already ? "disabled" : ""}>${already ? "Adicionado" : "Add"}</button>
      </div>`;
    }).join("") || `<div class="wz-help">Nenhum plano encontrado para este filtro.</div>`;
    results.querySelectorAll("[data-add-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.addedPlans.push({ product: btn.dataset.addPlan, tier: parseInt(btn.dataset.addTier, 10) });
        render();
      });
    });

    setTextIfChanged($("addedPlansLabel"), `Planos adicionados (${state.addedPlans.length})`);
    const addedWrap = $("addedPlans");
    addedWrap.innerHTML = state.addedPlans.map((p) => `
      <span class="wz-chip">${escapeHtml(p.product)} · Tier ${p.tier} <button type="button" class="wz-chip-remove" data-remove-plan="${escapeHtml(p.product)}" aria-label="Remover ${escapeHtml(p.product)}">✕</button></span>
    `).join("") || `<span class="wz-help">Nenhum plano adicionado ainda.</span>`;
    addedWrap.querySelectorAll("[data-remove-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.addedPlans = state.addedPlans.filter((p) => p.product !== btn.dataset.removePlan);
        render();
      });
    });
  }

  function renderStep4() {
    document.querySelectorAll("#langTabs .wz-tab").forEach((tab) => {
      const lang = tab.dataset.lang;
      const active = lang === state.content.activeLang;
      tab.classList.toggle("wz-active", active);
      const filled = state.content.langs[lang].title.trim() !== "";
      const existingDot = tab.querySelector(".wz-tab-dot");
      if (!filled && !existingDot) {
        tab.insertAdjacentHTML("beforeend", '<span class="wz-tab-dot" title="Tradução pendente"></span>');
      } else if (filled && existingDot) {
        existingDot.remove();
      }
    });

    const applyCheck = $("applyAllCheck");
    applyCheck.classList.toggle("wz-on", state.content.applyToAll);
    applyCheck.textContent = state.content.applyToAll ? "✓" : "";

    const current = state.content.langs[state.content.activeLang];
    setValueIfChanged($("contentTitle"), current.title);
    setValueIfChanged($("contentSlug"), current.slug);
    const bannerEl = $("bannerEditor");
    if (bannerEl.innerHTML !== current.banner) bannerEl.innerHTML = current.banner;
    const termsEl = $("termsEditor");
    if (termsEl.innerHTML !== current.terms) termsEl.innerHTML = current.terms;
  }

  function renderStep5() {
    const resolved = usdResolved();
    setTextIfChanged($("val-group"), state.product.group);
    setTextIfChanged($("val-tier"), resolved ? `Tier ${state.product.tier}` : "—");
    $("val-tier").classList.toggle("wz-inputerr", !resolved);
    $("val-tier-err").style.display = resolved ? "none" : "flex";

    setTextIfChanged($("val-region"), state.campaign.country);
    setTextIfChanged($("val-plangroup"), extractCode(state.product.name));

    const missing = missingLangs();
    const langLabels = { "pt-BR": "PT-BR", "es": "ES", "en": "EN" };
    const langsText = Object.keys(state.content.langs).map((k) => `${langLabels[k]} ${state.content.langs[k].title.trim() ? "✓" : "—"}`).join(" · ");
    setTextIfChanged($("val-langs"), langsText);
    $("val-langs").classList.toggle("wz-inputerr", missing.length > 0);
    $("val-langs-err").style.display = missing.length > 0 ? "flex" : "none";
    if (missing.length > 0) {
      setTextIfChanged($("val-langs-err"), `⚠ Tradução em ${missing.map((k) => langLabels[k]).join(", ")} pendente — obrigatória para salvar, mesmo como rascunho`);
    }

    const n = pendingCount();
    const alertEl = $("validationAlert");
    alertEl.classList.toggle("wz-alert-error", n > 0);
    alertEl.classList.toggle("wz-alert-success", n === 0);
    setTextIfChanged($("validationAlertIcon"), n > 0 ? "⚠" : "✓");
    setTextIfChanged($("validationAlertTitle"), n > 0 ? `${n} campo${n > 1 ? "s" : ""} precisa${n > 1 ? "m" : ""} de atenção antes de publicar` : "Sem pendências");
    setTextIfChanged($("validationAlertDesc"), n > 0
      ? "Os erros aparecem direto no campo, com a causa explicada — sem precisar revisar o fluxo inteiro do zero."
      : "Tudo certo — pode seguir para a Etapa 6 e publicar quando quiser.");
  }

  function renderStep6() {
    setValueIfChanged($("previewCountry"), state.previewCountry);
    $("devDesktop").classList.toggle("wz-active", state.previewDevice === "desktop");
    $("devMobile").classList.toggle("wz-active", state.previewDevice === "mobile");

    const slug = state.campaign.advanced ? slugify(state.campaign.name) : slugify(extractCode(state.product.name));
    setTextIfChanged($("previewUrlLabel"), `pricing.exitlag.com/${slug}`);

    const frame = $("previewFrame");
    frame.classList.toggle("wz-mobile", state.previewDevice === "mobile");

    const lang = COUNTRY_TO_LANG[state.previewCountry] || "pt-BR";
    const currency = COUNTRY_TO_CURRENCY[state.previewCountry] || "BRL";
    const cur = state.product.currencies[currency];
    const title = state.content.langs[lang].title.trim() || "(sem título configurado para este idioma)";
    const priceHtml = cur.enabled && cur.price.trim()
      ? `<div class="wz-preview-price">${escapeHtml(currency)} ${escapeHtml(cur.price)}</div>`
      : `<div class="wz-help">Plano indisponível nesta moeda/região</div>`;

    frame.innerHTML = `<div class="wz-preview-card">
      <div class="wz-preview-flag">${COUNTRY_FLAG[state.previewCountry] || "🌐"}</div>
      <div class="wz-preview-title">${escapeHtml(title)}</div>
      <div class="wz-preview-sub">${escapeHtml(extractCode(state.product.name))} · ${escapeHtml(state.campaign.name || "sem campanha")}</div>
      ${priceHtml}
      <div class="wz-preview-url">pricing.exitlag.com/${escapeHtml(slug)}</div>
    </div>`;

    $("publishSuccess").style.display = state.status === "published" ? "flex" : "none";
    setTextIfChanged($("publishedUrl"), `pricing.exitlag.com/${slug}`);
  }

  function renderFooter() {
    $("wz-btn-back").disabled = state.step === 1;

    const nextBtn = $("wz-btn-next");
    nextBtn.textContent = STEP_NEXT_LABELS[state.step];
    if (state.step === 5) {
      nextBtn.disabled = pendingCount() > 0;
    } else if (state.step === 6) {
      nextBtn.disabled = state.status === "published";
      nextBtn.textContent = state.status === "published" ? "Publicado ✓" : "Publicar plano";
    } else {
      nextBtn.disabled = false;
    }
  }

  function renderSidebar() {
    const rows = [
      { minStep: 1, label: "Produto", value: () => extractCode(state.product.name) },
      { minStep: 1, label: "Grupo", value: () => state.product.group },
      { minStep: 2, label: "Bundle", value: () => (state.bundleEnabled ? "Habilitado" : "Desabilitado") },
      { minStep: 2, label: "Campanha (module)", value: () => (state.campaignModuleEnabled ? "Habilitada" : "Desabilitada") },
      { minStep: 3, label: "Campanha", value: () => state.campaign.name || "—" },
      { minStep: 3, label: "Planos vinculados", value: () => `${state.addedPlans.length} plano${state.addedPlans.length === 1 ? "" : "s"}` },
      { minStep: 4, label: "Conteúdo/idiomas", value: () => {
        const filled = Object.keys(state.content.langs).filter((k) => state.content.langs[k].title.trim());
        return filled.length ? filled.map((k) => k.toUpperCase()).join(", ") + " aplicado" + (filled.length > 1 ? "s" : "") : "nenhum idioma preenchido";
      } },
    ];

    const html = rows.map((row) => {
      const reached = state.maxStepReached >= row.minStep;
      const isCurrentStepSource = state.step === row.minStep;
      const tag = !reached ? "" : (isCurrentStepSource ? '<span class="wz-auto">nesta etapa</span>' : '<span class="wz-auto">auto</span>');
      const value = reached ? escapeHtml(row.value()) : `pendente — Etapa ${row.minStep}`;
      const cls = reached ? "wz-sumv" : "wz-sumv wz-pending";
      return `<div class="wz-sumrow"><div class="wz-sumk">${escapeHtml(row.label)} ${tag}</div><div class="${cls}">${value}</div></div>`;
    }).join("");

    let statusValue; let statusCls = "wz-sumv";
    if (state.step < 5 && state.maxStepReached < 5) {
      statusValue = "rascunho"; statusCls = "wz-sumv wz-pending";
    } else {
      const n = pendingCount();
      if (state.status === "published") { statusValue = "Publicado"; statusCls = "wz-sumv wz-ok-text"; }
      else if (n > 0) { statusValue = `${n} pendência${n > 1 ? "s" : ""}`; statusCls = "wz-sumv wz-error-text"; }
      else if (state.maxStepReached >= 6) { statusValue = "Pronto para publicar"; statusCls = "wz-sumv wz-ok-text"; }
      else { statusValue = "sem pendências"; statusCls = "wz-sumv wz-ok-text"; }
    }
    const statusRow = `<div class="wz-sumrow"><div class="wz-sumk">Status ${state.step >= 5 ? '<span class="wz-auto">nesta etapa</span>' : ""}</div><div class="${statusCls}">${escapeHtml(statusValue)}</div></div>`;

    $("sidebarRows").innerHTML = html + statusRow;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
