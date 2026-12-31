(()=>{'use strict';
  const dialog=document.getElementById('exploreDialog'),status=document.getElementById('exploreStatus'),fallback=document.getElementById('exploreFallback');
  let session=0,controller=null,viewer=null,trigger=null;
  function close(){if(dialog.open){dialog.close();cleanup();}}
  function cleanup(){if(!trigger&&!viewer&&!controller)return;++session;controller?.abort();controller=null;viewer?.dispose();viewer=null;document.body.classList.remove('explore-open');trigger?.focus({preventScroll:true});trigger=null;}
  async function open(button){if(dialog.open)return;trigger=button;fallback.hidden=false;fallback.querySelector('p').textContent='模型正在加载，你也可以先游览总平地图。';status.textContent='准备加载轻量模型…';try{dialog.showModal()}catch(e){button.textContent='三维暂不可用 · 请浏览总平';trigger=null;return}document.body.classList.add('explore-open');document.getElementById('exploreClose').focus();const id=++session;controller=new AbortController();const signal=controller.signal;
    try{const m=await import('./viewer.js?v=r232shadow');if(id!==session)return;const result=await m.openViewer({signal,onStatus:t=>{if(id===session)status.textContent=t}});if(id!==session){result.dispose();return}viewer=result;fallback.hidden=true;fallback.querySelector('p').textContent='暂时无法启动三维模型。你仍可使用原交互总平浏览十景。';}
    catch(e){if(id!==session)return;status.textContent='三维暂不可用 · 原总平地图保持可用';fallback.hidden=false;fallback.querySelector('p').textContent='暂时无法启动三维模型。你仍可使用原交互总平浏览十景。';}
  }
  document.addEventListener('click',e=>{const btn=e.target.closest('#openExploreBtn,#overviewExploreBtn');if(btn)open(btn)});
  document.getElementById('exploreClose').onclick=close;document.getElementById('exploreReturn').onclick=()=>{const fromOverview=trigger?.id==='overviewExploreBtn';close();if(fromOverview)document.querySelector('#pane-overview [data-go-view=nodes]')?.click()};dialog.addEventListener('close',()=>{if(!dialog.open)cleanup()});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
  window.addEventListener('hashchange',close);window.addEventListener('pagehide',()=>{close();cleanup()});
  document.addEventListener('keydown',e=>{if(!dialog.open)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return}if(e.key==='/'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopImmediatePropagation();return}if(e.target.matches('input,select,textarea'))return;const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out',Home:'reset'};if(keys[e.key]){e.preventDefault();e.stopImmediatePropagation();viewer?.act(keys[e.key])}},true);
})();
