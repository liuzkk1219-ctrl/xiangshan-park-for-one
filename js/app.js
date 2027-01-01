/**
 * 一席之地 · 香山湿地公园 (A Park for One)
 * 零依赖 Vanilla JS 交互式策展展厅 SPA
 * 5-Pane GPU 滑轨切换 · 校准 10 节点交互总平 · 暗房大图查看器 · Cmd/Ctrl+K 即时检索 · 本地矢量二维码邀请卡
 */
(function () {
  "use strict";

  const DATA = window.XIANGSHAN_DATA;
  if (!DATA) {
    console.error("[Xiangshan] XIANGSHAN_DATA is missing.");
    return;
  }

  const VIEWS = ["overview", "anchors", "nodes", "ecology", "boards"];
  const VIEW_LABELS = {
    overview: "概览",
    anchors: "四核",
    nodes: "十景",
    ecology: "生态",
    boards: "展板"
  };

  const state = {
    view: "overview",
    activeNodeId: "04",
    nodeFilter: "all",
    masterplanMode: "base", // "base" | "legend"
    lightboxItems: [],
    lightboxIndex: 0,
    lightboxZoomed: false,
    toastTimer: null,
    lastFocusedEl: null
  };

  // ==================== UTILITIES ====================
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function getNodeById(id) {
    return DATA.nodes.find((n) => n.id === String(id)) || DATA.nodes[0];
  }
  // Current web images have different display crops. Original CAD data remains unchanged.
  function mapLayer(mode) {
    return window.XIANGSHAN_MAP_DISPLAY && window.XIANGSHAN_MAP_DISPLAY.layers[mode];
  }
  function displayPinPoint(node, mode) {
    const layer = mapLayer(mode || state.masterplanMode);
    return layer && layer.points[node.id] ? layer.points[node.id].displayPct : node.planPct;
  }
  function syncDisplayMapPins() {
    qsa(".mp-pin").forEach(pin => {
      const pt = displayPinPoint(getNodeById(pin.dataset.pinId));
      pin.style.left = pt.x + "%";
      pin.style.top = pt.y + "%";
      pin.classList.toggle("is-top", pt.y < 18);
      pin.classList.toggle("is-right", pt.x > 74);
      pin.classList.toggle("is-left", pt.x < 24);
    });
  }
  function ensureMapLoaded() {
    const img = qs("#masterplanImg");
    if (!img) return;
    const layer = mapLayer(state.masterplanMode);
    if (layer) { img.width = layer.width; img.height = layer.height; }
    const src = state.masterplanMode === "legend" ? DATA.meta.masterplanLegend : DATA.meta.masterplanBase;
    img.fetchPriority = "high";
    window.XiangshanImages.load(img, src);
    syncDisplayMapPins();
  }
  function parseRouteHash() {
    const raw = (window.location.hash || "").replace(/^#/, "");
    const split = raw.split("?");
    const view = VIEWS.includes(split[0]) ? split[0] : "overview";
    const params = new URLSearchParams(split[1] || "");
    const node = params.get("node");
    return { view, node: view === "nodes" ? (DATA.nodes.some(n => n.id === node) ? node : "04") : null };
  }
  function routeHash(view) {
    return "#" + view + (view === "nodes" ? "?node=" + encodeURIComponent(state.activeNodeId) : "");
  }
  function pushRoute(view) {
    const hash = routeHash(view);
    if (window.location.hash === hash) return;
    try {
      history.replaceState(Object.assign({}, history.state || {}, { xiangshanScrollY: window.scrollY }), "", window.location.href);
      history.pushState({ xiangshanScrollY: 0 }, "", hash);
    } catch (_) { window.location.hash = hash; }
  }


  function showToast(msg) {
    const el = qs("#toastEl");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.classList.remove("is-show");
    }, 2400);
  }

  function syncModalBodyLock() {
    const anyOpen = qsa(".modal-backdrop").some((m) => !m.classList.contains("is-closed"));
    document.body.classList.toggle("is-modal-open", anyOpen);
    const dock = qs("#mobileDock");
    if (dock) dock.inert = anyOpen;
  }

  function openModalEl(modalEl) {
    if (!modalEl) return;
    state.lastFocusedEl = document.activeElement;
    modalEl.classList.remove("is-closed");
    modalEl.setAttribute("aria-hidden", "false");
    syncModalBodyLock();
    document.dispatchEvent(new CustomEvent("xiangshan:modalopen"));
  }

  function closeModalEl(modalEl) {
    if (!modalEl || modalEl.classList.contains("is-closed")) return;
    modalEl.classList.add("is-closed");
    modalEl.setAttribute("aria-hidden", "true");
    syncModalBodyLock();
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
      try {
        state.lastFocusedEl.focus({ preventScroll: true });
      } catch (_) {}
    }
  }

  // ==================== 1. RENDER OVERVIEW ====================
  function renderOverview() {
    const pane = qs("#pane-overview");
    if (!pane) return;

    const meta = DATA.meta;
    const stmt = meta.statement;

    const metricsHtml = DATA.metrics
      .map(
        (m) => `
      <article class="metric-card">
        <div class="metric-label">${esc(m.label)}</div>
        <div class="metric-value font-mono-num" data-decrypt>${esc(m.value)}</div>
        <div class="metric-note">${esc(m.sub)}</div>
      </article>`
      )
      .join("");

    const stagesHtml = DATA.narrativeStages
      .map(
        (st, idx) => `
      <button type="button" class="gradient-stage pressable" data-stage="${idx}" data-jump-stage="${esc(st.nodeIds[0])}" style="text-align:left;">
        <div class="gradient-stage-top">
          <span class="gradient-char font-display">${esc(st.action)}</span>
          <span class="tag-pill font-mono-num">${esc(st.step)}</span>
        </div>
        <h3 class="gradient-stage-title">${esc(st.chapter)}</h3>
        <div class="font-mono-num" style="font-size:11px;color:var(--ink-muted);">${esc(st.nodesText)}</div>
        <p class="gradient-stage-desc">${esc(st.summary)}</p>
      </button>`
      )
      .join("");

    const issuesHtml = DATA.siteIssues
      .map(
        (it) => `
      <article class="metric-card" style="gap:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="tag-pill is-slate font-mono-num">ISSUE ${esc(it.index)}</span>
        </div>
        <h3 style="margin:0;font-size:15px;font-weight:600;color:var(--ink);">${esc(it.problem)}</h3>
        <p style="margin:0;font-size:13px;line-height:1.6;color:var(--ink-secondary);">${esc(it.detail)}</p>
        <p style="margin:0;font-size:12.5px;line-height:1.55;color:var(--ink);padding-top:6px;border-top:1px solid var(--hairline);">
          <strong>空间回应：</strong>${esc(it.response)}
        </p>
      </article>`
      )
      .join("");

    const strategiesHtml = DATA.ecology.strategies
      .map(
        (s, idx) => `
      <button type="button" class="strategy-card pressable" data-lb-group="strategies" data-lb-index="${idx}" style="text-align:left;">
        <div class="strategy-card-media">
          <img ${window.XiangshanImages.attrs(s.src, false)} alt="${esc(s.title)}">
        </div>
        <div class="strategy-card-body">
          <span class="font-mono-num" style="font-size:11px;color:var(--ink-muted);">${esc(s.step)}</span>
          <h3 class="strategy-card-title">${esc(s.title)}</h3>
        </div>
      </button>`
      )
      .join("");

    const techRowsHtml = DATA.techTable
      .map(
        (row) => `
      <div class="tech-table-row">
        <span class="tech-table-label" style="font-weight:600;color:var(--ink);">${esc(row.item)}</span>
        <span class="tech-table-val font-mono-num" style="font-weight:600;color:var(--ink);">${esc(row.value)}</span>
        <span class="tech-table-note" style="color:var(--ink-secondary);font-size:12px;line-height:1.5;">${esc(row.note)}</span>
      </div>`
      )
      .join("");

    pane.innerHTML = `
      <div class="section-stack">
        <!-- Hero Plate -->
        <section class="hero-card">
          <div class="hero-grid">
            <div class="hero-media" role="button" tabindex="0" data-lb-single="${esc(meta.heroImage)}" data-lb-title="${esc(meta.title)} · 全园鸟瞰透视" data-lb-caption="${esc(meta.location)}｜${esc(meta.tagline)}" aria-label="点击全屏查看鸟瞰图">
              <img ${window.XiangshanImages.attrs(meta.heroImage, true)} alt="一席之地 · 香山湿地公园全园鸟瞰透视">
              <div class="hero-media-caption">
                <span>全园鸟瞰透视 · 点击暗房放大</span>
                <span class="font-mono-num">${esc(meta.area)} · ${esc(meta.maxRamp)}</span>
              </div>
            </div>
            <div class="hero-copy">
              <div class="hero-eyebrow font-mono-num">${esc(meta.enTitle)}</div>
              <h1 class="hero-title font-display" aria-label="${esc(meta.title)}">${esc(meta.title.split(" · ")[0])} <span class="hero-title-place">${esc(meta.title.split(" · ").slice(1).join(" · "))}</span></h1>
              <p class="hero-subtitle">${esc(meta.tagline)}</p>
              <p class="hero-lead">${esc(stmt.leadBody)}</p>
              <div class="tag-row">
                <span class="tag-pill is-terracotta"><span class="accent-dot is-terracotta"></span>四大核心主角 ★</span>
                <span class="tag-pill is-slate"><span class="accent-dot is-slate"></span>六大次级支撑 ○</span>
                <span class="tag-pill font-mono-num">${esc(meta.contour)}</span>
                <span class="tag-pill font-mono-num">${esc(meta.maxRamp)}</span>
              </div>
              <div class="hero-actions">
                <button type="button" class="btn-primary pressable" data-magnet data-go-view="anchors">探索「林·窗·苇·园」</button>
                <button type="button" class="btn-ghost pressable" data-go-view="nodes">交互总平 · 10 景</button>
                <button type="button" class="btn-muted pressable" data-go-view="boards">A1 展板画廊</button>
              </div>
            </div>
          </div>
        </section>

        <!-- Key Project Indicators -->
        <section>
          <div class="section-head" style="margin-bottom:16px;">
            <div>
              <div class="section-eyebrow font-mono-num">PROJECT METRICS · CALIBRATED</div>
              <h2 class="section-title font-display">场地核心指标</h2>
            </div>
            <span class="tag-pill font-mono-num">${esc(meta.location)}</span>
          </div>
          <div class="metric-grid is-six">
            ${metricsHtml}
          </div>
        </section>

        <!-- Spatial Narrative 4-Stage Track -->
        <section>
          <div class="section-head" style="margin-bottom:16px;">
            <div>
              <div class="section-eyebrow font-mono-num">SPATIAL NARRATIVE · FOUR GRADIENTS</div>
              <h2 class="section-title font-display">「经过 — 停下 — 选择 — 回返」四重独处梯度</h2>
              <p class="section-desc">${esc(stmt.solitudeBody)}</p>
            </div>
          </div>
          <div class="gradient-track">
            ${stagesHtml}
          </div>
          <p style="margin:12px 0 0;font-size:12px;color:var(--ink-muted);line-height:1.6;">${esc(stmt.populationNote)}</p>
        </section>

        <!-- 4 Site Problems & Spatial Responses -->
        <section>
          <div class="section-head" style="margin-bottom:16px;">
            <div>
              <div class="section-eyebrow font-mono-num">SITE DIAGNOSIS · 306 SURVEY POINTS</div>
              <h2 class="section-title font-display">四个场地问题与空间回应</h2>
            </div>
          </div>
          <div class="eco-grid">
            ${issuesHtml}
          </div>
        </section>

        <!-- 4 Strategy Diagrams -->
        <section>
          <div class="subsection-title">
            <span>系统设计策略图解</span>
            <span class="font-mono-num" style="font-size:12px;color:var(--ink-muted);font-weight:400;">点击放大审阅</span>
          </div>
          <div class="strategy-grid">
            ${strategiesHtml}
          </div>
        </section>

        <!-- Honest Technical Table & Editorial Disclaimer -->
        <section class="elevation-bar-list">
          <div class="subsection-title" style="margin-bottom:4px;">
            <span>技术经济指标与图算口径核验</span>
            <span class="tag-pill font-mono-num">DXF RMS 0.607 px</span>
          </div>
          <div>${techRowsHtml}</div>
          <p style="margin:8px 0 0;font-size:12px;line-height:1.65;color:var(--ink-muted);">
            ${esc(stmt.editorialDisclaimer)}
          </p>
        </section>
      </div>
    `;
  }

  // ==================== 2. RENDER FOUR CORE ANCHORS ====================
  function renderAnchors() {
    const pane = qs("#pane-anchors");
    if (!pane) return;

    const coreNodes = DATA.nodes.filter((n) => n.tier === "core");

    const cardsHtml = coreNodes
      .map((node, idx) => {
        const galleryItems = [
          { src: node.image, title: `★ ${node.folio} ${node.name}【${node.chapter}】`, caption: node.subtitle },
          ...node.extraImages.map((ex) => ({
            src: ex.src,
            title: `★ ${node.folio} ${node.name} · 深化图纸`,
            caption: ex.caption
          }))
        ];
        const thumbsHtml =
          node.extraImages.length > 0
            ? `<div class="anchor-thumbs">
                ${node.extraImages
                  .map(
                    (ex, exIdx) => `
                  <button type="button" class="anchor-thumb pressable" data-open-node-gallery="${esc(node.id)}" data-gallery-idx="${exIdx + 1}" aria-label="${esc(ex.caption)}">
                    <img ${window.XiangshanImages.attrs(ex.src, false)} alt="${esc(ex.caption)}">
                    <span class="anchor-thumb-label">${exIdx === 0 ? "深化图" : "细部 " + (exIdx + 1)}</span>
                  </button>`
                  )
                  .join("")}
              </div>`
            : "";

        const highlightsHtml = node.highlights
          .map((h) => `<li style="margin-bottom:6px;">${esc(h)}</li>`)
          .join("");

        return `
        <article class="anchor-card ${idx % 2 === 1 ? "is-reverse" : ""}" id="anchor-${esc(node.id)}">
          <div class="anchor-media">
            <div class="anchor-main-frame" role="button" tabindex="0" data-open-node-gallery="${esc(node.id)}" data-gallery-idx="0" aria-label="暗房查看 ${esc(node.name)} 效果图">
              <img ${window.XiangshanImages.attrs(node.image, false)} alt="${esc(node.name)} · ${esc(node.subtitle)}">
            </div>
            ${thumbsHtml}
          </div>
          <div class="anchor-body">
            <div class="anchor-head">
              <div class="tag-row">
                <span class="tag-pill is-terracotta">★ 核心主角 · 【${esc(node.chapter)}】</span>
                <span class="tag-pill font-mono-num">NODE ${esc(node.folio)}</span>
                <span class="tag-pill">${esc(node.zone)}</span>
              </div>
              <h3 class="anchor-title font-display">${esc(node.folio)} ${esc(node.name)} — ${esc(node.subtitle)}</h3>
              <div class="anchor-en font-mono-num">${esc(node.enName)}</div>
            </div>
            <ul class="anchor-desc" style="padding-left:18px;margin:0;">
              ${highlightsHtml}
            </ul>
            <div class="anchor-specs">
              <div class="anchor-spec-item">
                <span class="anchor-spec-k">竖向与标高控制</span>
                <span class="anchor-spec-v font-mono-num">${esc(node.elevation)}</span>
              </div>
              <div class="anchor-spec-item">
                <span class="anchor-spec-k">一人尺度微构造</span>
                <span class="anchor-spec-v">${esc(node.microScale)}</span>
              </div>
              <div class="anchor-spec-item">
                <span class="anchor-spec-k">植物与季相群落</span>
                <span class="anchor-spec-v">${esc(node.plants.join(" · "))}</span>
              </div>
              <div class="anchor-spec-item">
                <span class="anchor-spec-k">五感与光影氛围</span>
                <span class="anchor-spec-v">${esc(node.sensory)}</span>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;padding-top:4px;">
              <button type="button" class="btn-primary pressable" data-locate-node="${esc(node.id)}">在交互总平定位</button>
              <button type="button" class="btn-ghost pressable" data-open-node="${esc(node.id)}">展开节点完整档案</button>
              <button type="button" class="btn-muted pressable" data-open-node-gallery="${esc(node.id)}" data-gallery-idx="0">暗房看图 (${galleryItems.length})</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    pane.innerHTML = `
      <div class="section-stack">
        <div class="section-head">
          <div>
            <div class="section-eyebrow font-mono-num">FOUR CORE ANCHORS · ★ PRIMARY NODES</div>
            <h2 class="section-title font-display">「林 — 窗 — 苇 — 园」四大一级核心主角</h2>
            <p class="section-desc">
              两张 A1 展板与评图汇报的视觉焦点。围绕「一席之地」距离梯度退让、一人尺度微构造与克制感官时序，在总平格局与竖向标高不变的前提下深度展开。
            </p>
          </div>
          <div class="tag-row">
            <span class="tag-pill is-terracotta">④ 疏影 · 林</span>
            <span class="tag-pill is-terracotta">⑥ 山窗 · 窗</span>
            <span class="tag-pill is-terracotta">⑧ 苇曦 · 苇</span>
            <span class="tag-pill is-terracotta">⑨ 四时 · 园</span>
          </div>
        </div>
        <div class="anchor-showcase">
          ${cardsHtml}
        </div>
      </div>
    `;
  }

  // ==================== 3. RENDER 10-NODE TOUR & CALIBRATED MASTERPLAN ====================
  function renderNodes() {
    const pane = qs("#pane-nodes");
    if (!pane) return;

    const pinsHtml = DATA.nodes
      .map((node) => {
        const isCore = node.tier === "core";
        const isActive = node.id === state.activeNodeId;
        const displayPt = displayPinPoint(node);
        const edgeClasses = [
          displayPt.y < 18 ? "is-top" : "",
          displayPt.x > 74 ? "is-right" : "",
          displayPt.x < 24 ? "is-left" : ""
        ]
          .filter(Boolean)
          .join(" ");
        return `
        <button
          type="button"
          class="mp-pin ${isCore ? "is-core" : ""} ${isActive ? "is-active" : ""}${edgeClasses ? " " + edgeClasses : ""}"
          data-pin-id="${esc(node.id)}"
          style="left:${displayPt.x}%;top:${displayPt.y}%;"
          aria-label="节点 ${esc(node.folio)} ${esc(node.name)}（${isCore ? "一级核心主角" : "次级支撑节点"}）"
        >
          ${esc(node.folio)}
          <span class="mp-pin-label">${isCore ? "★ " : ""}${esc(node.folio)} ${esc(node.name)}${node.chapter ? " · " + esc(node.chapter) : ""}</span>
        </button>`;
      })
      .join("");

    const cardsHtml = DATA.nodes
      .map((node) => {
        const isCore = node.tier === "core";
        return `
        <button type="button" class="node-card pressable ${node.id === state.activeNodeId ? "is-highlighted" : ""}" data-node-card="${esc(node.id)}" data-node-tier="${esc(node.tier)}">
          <div class="node-card-media">
            <img ${window.XiangshanImages.attrs(node.image, false)} alt="${esc(node.folio)} ${esc(node.name)}">
            <span class="node-card-badge font-mono-num">${esc(node.folio)}</span>
            ${isCore ? `<span class="node-card-star">★ ${esc(node.chapter)}</span>` : ""}
          </div>
          <div class="node-card-body">
            <div class="node-card-top">
              <h3 class="node-card-title font-display">${esc(node.name)}</h3>
              <span class="font-mono-num" style="font-size:11px;color:var(--ink-muted);">${esc(node.zone.split("·")[0].trim())}</span>
            </div>
            <p class="node-card-desc">${esc(node.subtitle)}</p>
            <div class="font-mono-num" style="margin-top:auto;padding-top:6px;font-size:11px;color:var(--ink-muted);border-top:1px solid var(--hairline);">
              ${esc(node.elevation)}
            </div>
          </div>
        </button>`;
      })
      .join("");

    const infraHtml = DATA.infrastructure
      .map((inf) => {
        const mediaHtml = inf.image
          ? `<div class="infra-card-media" role="button" tabindex="0" data-lb-single="${esc(inf.image)}" data-lb-title="${esc(inf.name)}" data-lb-caption="${esc(inf.summary)}" aria-label="放大查看 ${esc(inf.name)}">
              <img ${window.XiangshanImages.attrs(inf.image, false)} alt="${esc(inf.name)}">
            </div>`
          : `<div class="infra-card-media" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;text-align:center;cursor:default;">
              <div class="font-mono-num" style="font-size:24px;font-weight:700;color:var(--ink);">20 位</div>
              <div style="font-size:11px;color:var(--ink-muted);margin-top:4px;">含 2 无障碍位 · 33–39% 荫覆</div>
            </div>`;
        return `
        <article class="infra-card">
          ${mediaHtml}
          <div style="display:flex;flex-direction:column;gap:8px;min-width:0;">
            <span class="tag-pill font-mono-num" style="align-self:flex-start;">${esc(inf.tag)}</span>
            <h3 style="margin:0;font-size:16px;font-weight:600;color:var(--ink);">${esc(inf.name)}</h3>
            <p style="margin:0;font-size:13px;line-height:1.58;color:var(--ink-secondary);">${esc(inf.summary)}</p>
            <ul style="margin:0;padding-left:16px;font-size:12px;line-height:1.55;color:var(--ink-muted);">
              ${inf.details.map((d) => `<li>${esc(d)}</li>`).join("")}
            </ul>
          </div>
        </article>`;
      })
      .join("");

    pane.innerHTML = `
      <div class="section-stack">
        <div class="section-head">
          <div>
            <div class="section-eyebrow font-mono-num">CLOCKWISE 10-NODE TOUR · CALIBRATED MASTERPLAN</div>
            <h2 class="section-title font-display">顺时针 10 景游览与交互总平面</h2>
            <p class="section-desc">
              保留原 CAD 红线配准资料（5040 × 4900 px，RMS 0.607 px）；网页两版裁切总平的交互圆点按图中实际 10 处编号定位。点击圆点或下方视点列表，查看节点档案与效果图。
            </p>
          </div>
        </div>

        <!-- Interactive Calibrated Masterplan -->
        <section class="masterplan-stage">
          <div class="masterplan-toolbar">
            <div class="tag-row">
              <span class="tag-pill is-terracotta"><span class="accent-dot is-terracotta"></span>★ 一级主角（4 处）</span>
              <span class="tag-pill is-slate"><span class="accent-dot is-slate"></span>○ 次级支撑（6 处）</span>
              <span class="tag-pill font-mono-num">配准 RMS 0.607 px</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button type="button" id="toggleMasterplanLayerBtn" class="btn-muted pressable">切换图例标注版</button>
              <button type="button" id="openExploreBtn" class="btn-primary pressable">探索三维模型</button>
              <button type="button" id="zoomMasterplanBtn" class="btn-ghost pressable">全屏查看总平</button>
            </div>
          </div>

          <div class="masterplan-wrap" id="masterplanWrap">
            <img id="masterplanImg" data-src="${esc(DATA.meta.masterplanBase)}" width="1800" height="1365" alt="香山湿地公园彩色总平面图" decoding="async">
            <div id="masterplanPinsLayer" aria-label="总平面 10 个交互节点">
              ${pinsHtml}
            </div>
          </div>

          <!-- Active Node Quick Preview Bar -->
          <div id="activeNodePreview" class="mp-preview-bar"></div>
        </section>

        <!-- Additive viewpoint media, linked to the existing calibrated masterplan. -->

        <!-- Filter Bar & 10-Node Grid -->
        <section>
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">
            <div class="node-filter-bar" role="tablist" aria-label="节点层级筛选">
              <button type="button" class="filter-pill is-active" data-filter="all">全部 10 景</button>
              <button type="button" class="filter-pill" data-filter="core">四大核心主角 ★</button>
              <button type="button" class="filter-pill" data-filter="support">六大次级支撑 ○</button>
            </div>
            <span id="nodeCountHint" class="font-mono-num" style="font-size:12px;color:var(--ink-muted);">共显示 10 / 10 处节点</span>
          </div>
          <div class="node-grid" id="nodeGrid">
            ${cardsHtml}
          </div>
        </section>

        <!-- Supporting Infrastructure System -->
        <section>
          <div class="subsection-title">
            <span>基础设施系统（不占景观节点编号）</span>
            <span class="font-mono-num" style="font-size:12px;color:var(--ink-muted);font-weight:400;">原 CAD 林泊 · 空桥 · 四级护栏</span>
          </div>
          <div class="infra-grid">
            ${infraHtml}
          </div>
        </section>
      </div>
    `;

    updateActiveNodePreview();
  }

  function updateActiveNodePreview() {
    const box = qs("#activeNodePreview");
    if (!box) return;
    const node = getNodeById(state.activeNodeId);
    const isCore = node.tier === "core";
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
        <span class="tag-pill ${isCore ? "is-terracotta" : "is-slate"} font-mono-num">${isCore ? "★" : "○"} ${esc(node.folio)} ${esc(node.name)}</span>
        <div style="min-width:0;">
          <div style="font-size:13.5px;font-weight:600;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(node.subtitle)}</div>
          <div class="font-mono-num" style="font-size:11.5px;color:var(--ink-muted);">${esc(node.elevation)} · 原配准坐标 (${node.planPct.x}%, ${node.planPct.y}%)</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
        <button type="button" class="btn-primary pressable" data-open-node="${esc(node.id)}">查看完整档案</button>
        <button type="button" class="btn-ghost pressable" data-open-node-gallery="${esc(node.id)}" data-gallery-idx="0">大图</button>
      </div>
    `;
    document.dispatchEvent(new CustomEvent("xiangshan:nodechange", { detail: { id: node.id } }));
  }

  function setActiveNode(nodeId, openDetail, options) {
    const opts = options || {};
    const changed = state.activeNodeId !== String(nodeId);
    state.activeNodeId = String(nodeId);
    qsa(".mp-pin").forEach((pin) => {
      pin.classList.toggle("is-active", pin.dataset.pinId === state.activeNodeId);
    });
    qsa(".node-card").forEach((card) => {
      card.classList.toggle("is-highlighted", card.dataset.nodeCard === state.activeNodeId);
    });
    if (changed || !qs("#activeNodePreview [data-open-node]")) updateActiveNodePreview();
    if (state.view === "nodes" && !opts.skipHash) pushRoute("nodes");
    if (openDetail) {
      openNodeModal(state.activeNodeId);
    }
  }

  function applyNodeFilter(filter) {
    state.nodeFilter = filter;
    qsa(".filter-pill").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.filter === filter);
    });
    let visibleCount = 0;
    qsa(".node-card").forEach((card) => {
      const show = filter === "all" || card.dataset.nodeTier === filter;
      card.hidden = !show;
      if (show) visibleCount++;
    });
    qsa(".mp-pin").forEach((pin) => {
      const node = getNodeById(pin.dataset.pinId);
      const show = filter === "all" || node.tier === filter;
      pin.style.opacity = show ? "1" : "0.22";
    });
    const hint = qs("#nodeCountHint");
    if (hint) hint.textContent = `共显示 ${visibleCount} / ${DATA.nodes.length} 处节点`;
    if (state.view === "nodes") window.XiangshanImages.activateScope(qs("#pane-nodes"));
  }

  // ==================== 4. RENDER ECOLOGY, GRADING & DIAGRAMS ====================
  function renderEcology() {
    const pane = qs("#pane-ecology");
    if (!pane) return;

    const eco = DATA.ecology;
    const barTones = ["is-wood", "is-terracotta", "is-terracotta", "is-sage", "is-wood", "is-sage", "is-slate", "is-slate", "is-slate"];

    const elevHtml = eco.elevationProfile
      .map(
        (row, idx) => `
      <div class="elevation-row">
        <div>
          <div class="elevation-label">${esc(row.label)}</div>
          <div style="font-size:11px;color:var(--ink-muted);">${esc(row.note)}</div>
        </div>
        <div class="elevation-track">
          <div class="elevation-fill ${barTones[idx] || "is-slate"}" style="width:${row.pct}%;"></div>
        </div>
        <div class="elevation-val font-mono-num">${esc(row.value)}</div>
      </div>`
      )
      .join("");

    const spongeHtml = eco.spongeFlow
      .map(
        (s) => `
      <article class="metric-card" style="gap:6px;">
        <span class="tag-pill is-sage font-mono-num" style="align-self:flex-start;">STEP ${esc(s.step)}</span>
        <h3 style="margin:0;font-size:14.5px;font-weight:600;color:var(--ink);">${esc(s.title)}</h3>
        <p style="margin:0;font-size:12.5px;line-height:1.58;color:var(--ink-secondary);">${esc(s.detail)}</p>
      </article>`
      )
      .join("");

    const plantsHtml = eco.plantCommunities
      .map(
        (p) => `
      <article class="metric-card" style="gap:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="tag-pill is-sage font-mono-num">${esc(p.code)}</span>
          <span style="font-size:11.5px;color:var(--ink-muted);">${esc(p.zone)}</span>
        </div>
        <h3 style="margin:0;font-size:15.5px;font-weight:600;color:var(--ink);">${esc(p.name)}</h3>
        <div style="font-size:12.5px;color:var(--ink);line-height:1.5;"><strong>骨干植物：</strong>${esc(p.species)}</div>
        <p style="margin:0;font-size:12.5px;line-height:1.58;color:var(--ink-secondary);">${esc(p.role)}</p>
      </article>`
      )
      .join("");

    const diagramsHtml = eco.diagrams
      .map((d, idx) => {
        const isWide = d.id === "ana-section";
        return `
        <article class="diagram-card ${isWide ? "is-wide" : ""}">
          <div class="diagram-media" role="button" tabindex="0" data-lb-group="diagrams" data-lb-index="${idx}" aria-label="暗房放大 ${esc(d.title)}">
            <img ${window.XiangshanImages.attrs(d.src, false)} alt="${esc(d.title)}">
          </div>
          <div class="diagram-body">
            <div class="tag-row">
              <span class="tag-pill font-mono-num">${esc(d.category)}</span>
            </div>
            <h3 class="diagram-title font-display">${esc(d.title)}</h3>
            <p class="diagram-desc">${esc(d.caption)}</p>
          </div>
        </article>`;
      })
      .join("");

    const surveysHtml = eco.surveys
      .map(
        (sv, idx) => `
      <button type="button" class="survey-card pressable" data-lb-group="surveys" data-lb-index="${idx}" style="text-align:left;">
        <div class="survey-card-media">
          <img ${window.XiangshanImages.attrs(sv.src, false)} alt="${esc(sv.title)}">
        </div>
        <div class="survey-card-cap">
          <div class="font-mono-num" style="font-size:10.5px;color:var(--ink-muted);margin-bottom:2px;">${esc(sv.code)}</div>
          <div style="font-weight:600;color:var(--ink);margin-bottom:2px;">${esc(sv.title)}</div>
          <div>${esc(sv.caption)}</div>
        </div>
      </button>`
      )
      .join("");

    pane.innerHTML = `
      <div class="section-stack">
        <div class="section-head">
          <div>
            <div class="section-eyebrow font-mono-num">GRADING · SPONGE HYDROLOGY · PLANT COMMUNITIES</div>
            <h2 class="section-title font-display">竖向高程、海绵水文与生态群落</h2>
            <p class="section-desc">
              全园采用 0.50 m 等高距连续实高地形（+1.00 m 至 +6.00 m），将 +4.80 m 北岸高地至 +0.60 m 外河暂定常水位的 4.20 m 落差柔缓化解于林下、山窗与七段穿苇缓坡之间。
            </p>
          </div>
        </div>

        <!-- Elevation Profile -->
        <section class="elevation-bar-list">
          <div class="subsection-title" style="margin-bottom:2px;">
            <span>全园竖向控制标高剖面（+5.80 m → +0.60 m）</span>
            <span class="tag-pill is-slate font-mono-num">落差 4.20 m</span>
          </div>
          ${elevHtml}
        </section>

        <!-- Rain Garden 5-Step Sponge Flow -->
        <section>
          <div class="subsection-title">
            <span>读雨池五步海绵净化路径</span>
            <span class="font-mono-num" style="font-size:12px;color:var(--ink-muted);font-weight:400;">常水深 0.30 m · 1:10–1:13.3 缓坡浅滩</span>
          </div>
          <div class="sponge-grid">
            ${spongeHtml}
          </div>
        </section>

        <!-- 4 Plant Communities -->
        <section>
          <div class="subsection-title">
            <span>四大骨干植物群落与季相结构</span>
          </div>
          <div class="eco-grid">
            ${plantsHtml}
          </div>
        </section>

        <!-- Analysis Diagrams -->
        <section>
          <div class="subsection-title">
            <span>前期分析与竖向生态图解（点击暗房高清查看）</span>
            <span class="font-mono-num" style="font-size:12px;color:var(--ink-muted);font-weight:400;">${eco.diagrams.length} 张图版</span>
          </div>
          <div class="eco-grid">
            ${diagramsHtml}
          </div>
        </section>

        <!-- Satellite Imagery Excerpts -->
        <section>
          <div class="subsection-title">
            <span>场地卫星影像参考裁切</span>
            <span class="font-mono-num" style="font-size:11.5px;color:var(--ink-muted);font-weight:400;">日期未核 · 非现场地面实拍</span>
          </div>
          <div class="survey-grid">
            ${surveysHtml}
          </div>
        </section>
      </div>
    `;
  }

  // ==================== 5. RENDER A1 EXHIBITION BOARDS ====================
  function renderBoards() {
    const pane = qs("#pane-boards");
    if (!pane) return;

    const boards = DATA.boards;

    const slotsHtml = boards.a1Slots
      .map((slot, idx) => {
        const isReady = slot.status === "ready";
        const mediaBlock = isReady
          ? `<div class="board-plate is-portrait" role="button" tabindex="0" data-lb-single="${esc(slot.src)}" data-lb-title="${esc(slot.title)}" data-lb-caption="${esc(slot.dimensions)} · ${esc(slot.enTitle)}" aria-label="暗房查看高清 A1 展板">
              <img ${window.XiangshanImages.attrs(slot.src, false)} alt="${esc(slot.title)}">
            </div>`
          : `<div class="board-placeholder is-portrait" style="overflow:hidden;">
              <img data-xs-decorative-preview="" alt="" aria-hidden="true" style="display:none;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.14;filter:grayscale(60%);pointer-events:none;">
              <div style="position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:10px;max-width:340px;">
                <span class="board-badge font-mono-num">${esc(slot.folio)} · 热插拔展位</span>
                <div style="font-size:15px;font-weight:600;color:var(--ink);">A1 成图排版待接入</div>
                <div style="font-size:12px;line-height:1.6;color:var(--ink-secondary);">
                  将最终高清展板放入 <code class="font-mono-num" style="padding:1px 5px;border-radius:5px;background:var(--surface);border:1px solid var(--hairline);">${esc(slot.src)}</code> 并在数据层切换 <code class="font-mono-num">status: "ready"</code> 即可即刻启用暗房 2× 缩放审图。
                </div>
                <button type="button" class="btn-ghost pressable" data-lb-single="${esc(slot.previewSrc)}" data-lb-title="${esc(slot.title)}（底图预览）" data-lb-caption="${esc(slot.dimensions)}">先看当前高清底图</button>
              </div>
            </div>`;

        return `
        <article class="board-frame">
          ${mediaBlock}
          <div class="board-meta">
            <div>
              <div class="font-mono-num" style="font-size:11px;color:var(--ink-muted);margin-bottom:4px;">${esc(slot.dimensions)}</div>
              <h3 class="board-title font-display">${esc(slot.title)}</h3>
              <p class="board-desc font-mono-num" style="font-size:11.5px;">${esc(slot.enTitle)}</p>
            </div>
            <span class="board-badge ${isReady ? "is-ready" : ""}">${isReady ? "已就绪" : "待接入"}</span>
          </div>
          <ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.65;color:var(--ink-secondary);border-top:1px solid var(--hairline);padding-top:10px;">
            ${slot.contents.map((c) => `<li>${esc(c)}</li>`).join("")}
          </ul>
        </article>`;
      })
      .join("");

    const platesHtml = boards.processPlates
      .map(
        (pl, idx) => `
      <button type="button" class="process-item pressable" data-lb-group="plates" data-lb-index="${idx}" style="text-align:left;">
        <div class="process-item-media">
          <img ${window.XiangshanImages.attrs(pl.src, false)} alt="${esc(pl.title)}">
        </div>
        <div class="process-item-cap">
          <div class="font-mono-num" style="font-size:10.5px;color:var(--ink-muted);">${esc(pl.code)}</div>
          <div style="font-weight:600;color:var(--ink);margin:2px 0;">${esc(pl.title)}</div>
          <div style="font-size:11.5px;color:var(--ink-muted);">${esc(pl.meta)}</div>
        </div>
      </button>`
      )
      .join("");

    pane.innerHTML = `
      <div class="section-stack">
        <div class="section-head">
          <div>
            <div class="section-eyebrow font-mono-num">A1 EXHIBITION HALL · PRINT & PLATES</div>
            <h2 class="section-title font-display">A1 展板画廊与高精出图图版</h2>
            <p class="section-desc">${esc(boards.printNote)}</p>
          </div>
          <span class="tag-pill font-mono-num">2 × A1 竖版 · 10 张高精过程图版</span>
        </div>

        <section class="board-grid">
          ${slotsHtml}
        </section>

        <section>
          <div class="subsection-title">
            <span>当前可审阅高精图纸与图版（点击暗房 2× 放大）</span>
            <span class="font-mono-num" style="font-size:12px;color:var(--ink-muted);font-weight:400;">← / → 键盘切换</span>
          </div>
          <div class="process-strip">
            ${platesHtml}
          </div>
        </section>
      </div>
    `;
  }

  // ==================== 5-TAB GPU CROSS-GLIDE SWITCHER ====================
  function updateSegSlider(wrapId, sliderId, view, instant) {
    const wrap = qs("#" + wrapId);
    const slider = qs("#" + sliderId);
    if (!wrap || !slider) return;
    const activeBtn = qs(`.seg-btn[data-view="${view}"]`, wrap);
    if (!activeBtn) return;

    qsa(".seg-btn", wrap).forEach((btn) => {
      const isAct = btn === activeBtn;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-current", isAct ? "page" : "false");
    });

    if (activeBtn.offsetWidth > 0) {
      if (instant) slider.style.transition = "none";
      wrap.classList.add("has-slider");
      const baseLeft = parseFloat(getComputedStyle(slider).left) || 0;
      slider.style.width = activeBtn.offsetWidth + "px";
      slider.style.transform = `translate3d(${activeBtn.offsetLeft - baseLeft}px, 0, 0)`;
      if (instant) {
        void slider.offsetWidth;
        slider.style.transition = "";
      }
    }
  }

  function syncAllSliders(instant) {
    updateSegSlider("desktopSegWrap", "desktopSegSlider", state.view, instant);
    updateSegSlider("mobileSegWrap", "mobileSegSlider", state.view, instant);
  }

  function switchView(nextView, opts) {
    const options = opts || {};
    if (!VIEWS.includes(nextView)) nextView = "overview";
    const prevIdx = VIEWS.indexOf(state.view);
    const nextIdx = VIEWS.indexOf(nextView);
    const dirClass = options.instant || nextIdx === prevIdx ? "" : (nextIdx > prevIdx ? "is-enter-right" : "is-enter-left");
    state.view = nextView;

    VIEWS.forEach((v, idx) => {
      const pane = qs("#pane-" + v);
      if (!pane) return;
      pane.classList.remove("is-active", "is-left", "is-right", "is-enter-left", "is-enter-right");
      if (options.instant) pane.classList.add("is-no-transition");
      if (idx === nextIdx) {
        pane.classList.add("is-active");
        if (dirClass) {
          void pane.offsetWidth;
          pane.classList.add(dirClass);
        }
      } else if (idx < nextIdx) {
        pane.classList.add("is-left");
      } else {
        pane.classList.add("is-right");
      }
      if (options.instant) {
        void pane.offsetWidth;
        pane.classList.remove("is-no-transition");
      }
    });

    syncAllSliders(Boolean(options.instant));
    if (nextView === "nodes") ensureMapLoaded();
    const activePane = qs("#pane-" + nextView);
    if (!options.deferImages) window.XiangshanImages.activateScope(activePane);
    if (window.MotionBits && activePane) {
      if (typeof window.MotionBits.bindSpotlight === "function") window.MotionBits.bindSpotlight(activePane);
      if (typeof window.MotionBits.bindMagnet === "function") window.MotionBits.bindMagnet(activePane);
    }
    document.dispatchEvent(new CustomEvent("xiangshan:viewchange", { detail: { view: nextView } }));
    if (!options.skipHash) pushRoute(nextView);

    if (!options.keepScroll && window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  // ==================== THEME TOGGLE ====================
  function syncShareStockUI(stock) {
    const isDark = stock === "dark";
    const folio = qs("#shareFolio");
    if (folio) {
      folio.classList.toggle("stock-dark", isDark);
      folio.classList.toggle("stock-light", !isDark);
    }
    qsa(".share-theme-btn[data-card-theme]").forEach((btn) => {
      const act = btn.dataset.cardTheme === (isDark ? "dark" : "light");
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-selected", String(act));
    });
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    const metaTheme = qs('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", isDark ? "#0f0f11" : "#f5f5f7");
    const btn = qs("#themeToggleBtn");
    if (btn) {
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.title = isDark ? "切换亮色展厅" : "切换暗房展厅";
    }
    syncShareStockUI(isDark ? "dark" : "light");
    try {
      localStorage.setItem("k_gallery_theme", isDark ? "dark" : "light");
    } catch (_) {}
  }

  function initTheme() {
    let initial = "light";
    try {
      initial = localStorage.getItem("k_gallery_theme") || (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
    } catch (_) {}
    applyTheme(initial);

    const btn = qs("#themeToggleBtn");
    if (btn) {
      btn.addEventListener("click", () => {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        applyTheme(isDark ? "light" : "dark");
      });
    }
  }

  // ==================== NODE DETAIL MODAL ====================
  function openNodeModal(nodeId) {
    const node = getNodeById(nodeId);
    const modal = qs("#nodeModal");
    const body = qs("#nodeModalContent");
    if (!modal || !body) return;

    const idx = DATA.nodes.findIndex((n) => n.id === node.id);
    const prevNode = DATA.nodes[(idx - 1 + DATA.nodes.length) % DATA.nodes.length];
    const nextNode = DATA.nodes[(idx + 1) % DATA.nodes.length];
    const isCore = node.tier === "core";

    const extraThumbs =
      node.extraImages.length > 0
        ? `<div class="anchor-thumbs" style="margin-bottom:16px;">
            ${node.extraImages
              .map(
                (ex, i) => `
              <button type="button" class="anchor-thumb pressable" data-open-node-gallery="${esc(node.id)}" data-gallery-idx="${i + 1}" aria-label="${esc(ex.caption)}">
                <img ${window.XiangshanImages.attrs(ex.src, false)} alt="${esc(ex.caption)}">
                <span class="anchor-thumb-label">${esc(ex.caption.slice(0, 10))}</span>
              </button>`
              )
              .join("")}
          </div>`
        : "";

    body.innerHTML = `
      <div class="node-detail-hero" role="button" tabindex="0" data-open-node-gallery="${esc(node.id)}" data-gallery-idx="0" aria-label="暗房查看 ${esc(node.name)} 大图">
        <img ${window.XiangshanImages.attrs(node.image, true)} alt="${esc(node.folio)} ${esc(node.name)}">
      </div>
      ${extraThumbs}
      <div class="tag-row" style="margin-bottom:10px;">
        <span class="tag-pill ${isCore ? "is-terracotta" : "is-slate"}">${isCore ? "★ 一级核心主角 · 【" + esc(node.chapter) + "】" : "○ 次级支撑节点"}</span>
        <span class="tag-pill font-mono-num">NODE ${esc(node.folio)}</span>
        <span class="tag-pill">${esc(node.zone)}</span>
      </div>
      <h3 class="font-display" style="margin:0 0 4px;font-size:22px;font-weight:600;color:var(--ink);">${esc(node.folio)} ${esc(node.name)} · ${esc(node.subtitle)}</h3>
      <div class="font-mono-num" style="font-size:11.5px;color:var(--ink-muted);margin-bottom:14px;">${esc(node.enName)} · 总平坐标 (${node.planPct.x}%, ${node.planPct.y}%)</div>
      <ul style="margin:0 0 14px;padding-left:18px;font-size:13.5px;line-height:1.7;color:var(--ink-secondary);">
        ${node.highlights.map((h) => `<li style="margin-bottom:5px;">${esc(h)}</li>`).join("")}
      </ul>
      <div class="node-detail-meta">
        <div class="anchor-spec-item">
          <span class="anchor-spec-k">竖向标高</span>
          <span class="anchor-spec-v font-mono-num">${esc(node.elevation)}</span>
        </div>
        <div class="anchor-spec-item">
          <span class="anchor-spec-k">一人尺度微构造</span>
          <span class="anchor-spec-v">${esc(node.microScale)}</span>
        </div>
        <div class="anchor-spec-item">
          <span class="anchor-spec-k">植物配置</span>
          <span class="anchor-spec-v">${esc(node.plants.join(" · "))}</span>
        </div>
        <div class="anchor-spec-item">
          <span class="anchor-spec-k">五感与氛围</span>
          <span class="anchor-spec-v">${esc(node.sensory)}</span>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid var(--hairline);">
        <button type="button" class="btn-ghost pressable" data-open-node="${esc(prevNode.id)}">← ${esc(prevNode.folio)} ${esc(prevNode.name)}</button>
        <button type="button" class="btn-muted pressable" data-open-node-gallery="${esc(node.id)}" data-gallery-idx="0">暗房大图</button>
        <button type="button" class="btn-ghost pressable" data-open-node="${esc(nextNode.id)}">${esc(nextNode.folio)} ${esc(nextNode.name)} →</button>
      </div>
    `;

    openModalEl(modal);
    window.XiangshanImages.activateScope(body);
  }

  // ==================== DARKROOM LIGHTBOX ====================
  function getGalleryByGroup(group) {
    if (group === "diagrams") {
      return DATA.ecology.diagrams.map((d) => ({
        src: d.src,
        title: `${d.category} · ${d.title}`,
        caption: d.caption
      }));
    }
    if (group === "strategies") {
      return DATA.ecology.strategies.map((s) => ({
        src: s.src,
        title: `${s.step} · ${s.title}`,
        caption: "一席之地 · 香山湿地公园系统设计策略"
      }));
    }
    if (group === "surveys") {
      return DATA.ecology.surveys.map((sv) => ({
        src: sv.src,
        title: `${sv.code} · ${sv.title}`,
        caption: sv.caption
      }));
    }
    if (group === "plates") {
      return DATA.boards.processPlates.map((pl) => ({
        src: pl.src,
        title: `${pl.code} · ${pl.title}`,
        caption: pl.meta
      }));
    }
    return [];
  }

  function getNodeGallery(nodeId) {
    const node = getNodeById(nodeId);
    const items = [
      {
        src: node.image,
        title: `${node.folio} ${node.name} · ${node.subtitle}`,
        caption: `${node.elevation}｜${node.sensory}`
      }
    ];
    node.extraImages.forEach((ex) => {
      items.push({
        src: ex.src,
        title: `${node.folio} ${node.name} · 深化图版`,
        caption: ex.caption
      });
    });
    return items;
  }

  function renderLightboxSlide() {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item) return;
    const img = qs("#lbImg");
    const title = qs("#lbTitle");
    const cap = qs("#lbCaption");
    const meta = qs("#lbMeta");
    const prevBtn = qs("#lbPrevBtn");
    const nextBtn = qs("#lbNextBtn");

    state.lightboxZoomed = false;
    if (img) {
      img.classList.remove("is-zoomed");
      img.alt = item.title || "";
      window.XiangshanImages.load(img, item.src);
    }
    if (title) title.textContent = item.title || "";
    if (cap) cap.textContent = item.caption || "";
    if (meta) meta.textContent = `${state.lightboxIndex + 1} / ${state.lightboxItems.length} · 点击图片缩放`;
    const multi = state.lightboxItems.length > 1;
    if (prevBtn) prevBtn.style.display = multi ? "inline-flex" : "none";
    if (nextBtn) nextBtn.style.display = multi ? "inline-flex" : "none";
  }

  function openLightbox(items, startIndex) {
    if (!items || !items.length) return;
    state.lightboxItems = items;
    state.lightboxIndex = Math.max(0, Math.min(startIndex || 0, items.length - 1));
    renderLightboxSlide();
    openModalEl(qs("#lightboxModal"));
  }

  function stepLightbox(delta) {
    if (state.lightboxItems.length <= 1) return;
    state.lightboxIndex = (state.lightboxIndex + delta + state.lightboxItems.length) % state.lightboxItems.length;
    renderLightboxSlide();
  }

  function toggleLightboxZoom() {
    const img = qs("#lbImg");
    if (!img) return;
    state.lightboxZoomed = !state.lightboxZoomed;
    img.classList.toggle("is-zoomed", state.lightboxZoomed);
  }

  // ==================== INSTANT SEARCH (Cmd/Ctrl+K or /) ====================
  function buildSearchIndex() {
    const list = [];

    DATA.nodes.forEach((n) => {
      list.push({
        type: n.tier === "core" ? "★ 核心节点" : "○ 景观节点",
        title: `${n.folio} ${n.name} · ${n.subtitle}`,
        sub: `${n.zone} · ${n.elevation}`,
        keywords: `${n.folio} ${n.name} ${n.enName} ${n.chapter} ${n.subtitle} ${n.zone} ${n.elevation} ${n.microScale} ${n.sensory} ${n.plants.join(" ")} ${n.highlights.join(" ")}`.toLowerCase(),
        action: () => {
          switchView("nodes");
          setActiveNode(n.id, true);
        }
      });
    });

    DATA.narrativeStages.forEach((st) => {
      list.push({
        type: "叙事阶段",
        title: `${st.step} ${st.action} · ${st.chapter}`,
        sub: st.nodesText,
        keywords: `${st.action} ${st.chapter} ${st.enLabel} ${st.nodesText} ${st.summary}`.toLowerCase(),
        action: () => {
          switchView("overview");
        }
      });
    });

    DATA.ecology.plantCommunities.forEach((p) => {
      list.push({
        type: "植物群落",
        title: `${p.name}（${p.zone}）`,
        sub: p.species,
        keywords: `${p.code} ${p.name} ${p.zone} ${p.species} ${p.role}`.toLowerCase(),
        action: () => {
          switchView("ecology");
        }
      });
    });

    DATA.ecology.diagrams.forEach((d, idx) => {
      list.push({
        type: "分析图解",
        title: `${d.category} · ${d.title}`,
        sub: d.caption,
        keywords: `${d.category} ${d.title} ${d.caption}`.toLowerCase(),
        action: () => {
          switchView("ecology");
          openLightbox(getGalleryByGroup("diagrams"), idx);
        }
      });
    });

    DATA.infrastructure.forEach((inf) => {
      list.push({
        type: "基础设施",
        title: inf.name,
        sub: inf.tag,
        keywords: `${inf.name} ${inf.tag} ${inf.summary} ${inf.details.join(" ")}`.toLowerCase(),
        action: () => {
          switchView("nodes");
        }
      });
    });

    DATA.boards.a1Slots.forEach((b) => {
      list.push({
        type: "A1 展板",
        title: b.title,
        sub: b.dimensions,
        keywords: `${b.folio} ${b.title} ${b.enTitle} ${b.contents.join(" ")} a1 展板`.toLowerCase(),
        action: () => {
          switchView("boards");
        }
      });
    });

    return list;
  }

  let searchIndex = [];

  function renderSearchResults(query) {
    const container = qs("#searchResults");
    if (!container) return;
    const q = String(query || "").trim().toLowerCase();

    let matches;
    if (!q) {
      // Curated quick-jump suggestions
      matches = searchIndex.filter(
        (item) => item.type === "★ 核心节点" || item.type === "A1 展板"
      );
    } else {
      const terms = q.split(/\s+/).filter(Boolean);
      matches = searchIndex.filter((item) => terms.every((t) => item.keywords.includes(t)));
    }

    if (!matches.length) {
      container.innerHTML = `<div class="search-empty">未找到与「${esc(query)}」匹配的内容，试试搜索：疏影、山窗、苇曦、四时、读雨、4.92%、芦苇、A1</div>`;
      return;
    }

    container.innerHTML = matches
      .slice(0, 18)
      .map(
        (item, idx) => `
      <button type="button" class="search-item" data-search-hit="${idx}">
        <div style="min-width:0;">
          <div style="font-size:14px;font-weight:600;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(item.title)}</div>
          <div style="font-size:12px;color:var(--ink-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(item.sub)}</div>
        </div>
        <span class="tag-pill" style="flex-shrink:0;">${esc(item.type)}</span>
      </button>`
      )
      .join("");

    qsa("[data-search-hit]", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        const hit = matches[Number(btn.dataset.searchHit)];
        closeModalEl(qs("#searchModal"));
        if (hit && typeof hit.action === "function") hit.action();
      });
    });
  }

  function openSearchModal() {
    const modal = qs("#searchModal");
    const input = qs("#searchInput");
    openModalEl(modal);
    if (input) {
      input.value = "";
      renderSearchResults("");
      setTimeout(() => input.focus(), 40);
    }
  }

  // ==================== SHARE & LOCAL QR MODAL ====================
  function initShareModal() {
    const url = DATA.meta.deployUrl;
    const qrBox = qs("#shareQrBox");
    const urlText = qs("#shareUrlText");
    const folio = qs("#shareFolio");
    const copyBtn = qs("#copyUrlBtn");
    const dlBtn = qs("#downloadQrBtn");

    if (urlText) urlText.textContent = url;
    if (qrBox && window.QRMini) {
      qrBox.innerHTML = window.QRMini.toSvg(url, {
        size: 164,
        margin: 3,
        fg: "#1d1d1f",
        bg: "#ffffff"
      });
    }

    if (folio) {
      const toggleFold = () => folio.classList.toggle("is-open");
      folio.addEventListener("click", toggleFold);
      folio.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleFold();
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(url)
            .then(() => showToast("展厅链接已复制"))
            .catch(() => fallbackCopy(url));
        } else {
          fallbackCopy(url);
        }
      });
    }

    if (dlBtn && window.QRMini) {
      dlBtn.addEventListener("click", () => {
        const svgStr = window.QRMini.toSvg(url, {
          size: 720,
          margin: 4,
          fg: "#1d1d1f",
          bg: "#ffffff"
        });
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = 720;
            canvas.height = 720;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, 720, 720);
            ctx.drawImage(img, 0, 0, 720, 720);
            const pngUrl = canvas.toDataURL("image/png");
            triggerDownload(pngUrl, "xiangshan-park-for-one-qr.png");
            showToast("高清二维码 PNG 已保存");
          } catch (_) {
            triggerDownload(window.QRMini.toDataUrl(url, { size: 720, margin: 4 }), "xiangshan-park-for-one-qr.svg");
            showToast("矢量二维码 SVG 已保存");
          }
        };
        img.onerror = () => {
          triggerDownload(window.QRMini.toDataUrl(url, { size: 720, margin: 4 }), "xiangshan-park-for-one-qr.svg");
          showToast("矢量二维码 SVG 已保存");
        };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
      });
    }
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;top:0;";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("展厅链接已复制");
    } catch (_) {
      showToast("请手动复制链接");
    }
  }

  function triggerDownload(href, filename) {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Segmented nav buttons (desktop & mobile)
    qsa(".seg-btn[data-view]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        if (event.isTrusted && btn.closest("#mobileDock") && event.pointerType === "touch" &&
            state.view !== btn.dataset.view && document.documentElement.dataset.motion !== "reduce" &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches && typeof navigator.vibrate === "function") {
          try { navigator.vibrate(9); } catch (_) {}
        }
        switchView(btn.dataset.view);
      });
    });

    // Header utility buttons
    const openSearchBtn = qs("#openSearchBtn");
    if (openSearchBtn) openSearchBtn.addEventListener("click", openSearchModal);

    const shareBtn = qs("#shareBtn");
    if (shareBtn) {
      shareBtn.addEventListener("click", () => {
        const folio = qs("#shareFolio");
        if (folio) folio.classList.add("is-open");
        openModalEl(qs("#shareModal"));
      });
    }

    // Modal close buttons & backdrop clicks
    const closePairs = [
      ["#closeSearchBtn", "#searchModal"],
      ["#closeShareBtn", "#shareModal"],
      ["#lbCloseBtn", "#lightboxModal"],
      ["#closeNodeModalBtn", "#nodeModal"]
    ];
    closePairs.forEach(([btnSel, modalSel]) => {
      const btn = qs(btnSel);
      const modal = qs(modalSel);
      if (btn && modal) btn.addEventListener("click", () => closeModalEl(modal));
      if (modal) {
        modal.addEventListener("click", (e) => {
          if (e.target === modal) closeModalEl(modal);
        });
      }
    });

    // Lightbox controls
    const lbPrev = qs("#lbPrevBtn");
    const lbNext = qs("#lbNextBtn");
    const lbZoom = qs("#lbZoomBtn");
    const lbWall = qs("#lbWallToggleBtn");
    const lbImg = qs("#lbImg");
    const lbModal = qs("#lightboxModal");
    if (lbPrev) lbPrev.addEventListener("click", () => stepLightbox(-1));
    if (lbNext) lbNext.addEventListener("click", () => stepLightbox(1));
    if (lbZoom) lbZoom.addEventListener("click", toggleLightboxZoom);
    if (lbImg) lbImg.addEventListener("click", toggleLightboxZoom);
    if (lbWall && lbModal) {
      lbWall.addEventListener("click", () => {
        const isLight = lbModal.classList.toggle("wall-light");
        lbWall.setAttribute("aria-pressed", String(isLight));
        lbWall.textContent = isLight ? "暗房" : "白墙";
      });
    }

    // Share Folio light/dark paper stock switcher
    qsa(".share-theme-btn[data-card-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncShareStockUI(btn.dataset.cardTheme);
      });
    });

    // Interactive 4-stage gradient cards (Linjianyi obsidian active-tile parity)
    const setActiveStageCard = (card) => {
      if (!card) return;
      const track = card.closest(".gradient-track");
      if (!track) return;
      qsa(".gradient-stage", track).forEach((el) => el.classList.toggle("is-active", el === card));
    };
    document.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      const card = e.target && e.target.closest ? e.target.closest(".gradient-stage") : null;
      if (card) setActiveStageCard(card);
    }, true);
    document.addEventListener("focusin", (e) => {
      const card = e.target && e.target.closest ? e.target.closest(".gradient-stage") : null;
      if (card) setActiveStageCard(card);
    });

    // Smooth cross-site navigation glide back to K Portfolio
    document.addEventListener("click", (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[data-nav-leave="1"]') : null;
      if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const reduce = document.documentElement.dataset.motion === "reduce" || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (reduce) return;
      e.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(() => { window.location.href = link.href; }, 140);
    });

    // Search input
    const searchInput = qs("#searchInput");
    if (searchInput) {
      searchInput.addEventListener("input", () => renderSearchResults(searchInput.value));
    }

    // Masterplan toolbar buttons
    const toggleMpBtn = qs("#toggleMasterplanLayerBtn");
    if (toggleMpBtn) {
      toggleMpBtn.addEventListener("click", () => {
        const img = qs("#masterplanImg");
        if (!img) return;
        state.masterplanMode = state.masterplanMode === "base" ? "legend" : "base";
        const isLegend = state.masterplanMode === "legend";
        ensureMapLoaded();
        toggleMpBtn.textContent = isLegend ? "切回纯净校准底图" : "切换图例标注版";
        showToast(isLegend ? "已切换为图例标注版总平" : "已切换为纯净校准底图");
      });
    }

    const zoomMpBtn = qs("#zoomMasterplanBtn");
    if (zoomMpBtn) {
      zoomMpBtn.addEventListener("click", () => {
        openLightbox(
          [
            {
              src: DATA.meta.masterplanLegend,
              title: "彩色总平面图（含顺时针 10 景标注）",
              caption: "5040 × 4900 px · 14 px/m · 720 × 700 mm（1:500）"
            },
            {
              src: DATA.meta.masterplanBase,
              title: "彩色总平面图（纯净底图）",
              caption: "DXF 红线 65,502.1 m² · 红线配准 RMS 0.607 px"
            }
          ],
          state.masterplanMode === "legend" ? 0 : 1
        );
      });
    }

    // Delegated clicks across main stage & node modal
    document.addEventListener("click", (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      const goViewBtn = target.closest("[data-go-view]");
      if (goViewBtn) {
        switchView(goViewBtn.dataset.goView);
        return;
      }

      const jumpStageBtn = target.closest("[data-jump-stage]");
      if (jumpStageBtn) {
        setActiveStageCard(jumpStageBtn);
        const nid = jumpStageBtn.dataset.jumpStage;
        switchView("nodes", { skipHash: true });
        setActiveNode(nid, false);
        showToast(`已定位至 ${getNodeById(nid).folio} ${getNodeById(nid).name}`);
        return;
      }

      const locateBtn = target.closest("[data-locate-node]");
      if (locateBtn) {
        const nid = locateBtn.dataset.locateNode;
        switchView("nodes", { skipHash: true });
        setActiveNode(nid, false);
        showToast(`已在总平面标亮 ${getNodeById(nid).folio} ${getNodeById(nid).name}`);
        return;
      }

      const pinBtn = target.closest(".mp-pin[data-pin-id]");
      if (pinBtn) {
        setActiveNode(pinBtn.dataset.pinId, true);
        return;
      }

      const filterBtn = target.closest(".filter-pill[data-filter]");
      if (filterBtn) {
        applyNodeFilter(filterBtn.dataset.filter);
        return;
      }

      const nodeCard = target.closest(".node-card[data-node-card]");
      if (nodeCard) {
        setActiveNode(nodeCard.dataset.nodeCard, true);
        return;
      }

      const openNodeBtn = target.closest("[data-open-node]");
      if (openNodeBtn) {
        setActiveNode(openNodeBtn.dataset.openNode, true);
        return;
      }

      const nodeGalBtn = target.closest("[data-open-node-gallery]");
      if (nodeGalBtn) {
        const items = getNodeGallery(nodeGalBtn.dataset.openNodeGallery);
        openLightbox(items, Number(nodeGalBtn.dataset.galleryIdx || 0));
        return;
      }

      const lbGroupBtn = target.closest("[data-lb-group]");
      if (lbGroupBtn) {
        const items = getGalleryByGroup(lbGroupBtn.dataset.lbGroup);
        openLightbox(items, Number(lbGroupBtn.dataset.lbIndex || 0));
        return;
      }

      const lbSingleBtn = target.closest("[data-lb-single]");
      if (lbSingleBtn) {
        openLightbox(
          [
            {
              src: lbSingleBtn.dataset.lbSingle,
              title: lbSingleBtn.dataset.lbTitle || DATA.meta.title,
              caption: lbSingleBtn.dataset.lbCaption || ""
            }
          ],
          0
        );
      }
    });

    // Keyboard support for [role="button"] media frames
    document.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && document.activeElement && document.activeElement.getAttribute("role") === "button") {
        if (document.activeElement.id === "shareFolio") return;
        e.preventDefault();
        document.activeElement.click();
      }
    });

    // Global keyboard shortcuts (Cmd/Ctrl+K, /, Escape, ArrowLeft/ArrowRight)
    document.addEventListener("keydown", (e) => {
      const key = e.key;
      const inInput =
        document.activeElement &&
        (document.activeElement.tagName === "INPUT" ||
          document.activeElement.tagName === "TEXTAREA" ||
          document.activeElement.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && key.toLowerCase() === "k") {
        e.preventDefault();
        const sm = qs("#searchModal");
        if (sm && sm.classList.contains("is-closed")) openSearchModal();
        else closeModalEl(sm);
        return;
      }

      if (key === "/" && !inInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        openSearchModal();
        return;
      }

      const lbModalEl = qs("#lightboxModal");
      const lbOpen = lbModalEl && !lbModalEl.classList.contains("is-closed");
      if (lbOpen) {
        if (key === "Escape") {
          e.preventDefault();
          closeModalEl(lbModalEl);
        } else if (key === "ArrowLeft") {
          e.preventDefault();
          stepLightbox(-1);
        } else if (key === "ArrowRight") {
          e.preventDefault();
          stepLightbox(1);
        }
        return;
      }

      if (key === "Escape") {
        ["#searchModal", "#shareModal", "#nodeModal"].forEach((sel) => {
          const m = qs(sel);
          if (m && !m.classList.contains("is-closed")) closeModalEl(m);
        });
      }
    });

    // The accessible native selector updates the same node state and route as a map pin.
    document.addEventListener("change", (e) => { if (e.target && e.target.id === "polishNodePicker" && getNodeById(e.target.value)) setActiveNode(e.target.value, false); });

    // Hash routing, bfcache pageshow & slider resize sync
    function restoreRoute(routeState) {
      const dest = parseRouteHash();
      const changed = dest.view !== state.view || (dest.node && dest.node !== state.activeNodeId);
      if (!changed) return;
      ["#lightboxModal", "#nodeModal", "#searchModal", "#shareModal"].forEach(sel => closeModalEl(qs(sel)));
      switchView(dest.view, { skipHash: true, keepScroll: true, instant: true });
      if (dest.node) setActiveNode(dest.node, false, { skipHash: true });
      requestAnimationFrame(() => window.scrollTo({ top: routeState && Number.isFinite(routeState.xiangshanScrollY) ? routeState.xiangshanScrollY : 0, behavior: "auto" }));
    }
    window.addEventListener("popstate", e => restoreRoute(e.state));
    window.addEventListener("hashchange", () => restoreRoute(history.state));
    window.addEventListener("pageshow", () => {
      document.body.classList.remove("is-leaving");
      requestAnimationFrame(() => syncAllSliders(true));
    });

    window.addEventListener("resize", () => {
      requestAnimationFrame(() => syncAllSliders(true));
    });
  }

  // ==================== INIT ====================
  function init() {
    initTheme();
    renderOverview();
    renderAnchors();
    renderNodes();
    renderEcology();
    renderBoards();
    searchIndex = buildSearchIndex();
    initShareModal();
    bindEvents();

    const initialRoute = parseRouteHash();
    if (initialRoute.node) setActiveNode(initialRoute.node, false, { skipHash: true });
    switchView(initialRoute.view, { instant: true, skipHash: true, keepScroll: true, deferImages: true });
    requestAnimationFrame(() => window.XiangshanImages.activateScope(qs("#pane-" + state.view)));

    requestAnimationFrame(() => syncAllSliders(true));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => syncAllSliders(true));
    }

    if (window.MotionBits) {
      if (typeof window.MotionBits.refresh === "function") {
        window.MotionBits.refresh(document);
      } else if (typeof window.MotionBits.hydrate === "function") {
        window.MotionBits.hydrate(document);
      }
      if (typeof window.MotionBits.initClickSpark === "function") {
        window.MotionBits.initClickSpark();
      }
      if (typeof window.MotionBits.initScrollProgress === "function") {
        window.MotionBits.initScrollProgress();
      }
    }

    if (window.KShell) {
      window.KShell.init({
        siteId: "xiangshan",
        logoSrc: "./assets/logo-k.svg",
        searchPlaceholder: "搜索节点、锚点或分析图…",
        sectionGroupTitle: "一席之地 · 展厅章节",
        getSections: () => [
          { id: "overview", label: "项目概览", meta: "01" },
          { id: "anchors", label: "四大核心 · 林窗苇园", meta: "02" },
          { id: "nodes", label: "十景游览 · 交互总平", meta: "03" },
          { id: "ecology", label: "生态水文与竖向", meta: "04" },
          { id: "boards", label: "展板与公开图版", meta: "05" }
        ],
        getActiveSection: () => state.view,
        onSelectSection: (id) => switchView(id),
        onSearch: () => openSearchModal(),
        onShare: () => qs("#shareBtn")?.click(),
        onToggleTheme: () => qs("#themeToggleBtn")?.click(),
        sheets: [
          { backdrop: "#searchModal", box: ".modal-box", onClose: () => closeModalEl(qs("#searchModal")) },
          { backdrop: "#shareModal", box: ".modal-box", onClose: () => closeModalEl(qs("#shareModal")) },
          { backdrop: "#nodeModal", box: ".modal-box", onClose: () => closeModalEl(qs("#nodeModal")) }
        ]
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
