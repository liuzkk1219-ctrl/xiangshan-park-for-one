/* R208: image sources are attached only to the selected pane, or when a modal is opened. */
(function(){
  'use strict';
  const dimensions = {"./assets/images/ana-ecology.webp":[1400,805],"./assets/images/ana-grading.webp":[1400,2707],"./assets/images/ana-location.webp":[1400,765],"./assets/images/ana-section.webp":[1130,1182],"./assets/images/ana-solitude.webp":[1391,241],"./assets/images/ana-soundscape.webp":[1400,773],"./assets/images/ana-timeline.webp":[1400,391],"./assets/images/hero-aerial.webp":[1344,756],"./assets/images/infra-kongqiao.webp":[1000,1000],"./assets/images/masterplan-base.webp":[1800,1365],"./assets/images/masterplan-legend.webp":[1800,1159],"./assets/images/node-01-yingying.webp":[1000,1000],"./assets/images/node-02-juchang.webp":[1000,1000],"./assets/images/node-03-mupo.webp":[1000,1000],"./assets/images/node-03b-caojie.webp":[1000,1000],"./assets/images/node-04-shuying.webp":[1152,864],"./assets/images/node-05-duyu.webp":[1000,1000],"./assets/images/node-06-shanchuang.webp":[1152,864],"./assets/images/node-07-duwan.webp":[1000,1000],"./assets/images/node-08-weixi.webp":[1152,864],"./assets/images/node-09-chunggu.webp":[1200,675],"./assets/images/node-09-dongting.webp":[1200,900],"./assets/images/node-09-sishi.webp":[1152,864],"./assets/images/node-10-tingchao.webp":[1000,1000],"./assets/images/plan-04-shuying.webp":[1194,1185],"./assets/images/plan-09-sishi.webp":[1200,593],"./assets/images/strat-01.webp":[1000,750],"./assets/images/strat-02.webp":[1000,429],"./assets/images/strat-03.webp":[1000,429],"./assets/images/strat-04.webp":[1000,429],"./assets/images/survey-01.webp":[1000,394],"./assets/images/survey-02.webp":[1000,394],"./assets/images/survey-03.webp":[1000,394],"./assets/images/survey-04.webp":[1000,394]};
  const bindings = new WeakMap();
  function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function attrs(src,eager){
    const d=dimensions[src],size=d?' width="'+d[0]+'" height="'+d[1]+'"':'';
    return 'data-xs-src="'+esc(src)+'"'+size+' loading="'+(eager?'eager':'lazy')+'" decoding="async"'+(eager?' fetchpriority="high"':'');
  }
  function prepare(img,src,eager){
    img.dataset.xsSrc=src;
    const d=dimensions[src];
    if(d){img.width=d[0];img.height=d[1];}
    img.loading=eager?'eager':'lazy';img.decoding='async';
    if(eager)img.fetchPriority='high';
  }
  function clearNote(img){
    const b=bindings.get(img);if(b&&b.note){b.note.remove();b.note=null;}
  }
  function watch(img){
    if(bindings.has(img))return;
    const b={note:null};bindings.set(img,b);
    img.addEventListener('load',()=>{img.dataset.xsImageState='ready';clearNote(img);});
    img.addEventListener('error',()=>{
      if(!img.getAttribute('src'))return;
      img.dataset.xsImageState='error';clearNote(img);
      const note=document.createElement('span');note.className='xs-image-error-note';
      note.setAttribute('role','status');note.textContent=(img.alt?img.alt+'：':'')+'图像暂未加载，可稍后刷新；文字和导航仍可使用。';
      const host=img.id==='masterplanImg'?img.parentElement:img;
      if(host&&host.parentElement){host.insertAdjacentElement('afterend',note);b.note=note;}
    });
  }
  function load(img,src){
    if(!img||!src)return false;
    watch(img);
    if(img.getAttribute('src')===src)return false;
    clearNote(img);img.dataset.xsImageState='loading';img.setAttribute('src',src);return true;
  }
  function activateScope(scope){
    if(!scope)return 0;
    let n=0;
    for(const img of scope.querySelectorAll('img[data-xs-src]')){
      if(img.closest('[hidden],details:not([open])'))continue;
      if(load(img,img.dataset.xsSrc))n++;
    }
    return n;
  }
  document.addEventListener('toggle',event=>{const d=event.target;if(d.tagName==='DETAILS'&&d.open&&(!d.closest('.view-pane')||d.closest('.view-pane.is-active')))activateScope(d);},true);
  window.XiangshanImages=Object.freeze({attrs,prepare,load,activateScope,dimensions:Object.freeze(dimensions)});
})();
