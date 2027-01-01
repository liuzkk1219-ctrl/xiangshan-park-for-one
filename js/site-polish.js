/* Progressive editorial and accessibility enhancement; original app owns routing, node IDs, QR and galleries. */
(function () {
  'use strict';
  const root = document.documentElement;
  const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const motionKey = 'xiangshan_reduce_motion';
  let manualReduce = false;
  try { manualReduce = localStorage.getItem(motionKey) === '1'; } catch (_) {}
  function effectiveReduce() { return manualReduce || Boolean(motionQuery && motionQuery.matches); }
  function applyMotion() {
    root.dataset.motion = effectiveReduce() ? 'reduce' : 'full';
    document.querySelectorAll('[data-polish-motion-toggle]').forEach(btn => {
      btn.textContent = effectiveReduce() ? '动效：已减少' : '动效：开启';
      btn.setAttribute('aria-pressed', String(effectiveReduce()));
      btn.title = motionQuery && motionQuery.matches ? '当前已遵循系统减少动效设置' : '切换网页动效（保留设置）';
      btn.disabled = Boolean(motionQuery && motionQuery.matches);
    });
    if (effectiveReduce()) {
      document.querySelectorAll('[data-decrypt]').forEach(el => {
        if (el._mbDecryptRaf) cancelAnimationFrame(el._mbDecryptRaf);
        if (el.dataset.decryptText) el.textContent = el.dataset.decryptText;
      });
      document.querySelectorAll('.mb-magnet-active').forEach(el => { el.classList.remove('mb-magnet-active'); el.style.transform = ''; });
    } else if (window.MotionBits) {
      // Existing motion library owns the bindings and avoids duplicate binding.
      if (typeof window.MotionBits.bindMagnet === 'function') window.MotionBits.bindMagnet(document);
      if (typeof window.MotionBits.initClickSpark === 'function') window.MotionBits.initClickSpark();
    }
  }
  // This script is loaded before DOMContentLoaded, so existing motion init sees the saved choice.
  root.dataset.motion = effectiveReduce() ? 'reduce' : 'full';
  if (motionQuery) {
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', applyMotion);
    else if (motionQuery.addListener) motionQuery.addListener(applyMotion);
  }
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));
  function e(tag, cls, text) { const el = document.createElement(tag); if (cls) el.className = cls; if (text != null) el.textContent = text; return el; }
  function attrs(el, key, value) { if (el && el.getAttribute(key) !== value) el.setAttribute(key, value); }
  function inert(el, state) { if (!el) return; if ('inert' in el) el.inert = state; else el.toggleAttribute('inert', state); }
  function motionButton() {
    const btn = e('button', 'polish-motion-btn'); btn.type = 'button'; btn.setAttribute('data-polish-motion-toggle', '');
    btn.addEventListener('click', () => { manualReduce = !manualReduce; try { localStorage.setItem(motionKey, manualReduce ? '1' : '0'); } catch (_) {} applyMotion(); });
    return btn;
  }
  // Editorial first view: one concept, the work itself, and two useful actions.
  function enhanceOverview(data) {
    const pane = $('#pane-overview'); const hero = $('.hero-copy', pane); if (!hero || hero.dataset.polished === '1') return;
    hero.dataset.polished = '1';
    const sub = $('.hero-subtitle', hero), lead = $('.hero-lead', hero), tags = $('.tag-row', hero), actions = $('.hero-actions', hero);
    if (!sub || !lead || !actions) return;
    const originalTagline = sub.textContent.trim(), originalLead = lead.textContent.trim();
    sub.textContent = data.meta.statement.solitudeTitle;
    lead.textContent = '在公共空间中，自由选择与他人、与水的距离。';
    const nodes = $('[data-go-view="nodes"]', actions), anchors = $('[data-go-view="anchors"]', actions), boards = $('[data-go-view="boards"]', actions);
    const explore = e('button','btn-primary pressable','探索三维模型');
    explore.type='button'; explore.id='overviewExploreBtn'; explore.setAttribute('data-magnet',''); actions.prepend(explore);
    if (nodes) {
      nodes.classList.remove('btn-primary','btn-muted'); nodes.classList.add('btn-ghost');
      nodes.setAttribute('data-magnet',''); nodes.textContent = '游览总平十景';
    }
    const heroTitle = $('.hero-title', hero);
    if (heroTitle && !heroTitle.querySelector('[data-split]')) {
      const place = $('.hero-title-place', heroTitle);
      const firstNode = heroTitle.firstChild;
      if (firstNode && firstNode.nodeType === 3 && firstNode.textContent.trim()) {
        const span = e('span', 'hero-title-main', firstNode.textContent.trim());
        span.setAttribute('data-split', '');
        span.setAttribute('data-split-step', '34');
        firstNode.replaceWith(span);
        if (place) span.after(document.createTextNode(' '));
      }
    }
    const details = e('details', 'polish-context'); details.append(e('summary', '', '场地背景与设计说明'));
    details.append(e('p', '', originalTagline), e('p', '', originalLead));
    details.append(e('p','','从住区到水岸，经过林下小径、观景廊与穿苇缓坡。可以停在树荫里，也可以走到水边；离人群多远，自己决定。'));
    if (tags) details.append(tags);
    const related=e('div','editorial-related-actions');
    if (anchors) { anchors.className = 'polish-text-action'; anchors.removeAttribute('data-magnet'); anchors.textContent='四核空间'; related.append(anchors); }
    if (boards) { boards.className = 'polish-text-action'; boards.textContent='现有公开图版与展板'; related.append(boards); }
    details.append(related); actions.after(details);
    const caption = $('.hero-media-caption > span:first-child', pane); if (caption) caption.textContent = '方案鸟瞰 · 查看大图';
    const img = $('.hero-media img', pane); if (img) { img.alt = '一席之地 · 香山湿地公园方案鸟瞰效果图'; img.fetchPriority = 'high'; }

    // Keep the exact research text and figures; progressively disclose them instead of repeating them.
    const stack=$('.section-stack',pane);
    const story = $('.gradient-track', pane)?.closest('section'), metrics = $('.metric-grid.is-six', pane)?.closest('section');
    if (story && metrics && story.parentElement === metrics.parentElement) metrics.before(story);
    if(story){
      story.classList.add('editorial-story');
      const head=$('.section-head',story), title=$('.section-title',head), desc=$('.section-desc',head);
      const evidence=e('details','editorial-disclosure story-evidence');
      evidence.append(e('summary','','阅读调研依据与四段空间策略'));
      const body=e('div','editorial-evidence-body');
      if(title){body.append(e('h3','',title.textContent));title.textContent='从经过到回返';}
      if(desc){body.append(desc.cloneNode(true));desc.textContent='四种停留方式，沿途自主选择。';}
      const heading=$('.section-eyebrow',head);if(heading) heading.textContent='FOUR SPATIAL GRADIENTS';
      $$('.gradient-stage',story).forEach((stage,i)=>{
        if (i === 0) stage.classList.add('is-active');
        const top = $('.gradient-stage-top', stage);
        if (top && !$('.stage-arrow', top)) {
          const arrow = e('span', 'stage-arrow', '↗');
          arrow.setAttribute('aria-hidden', 'true');
          top.append(arrow);
        }
        const summary=$('.gradient-stage-desc',stage);
        if(!summary)return;
        const item=e('div','editorial-evidence-item');
        const chapter=data.narrativeStages?.[i];
        item.append(e('h4','',chapter?chapter.action+' · '+chapter.chapter:$('.gradient-stage-title',stage)?.textContent||'空间策略'),summary);
        body.append(item);
      });
      const pop=$(':scope > p',story);if(pop)body.append(pop);
      evidence.append(body);story.append(evidence);
    }
    if(stack && story){
      const sections=Array.from(stack.children).filter(x=>x.tagName==='SECTION'&&!x.classList.contains('hero-card')&&x!==story);
      if(sections.length){
        const archive=e('details','editorial-disclosure editorial-archive');
        archive.append(e('summary','','设计依据与技术核验'));
        const content=e('div','editorial-archive-body');
        sections.forEach(section=>content.append(section));
        archive.append(content); stack.append(archive);
        archive.addEventListener('toggle',()=>{if(archive.open&&window.XiangshanImages)window.XiangshanImages.activateScope(archive);});
      }
    }
    const footer = $('.site-footer-inner'); if (footer && !footer.querySelector('[data-polish-motion-toggle]')) footer.append(motionButton());
  }
  function enhanceAnchors(data) {
    const pane=$('#pane-anchors'); if(!pane||pane.dataset.editorial==='1')return;pane.dataset.editorial='1';
    const head=$('.section-head',pane);
    const title=$('.section-title',head),desc=$('.section-desc',head),tags=$('.tag-row',head);
    if(title)title.textContent='林、窗、苇、园';
    if(desc)desc.textContent='四处核心空间，四种不同的停留体验。';
    if(tags)tags.remove(); // All four names remain in the cards and the original node archive.
    $$('.anchor-card',pane).forEach(card=>{
      const node=data.nodes.find(n=>'anchor-'+n.id===card.id);
      if(!node)return;
      const meta=$('.anchor-head',card), heading=$('.anchor-title',meta), row=$('.tag-row',meta);
      if(row)row.remove();
      if(heading){
        heading.textContent=node.folio+' '+node.name;
        heading.after(e('p','editorial-anchor-subtitle',node.subtitle));
      }
      const list=$('.anchor-desc',card);
      if(list)Array.from(list.children).slice(2).forEach(li=>li.remove());
      // These exact specs and all highlights are already present in the existing complete-node modal.
      const specs=$('.anchor-specs',card);if(specs)specs.remove();
      const locate=$('[data-locate-node]',card),full=$('[data-open-node]',card);
      if(locate&&full){
        full.classList.remove('btn-ghost');full.classList.add('btn-primary');full.textContent='完整档案';
        locate.classList.remove('btn-primary');locate.classList.add('btn-ghost');locate.textContent='总平定位';
        locate.before(full);
      }
      const redundant=$('.anchor-body [data-open-node-gallery]',card);if(redundant)redundant.remove();
    });
  }
  function enhanceMap(data) {
    const stage = $('#pane-nodes .masterplan-stage'); if (!stage || stage.querySelector('.polish-node-picker')) return;
    const pane=$('#pane-nodes');const desc=$('.section-head .section-desc',pane),heading=$('.section-head .section-title',pane),eye=$('.section-head .section-eyebrow',pane);
    if(heading)heading.textContent='十景游览';
    if(eye)eye.textContent='10 SCENES · MASTERPLAN';
    if(desc)desc.textContent='点击地图编号，打开节点档案。';
    const toolbar=$('.masterplan-toolbar',stage),legend=$('.tag-row',toolbar);
    if(legend){const fold=e('details','editorial-disclosure map-legend');fold.append(e('summary','','地图图例与校核'));legend.before(fold);fold.append(legend);fold.append(e('p','','总平采用 CAD 设计资料校核，网页图片为压缩预览。原始图纸配准记录 RMS 0.607 px。'));}
    const tags=$$('.masterplan-toolbar .tag-pill',stage);const rms=tags.find(x=>x.textContent.includes('RMS'));if(rms)rms.textContent='原图配准记录 RMS 0.607 px';
    const panel = e('div', 'polish-node-picker');
    const label = e('label', '', '当前游览节点'); label.htmlFor = 'polishNodePicker';
    const select = e('select'); select.id = 'polishNodePicker';
    for (const n of data.nodes) { const opt=e('option','',`${n.folio} ${n.name}${n.tier === 'core' ? '（核心）' : ''}`); opt.value=String(n.id); select.append(opt); }
    function syncChoice() { const active=$('.mp-pin.is-active',stage); if (active && select.querySelector(`option[value="${active.dataset.pinId}"]`)) select.value=active.dataset.pinId; }
    label.append(select); panel.append(label);
    const map = $('.masterplan-wrap',stage), preview = $('#activeNodePreview',stage);
    const side = e('div','editorial-map-side'); side.append(panel);
    if (preview) side.append(preview);

    if (map) map.before(side); else stage.prepend(side);
    syncChoice();
    const pins = $$('.mp-pin',stage);
    function syncPinSemantics() { pins.forEach(p=>{ const active=p.classList.contains('is-active'); if(active) attrs(p,'aria-current','location'); else p.removeAttribute('aria-current'); }); syncChoice(); }
    const pinObs = new MutationObserver(syncPinSemantics); pins.forEach(p=>pinObs.observe(p,{attributes:true,attributeFilter:['class']})); syncPinSemantics();
    const filters = $$('.filter-pill', $('#pane-nodes'));
    const filterBar = $('.node-filter-bar', $('#pane-nodes')); if(filterBar) attrs(filterBar,'role','group');
    function syncFilters(){filters.forEach(f=>attrs(f,'aria-pressed',String(f.classList.contains('is-active'))));}
    const fObs=new MutationObserver(syncFilters); filters.forEach(f=>fObs.observe(f,{attributes:true,attributeFilter:['class']}));syncFilters();
    const hint=$('#nodeCountHint'); if(hint){attrs(hint,'role','status');attrs(hint,'aria-live','polite');}
  }
  function editorialFold(label, nodes, description) {
    const fold=e('details','editorial-disclosure editorial-eco-fold');
    fold.append(e('summary','',label));
    const body=e('div','editorial-archive-body');
    if(description)body.append(e('p','polish-public-note',description));
    nodes.forEach(node=>body.append(node));
    fold.append(body);
    return fold;
  }
  function enhanceEcology() {
    const pane=$('#pane-ecology'),stack=pane&&$('.section-stack',pane);
    if(!stack||pane.dataset.editorialEco==='1')return;
    const head=$('.section-head',stack),title=head&&$('.section-title',head),desc=head&&$('.section-desc',head);
    const elev=$('.elevation-bar-list',stack),sponge=$('.sponge-grid',stack)?.closest('section');
    const plant=$('.eco-grid',stack)?.closest('section');
    const diag=$('.diagram-card',stack)?.closest('section'),survey=$('.survey-grid',stack)?.closest('section');
    const cards=diag?$$('.diagram-card',diag):[];
    const byIndex=index=>cards.find(card=>$('[data-lb-index="'+index+'"]',card));
    const ecology=byIndex(4),section=byIndex(5);
    if(!head||!elev||!sponge||!plant||!diag||!survey||cards.length!==7||!ecology||!section)return;
    pane.dataset.editorialEco='1';
    const intro=desc?.textContent.trim();
    if(title)title.textContent='水岸、地形与生境';
    const eyebrow=$('.section-eyebrow',head);if(eyebrow)eyebrow.textContent='WATER · LAND · HABITAT';
    if(desc)desc.textContent='从 +4.80 m 高地缓降至 +0.60 m 外河暂定常水位，组织亲水路径与湿地生境。';
    const featured=e('section','editorial-eco-feature');
    const heading=e('h3','editorial-board-label','读懂水岸');
    const grid=e('div','editorial-eco-pair');
    grid.append(ecology,section);featured.append(heading,grid);
    head.after(featured);
    const folds=e('div','editorial-eco-folds');
    folds.append(editorialFold('其余场地分析图 · 5 张',[diag]),
      editorialFold('竖向控制 · 9 处标高',[elev],intro),
      editorialFold('海绵系统 · 5 步净化',[sponge]),
      editorialFold('植物配置 · 4 类群落',[plant]),
      editorialFold('原始卫星影像参考 · 4 张',[survey],'影像日期未核，仅作区位参考，非现场实拍。'));
    stack.append(folds);
    const dt=$('.subsection-title > span:first-child',diag),count=$('.subsection-title > span:last-child',diag);
    if(dt)dt.textContent='场地分析图';
    if(count)count.textContent='5 张补充图版';
  }
  function currentPublicImage(src) {
    if (typeof src !== 'string' || !/^\.\/assets\/images\/[A-Za-z0-9_-]+\.webp$/.test(src)) return null;
    try { const url=new URL(src,document.baseURI); if(url.origin!==location.origin) return null; return url; } catch (_) { return null; }
  }
  function enhanceBoards(data) {
    const pane=$('#pane-boards'); if(!pane||pane.dataset.polished==='1') return; pane.dataset.polished='1';
    const slots=data.boards.a1Slots||[], plates=data.boards.processPlates||[];
    const title=$('.section-title',pane); if(title) title.textContent='展板与公开图版';
    const header=$('.section-head',pane); if(header){ const tag=$('.tag-pill',header); const ready=slots.filter(s=>s.status==='ready').length; if(tag) tag.textContent=ready?`${plates.length} 张公开图版 · A1 已公开 ${ready}/${slots.length}`:`${plates.length} 张公开图版 · A1 成图待整理`; }
    $$('.board-frame',pane).forEach((card,i)=>{
      const slot=slots[i], placeholder=$('.board-placeholder',card); if(!slot||!placeholder||slot.status==='ready'||!currentPublicImage(slot.previewSrc)) return;
      const preview=e('figure','polish-board-preview'); preview.style.margin='0';
      const image=e('img'); window.XiangshanImages.prepare(image,slot.previewSrc,false); image.alt=`${slot.title} · 当前公开底图预览`;
      const cap=e('figcaption');cap.append(e('p','','A1 最终成图尚未公开。下方为本展位对应的现有方案底图。'));
      const btn=$('[data-lb-single]',placeholder);if(btn){btn.textContent='查看当前底图';cap.append(btn);}
      preview.append(image,cap);placeholder.replaceWith(preview);
      const badges=$$('.board-badge',card); badges.forEach(b=>{if(b.textContent.trim()==='待接入')b.textContent='成图待整理';});
    });
    const process=$('.process-strip',pane);if(!process)return;
    const sub=process.previousElementSibling;if(sub&&sub.classList.contains('subsection-title')){const text=sub.firstElementChild;if(text)text.textContent='现有公开图版';}
    const note=e('p','polish-public-note','点击图版即可放大浏览设计细节，左右切换查看其他图版。本页展示网页预览，并非最终 A1 源文件、CAD 文件或无损原图。');process.before(note);
    // The public collection is the viewing experience; unfinished A1 slots are reference only.
    const gallery=process.parentElement, grid=$('.board-grid',pane);
    if(gallery&&grid&&gallery.parentElement===grid.parentElement){
      gallery.classList.add('editorial-plates');
      grid.before(gallery);
      if(slots.length && slots.every(slot=>slot.status!=='ready')){
        const boardHistory=editorialFold('方案版式记录 · 最终展板未公开',[grid],'此处保留早期 A1 版式与方案底图，仅供回顾；最终展板未公开。');
        gallery.after(boardHistory);
        const badge=$('.tag-pill',header);if(badge)badge.textContent=plates.length+' 张公开图版';
      }else{
        const title=e('h3','editorial-board-label','A1 展位 · 方案底图预览');grid.before(title);
      }
    }
    if(note)note.textContent='点击图版查看细节；左右切换浏览。以下均为公开网页预览，不提供原始设计文件。';
    if(sub&&sub.classList.contains('subsection-title')){
      const label=sub.firstElementChild;if(label)label.textContent='公开图版 · 10 张';
      const keys=sub.lastElementChild;if(keys)keys.classList.add('editorial-keyboard-hint');
    }
  }
  function paneAccessibility() {
    const panes=$$('.view-pane'); if(!panes.length) return;
    function syncPanes(){panes.forEach(p=>{const open=p.classList.contains('is-active');inert(p,!open);attrs(p,'aria-hidden',String(!open));attrs(p,'tabindex','-1');});}
    const obs=new MutationObserver(syncPanes);panes.forEach(p=>obs.observe(p,{attributes:true,attributeFilter:['class']}));syncPanes();
    const skip=e('a','polish-skip','跳到当前页面内容');skip.href='#viewStage';
    skip.addEventListener('click',ev=>{ev.preventDefault();const p=$('.view-pane.is-active');if(p){p.focus({preventScroll:true});p.scrollIntoView({block:'start',behavior:effectiveReduce()?'auto':'smooth'});}});document.body.prepend(skip);
  }
  function dialogAccessibility() {
    const modals=$$('.modal-backdrop'); if(!modals.length) return;
    const background=[$('.glass-header'),$('.site-main'),$('.site-footer'),$('#mobileDock')].filter(Boolean);
    const restore=new Map();let stack=[];
    const getFocusable=m=>$$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',m).filter(el=>el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'&&!el.closest('[inert]'));
    const isOpen=m=>!m.classList.contains('is-closed');
    function syncDialogs(){
      const priorTop=stack[stack.length-1];const opened=modals.filter(isOpen);let closedTop=null;
      if(priorTop&&!opened.includes(priorTop)) closedTop=priorTop;
      stack=stack.filter(m=>opened.includes(m));
      for(const m of opened)if(!stack.includes(m)){const focused=document.activeElement;const inherited=closedTop&&closedTop.contains(focused)?restore.get(closedTop):null;restore.set(m,inherited||focused);stack.push(m);}
      const top=stack[stack.length-1]||null;
      background.forEach(el=>inert(el,Boolean(top)));
      modals.forEach(m=>{const active=m===top;inert(m,!active);attrs(m,'aria-hidden',String(!active));attrs(m,'aria-modal',String(active));});
      if(top&&top!==priorTop){
        const candidate=closedTop&&restore.get(closedTop);if(candidate&&top.contains(candidate)&&candidate.isConnected)candidate.focus({preventScroll:true});
        if(!top.contains(document.activeElement)){const input=top.id==='searchModal'?$('#searchInput',top):null;const target=input||getFocusable(top)[0]||top; if(target===top)attrs(top,'tabindex','-1');target.focus({preventScroll:true});}
      }else if(!top&&closedTop){const saved=restore.get(closedTop);const target=saved&&saved.isConnected&&!saved.closest('[inert]')?saved:$$('.seg-btn.active').find(b=>b.getClientRects().length>0)||$('.view-pane.is-active');if(target)target.focus({preventScroll:true});}
      else if(top&&!top.contains(document.activeElement)){const target=getFocusable(top)[0]||top;attrs(top,'tabindex','-1');target.focus({preventScroll:true});}
      for(const m of Array.from(restore.keys()))if(!opened.includes(m))restore.delete(m);
    }
    const obs=new MutationObserver(syncDialogs);modals.forEach(m=>obs.observe(m,{attributes:true,attributeFilter:['class']}));
    const nodeContent=$('#nodeModalContent'); if(nodeContent)obs.observe(nodeContent,{childList:true});syncDialogs();
    document.addEventListener('keydown',ev=>{
      if(ev.key!=='Tab')return;const top=stack[stack.length-1];if(!top)return;const all=getFocusable(top);if(!all.length){ev.preventDefault();top.focus();return;}
      const first=all[0],last=all[all.length-1],active=document.activeElement;
      if(ev.shiftKey&&(active===first||!top.contains(active))){ev.preventDefault();last.focus();}else if(!ev.shiftKey&&(active===last||!top.contains(active))){ev.preventDefault();first.focus();}
    },true);
    const folio=$('#shareFolio');if(folio){const sync=()=>attrs(folio,'aria-expanded',String(folio.classList.contains('is-open')));new MutationObserver(sync).observe(folio,{attributes:true,attributeFilter:['class']});sync();}
  }
  function init(){
    const data=window.XIANGSHAN_DATA;if(!data||!data.meta||!data.meta.statement)return;
    enhanceOverview(data); enhanceAnchors(data); enhanceMap(data); enhanceEcology(); enhanceBoards(data);
    window.XiangshanImages.activateScope($('.view-pane.is-active'));
    paneAccessibility(); dialogAccessibility();
    // A visible in-page setting on overview as well as footer, without crowding mobile header.
    const details=$('.polish-context');if(details&&!details.querySelector('[data-polish-motion-toggle]'))details.append(e('p','', '阅读设置：'),motionButton());
    applyMotion();
    if (window.MotionBits) {
      if (typeof window.MotionBits.hydrate === 'function') window.MotionBits.hydrate(document);
      if (typeof window.MotionBits.initScrollProgress === 'function') window.MotionBits.initScrollProgress();
    }
  }
  function syncThemeChrome(){ const meta=$('meta[name="theme-color"]');if(meta)meta.content=root.dataset.theme==='dark'?'#000000':'#f5f5f7'; }
  new MutationObserver(syncThemeChrome).observe(root,{attributes:true,attributeFilter:['data-theme']});
  syncThemeChrome();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
