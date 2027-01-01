/**
 * MotionBits — 零打包纯原生动效引擎（灵感源自 React Bits 开源动效库）
 * 包含 4 个契合瑞士黑白建筑美学的克制物理动效：
 * 1. SplitText     — 逐字遮罩弹簧升起（支持中英文零抖动）
 * 2. DecryptedText — 建筑等宽编号/坐标乱码解码定格
 * 3. Magnet        — 桌面端主按钮阻尼磁吸微跟随
 * 4. ClickSpark    — 全局点击极细黑白建筑刻度线放射反馈
 */
(function () {
  const reducedMotion = () =>
    document.documentElement.dataset.motion === "reduce" ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const hasFinePointer = () =>
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ==================== 1. SPLIT TEXT ====================
  function splitText(root) {
    const scope = root || document;
    const nodes = scope.querySelectorAll("[data-split]");
    nodes.forEach((el) => {
      if (el.dataset.splitDone === "1") return;
      const raw = el.textContent || "";
      if (!raw.trim()) return;
      el.dataset.splitDone = "1";
      el.setAttribute("aria-label", raw);

      if (reducedMotion()) return;

      const chars = Array.from(raw);
      const step = Number(el.dataset.splitStep || 26);
      const baseDelay = Number(el.dataset.splitDelay || 20);
      el.textContent = "";
      const frag = document.createDocumentFragment();
      chars.forEach((ch, idx) => {
        if (ch === " ") {
          frag.appendChild(document.createTextNode(" "));
          return;
        }
        const mask = document.createElement("span");
        mask.className = "mb-split-mask";
        mask.setAttribute("aria-hidden", "true");
        const inner = document.createElement("span");
        inner.className = "mb-split-char";
        inner.textContent = ch;
        inner.style.animationDelay = `${baseDelay + idx * step}ms`;
        mask.appendChild(inner);
        frag.appendChild(mask);
      });
      el.appendChild(frag);
    });
  }

  // ==================== 2. DECRYPTED TEXT ====================
  const GLYPHS = "0123456789ABCDEF·/°NE";

  function runDecrypt(el, targetText) {
    const finalStr = targetText != null ? String(targetText) : (el.dataset.decryptText || el.textContent || "");
    el.dataset.decryptText = finalStr;
    if (reducedMotion() || !finalStr) {
      el.textContent = finalStr;
      return;
    }
    if (el._mbDecryptRaf) cancelAnimationFrame(el._mbDecryptRaf);

    const chars = Array.from(finalStr);
    const keepStatic = (c) => /[\s·/°•\-—|:，。,.]/.test(c);
    const totalTicks = Math.max(8, Math.min(18, chars.length * 2));
    let tick = 0;
    let lastTime = 0;

    function step(now) {
      if (reducedMotion()) { el._mbDecryptRaf = null; el.textContent = finalStr; return; }
      if (now - lastTime >= 32) {
        lastTime = now;
        tick++;
        const revealed = Math.floor((tick / totalTicks) * chars.length);
        let out = "";
        for (let i = 0; i < chars.length; i++) {
          if (i < revealed || keepStatic(chars[i])) out += chars[i];
          else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        el.textContent = out;
        if (tick >= totalTicks) {
          el._mbDecryptRaf = null;
          el.textContent = finalStr;
          return;
        }
      }
      el._mbDecryptRaf = requestAnimationFrame(step);
    }
    el._mbDecryptRaf = requestAnimationFrame(step);
  }

  function decryptText(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-decrypt]").forEach((el) => {
      const txt = el.dataset.decryptText || el.textContent || "";
      el.dataset.decryptText = txt;
      runDecrypt(el, txt);
      if (el.dataset.decryptHover !== undefined && !el.dataset.decryptHoverBound && hasFinePointer()) {
        el.dataset.decryptHoverBound = "1";
        el.addEventListener("pointerenter", () => runDecrypt(el, el.dataset.decryptText));
      }
    });
  }

  // ==================== 3. MAGNET ====================
  function bindMagnet(root) {
    if (!hasFinePointer() || reducedMotion()) return;
    const scope = root || document;
    scope.querySelectorAll("[data-magnet]").forEach((el) => {
      if (el.dataset.magnetBound === "1") return;
      el.dataset.magnetBound = "1";
      const strength = Number(el.dataset.magnetStrength || 0.2);
      const maxShift = Number(el.dataset.magnetMax || 5.5);
      let rect = null;
      let raf = null;
      let mx = 0, my = 0;

      el.addEventListener("pointerenter", () => {
        rect = el.getBoundingClientRect();
      });
      el.addEventListener("pointermove", (e) => {
        if (reducedMotion() || !el.hasAttribute("data-magnet")) { el.classList.remove("mb-magnet-active"); el.style.transform = ""; return; }
        if (!rect) rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        mx = Math.max(-maxShift, Math.min(maxShift, (e.clientX - (rect.left + rect.width / 2)) * strength));
        my = Math.max(-maxShift, Math.min(maxShift, (e.clientY - (rect.top + rect.height / 2)) * strength));
        if (!raf) {
          raf = requestAnimationFrame(() => {
            raf = null;
            el.classList.add("mb-magnet-active");
            el.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
          });
        }
      }, { passive: true });
      el.addEventListener("pointerleave", () => {
        rect = null;
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        el.classList.remove("mb-magnet-active");
        el.style.transform = "";
      });
    });
  }

  // ==================== 4. CLICK SPARK (O(1) Zero-Reflow Architectural Ticks) ====================
  let sparkInited = false;
  function initClickSpark() {
    if (sparkInited || reducedMotion()) return;
    sparkInited = true;

    const canvas = document.createElement("canvas");
    canvas.id = "mbClickSparkCanvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:98;";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const sparks = [];
    let rafId = null;

    function detectDarkSurface(target) {
      if (target && target.closest) {
        if (target.closest(".id-card-back, .stock-light, #lightboxModal.wall-light")) return false;
        if (target.closest(".id-card-front, .stock-dark, #lightboxModal")) return true;
        if (target.closest(".gradient-stage.is-active, .btn-primary")) return document.documentElement.dataset.theme !== "dark";
      }
      return document.documentElement.dataset.theme === "dark";
    }

    function loop(now) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        const t = (now - s.start) / s.duration;
        if (t >= 1) {
          sparks.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - t, 3);
        const dist = ease * s.radius;
        const len = s.len * (1 - ease * 0.72);
        const alpha = (1 - t) * 0.72;

        ctx.strokeStyle = s.dark ? `rgba(255,255,255,${alpha.toFixed(3)})` : `rgba(17,17,17,${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.15;
        ctx.lineCap = "round";

        for (let k = 0; k < s.count; k++) {
          const ang = (Math.PI * 2 * k) / s.count + s.offset;
          const x1 = s.x + Math.cos(ang) * dist;
          const y1 = s.y + Math.sin(ang) * dist;
          const x2 = s.x + Math.cos(ang) * (dist + len);
          const y2 = s.y + Math.sin(ang) * (dist + len);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
      if (sparks.length > 0) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }

    document.addEventListener("pointerdown", (e) => {
      if (reducedMotion()) return;
      if (e.button && e.button !== 0) return;
      sparks.push({
        x: e.clientX,
        y: e.clientY,
        start: performance.now(),
        duration: 340,
        radius: 17,
        len: 7,
        count: 8,
        offset: Math.PI / 8,
        dark: detectDarkSurface(e.target)
      });
      if (!rafId) rafId = requestAnimationFrame(loop);
    }, { passive: true });
  }

  // ==================== 5. CURSOR SPOTLIGHT SHEEN (LINJIANYI PARITY) ====================
  function bindSpotlight(root) {
    if (!hasFinePointer() || reducedMotion()) return;
    const scope = root || document;
    const cards = scope.querySelectorAll(".gradient-stage, .anchor-card, .node-card, .diagram-card, .metric-card, .masterplan-stage, .elevation-bar-list");
    cards.forEach((card) => {
      if (card.dataset.spotlightBound === "1") return;
      card.dataset.spotlightBound = "1";
      let rect = null;
      let raf = null;
      let px = "50%", py = "50%";
      card.addEventListener("pointerenter", () => { rect = card.getBoundingClientRect(); }, { passive: true });
      card.addEventListener("pointermove", (e) => {
        if (reducedMotion()) return;
        if (!rect) rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        px = `${(e.clientX - rect.left).toFixed(1)}px`;
        py = `${(e.clientY - rect.top).toFixed(1)}px`;
        if (!raf) {
          raf = requestAnimationFrame(() => {
            raf = null;
            card.style.setProperty("--mx", px);
            card.style.setProperty("--my", py);
          });
        }
      }, { passive: true });
      card.addEventListener("pointerleave", () => {
        rect = null;
        if (raf) { cancelAnimationFrame(raf); raf = null; }
      }, { passive: true });
    });
  }

  // ==================== 6. READING PROGRESS HAIRLINE (LINJIANYI PARITY) ====================
  let scrollInited = false;
  function initScrollProgress() {
    if (scrollInited) return;
    const bar = document.getElementById("scrollProgressBar");
    if (!bar) return;
    scrollInited = true;
    let raf = null;
    function sync() {
      raf = null;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, window.scrollY / max));
      bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    }
    window.addEventListener("scroll", () => {
      if (!raf) raf = requestAnimationFrame(sync);
    }, { passive: true });
    window.addEventListener("resize", () => {
      if (!raf) raf = requestAnimationFrame(sync);
    }, { passive: true });
    document.addEventListener("xiangshan:viewchange", () => {
      requestAnimationFrame(sync);
    });
    sync();
  }

  // ==================== 7. GALLERY LIGHT / DARK WALL THEME ====================
  const THEME_KEY = "k_gallery_theme";

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#000000" : "#f5f5f7");
    try { localStorage.setItem(THEME_KEY, isDark ? "dark" : "light"); } catch (_) {}
  }

  function initThemeToggle(btnId, onChange) {
    const btn = document.getElementById(btnId || "themeToggleBtn");
    let saved = "light";
    try { saved = localStorage.getItem(THEME_KEY) || document.documentElement.dataset.theme || "light"; } catch (_) {}
    applyTheme(saved);

    function syncBtn() {
      if (!btn) return;
      const isDark = document.documentElement.dataset.theme === "dark";
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.setAttribute("aria-label", isDark ? "切换亮色展墙" : "切换暗房展墙");
      btn.title = isDark ? "亮色展墙" : "暗房展墙";
      btn.innerHTML = isDark
        ? `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`
        : `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.2 14.4A8.2 8.2 0 1 1 9.6 3.8a6.4 6.4 0 0 0 10.6 10.6Z"/></svg>`;
    }

    syncBtn();
    if (btn && !btn.dataset.themeBound) {
      btn.dataset.themeBound = "1";
      btn.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(next);
        syncBtn();
        if (typeof onChange === "function") onChange(next);
      });
    }
  }

  function hydrate(root) {
    splitText(root);
    decryptText(root);
    bindMagnet(root);
    bindSpotlight(root);
  }

  window.MotionBits = {
    splitText,
    decryptText,
    runDecrypt,
    bindMagnet,
    bindSpotlight,
    initClickSpark,
    initScrollProgress,
    initThemeToggle,
    applyTheme,
    hydrate
  };
})();
