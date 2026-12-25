/* View layer for ICT QUEST; existing mission data, storage, simulation and exports remain intact. */
(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const el=(tag,cls,html)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(html!==undefined)n.innerHTML=html;return n;};
const btn=(label,fn,cls='btn btn-outline btn-sm')=>{let b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
const mobile=()=>matchMedia('(max-width:680px)').matches;
const compact=()=>matchMedia('(max-width:1080px)').matches;
const short=()=>innerHeight<850;
const scrollTop=()=>window.scrollTo({top:0,behavior:'instant'});
const stageView=$('#view-stages'), hero=$('.hero-grid'), stageGrid=$('#stageGrid'), filter=stageView.querySelector('.filter-bar'), missionList=$('#missionList');
const home=el('div','q-home'), listView=el('div','q-list');
stageView.insertBefore(home,hero);stageView.append(listView);
home.append(hero);
const homeHeader=el('div','q-home-head','<div><h2>研修ステージ</h2><div class="q-sub">ステージを選んで練習を開始</div></div>');
homeHeader.append(btn('全ミッションを見る →',()=>showList(0,'all')));
home.append(homeHeader,stageGrid);
const listHead=el('div','q-page-head'), listHeading=el('div');
listHead.append(listHeading,btn('← ステージ一覧',showHome));
listView.append(listHead,filter,missionList);
filter.classList.add('q-filter');
let screen='home',missionItems=[];
function showHome(){screen='home';home.hidden=false;listView.hidden=true;scrollTop()}
function showList(st,mode='must'){
  screen='list';home.hidden=true;listView.hidden=false;
  currentStageFilter=st;currentFilter=mode;currentSearch='';$('#stageSelect').value=String(st);$('#searchInput').value='';
  $$('.chip[data-filter]').forEach(x=>x.classList.toggle('active',x.dataset.filter===mode));
  renderMissions();scrollTop();
}
function pageSize(kind){if(mobile())return kind==='mission'?2:2;if(compact())return 4;return short()?3:6;}
const pageStates=new WeakMap();
function pageGrid(grid,kind,key,options={}){
  let state=pageStates.get(grid);
  if(!state){state={page:0,key:'',bar:el('div','q-pager')};grid.before(state.bar);pageStates.set(grid,state);}
  if(key!==state.key){state.page=0;state.key=key;}
  const entries=Array.from(grid.children).filter(x=>!x.classList.contains('q-empty'));
  const count=entries.length===1&&!entries[0].matches('.m-card,.stage-card,.pm-card,.vid-card')?0:entries.length;
  const size=options.size||pageSize(kind), pages=Math.max(1,Math.ceil(count/size));
  state.page=Math.min(state.page,pages-1);
  function draw(){
    entries.forEach((n,i)=>n.hidden=count>0&&(i<state.page*size||i>=(state.page+1)*size));
    state.bar.replaceChildren();
    const prev=btn('← 前へ',()=>{state.page--;draw();});prev.disabled=state.page===0;
    const next=btn('次へ →',()=>{state.page++;draw();});next.disabled=state.page>=pages-1;
    const info=el('span','',count? count+'件 ／ '+(state.page+1)+' / '+pages+' ページ':'0件');
    info.setAttribute('aria-live','polite');state.bar.append(prev,info,next);
    state.bar.hidden=count===0;
  }draw();
}
const oldRenderStages=renderStages;
renderStages=function(){oldRenderStages();$$('#stageGrid [data-stage-jump]').forEach(card=>{
  const fresh=card.cloneNode(true);card.replaceWith(fresh);
  fresh.setAttribute('role','button');fresh.tabIndex=0;
  const select=()=>showList(Number(fresh.dataset.stageJump),'must');
  fresh.addEventListener('click',select);fresh.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}});
});};
const oldRenderMissions=renderMissions;
renderMissions=function(){
  oldRenderMissions();
  const st=DB.stages.find(s=>s.id===currentStageFilter);
  listHeading.innerHTML='<div class="q-sub">'+(st?esc(st.code)+' ／ '+esc(st.time_slot):'全ステージ')+'</div><h2>'+ (st?esc(st.title):'ミッション一覧')+'</h2>';
  missionItems=$$('#missionList [data-open-mission]').map(n=>n.dataset.openMission);
  $$('#missionList [data-open-mission]').forEach(card=>{card.setAttribute('role','button');card.tabIndex=0;card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openMission(card.dataset.openMission)}});});
  pageGrid(missionList,'mission',[currentStageFilter,currentFilter,currentSearch].join('|'));
};
const originalSwitch=switchView;
switchView=function(name){originalSwitch(name);if(name==='stages')showHome();scrollTop();};
function mkTabs(parent,labels,panels,initial=0,onChange){
  const tabs=el('div','q-tabs');tabs.setAttribute('role','tablist');
  const controls=labels.map((label,i)=>{const b=btn(label,()=>select(i),'q-tab');b.setAttribute('role','tab');b.setAttribute('aria-selected','false');tabs.append(b);return b;});
  function select(i){panels.forEach((p,j)=>{p.hidden=j!==i;});controls.forEach((b,j)=>b.setAttribute('aria-selected',String(j===i)));if(onChange)onChange(i);}
  parent.prepend(tabs);select(initial);return select;
}
let selectedMissionTab=0,lastMission=null;
const originalOpen=openMission;
openMission=function(mid){
  const same=lastMission===mid&&$('#missionModal').classList.contains('open');
  if(!same)selectedMissionTab=0;
  const missionBody=$('#mmBody');missionBody.classList.remove('q-mission-ready');
  originalOpen(mid);lastMission=mid;
  try {
  const m=DB.missions.find(x=>x.id===mid), body=$('#mmBody'), nodes=Array.from(body.children);
  const visual=body.querySelector('.mm-visual-strip'), situation=body.querySelector('.mm-sit-card'), info=body.querySelector('.mm-info-grid'), task=body.querySelector('.mm-task-card');
  const prompt=$('#mmCopyPrompt')?.closest('.box');
  const actions=$('#mmToggleHint').parentElement,hint=$('#mmHintBox'), answer=$('#mmAnsBox'), timer=$('#mmTimerDisplay').closest('.box'), evalBox=$('#mmClear').closest('.box');
  const overview=el('div','q-mission-panel q-mission-overview'), right=el('div','q-overview-right');
  overview.append(visual,situation,right);right.append(info,task);
  const practice=el('div','q-mission-panel');practice.append(actions,hint,answer);
  if(prompt)practice.append(prompt);
  const related=el('div','q-mission-panel');nodes.filter(n=>![visual,situation,info,task,prompt,actions,hint,answer,timer,evalBox].includes(n)).forEach(n=>related.append(n));
  const video=situation.querySelector('.mm-vid-row');if(video)related.prepend(video.parentElement);
  if(!related.children.length)related.append(el('p','q-sub','関連する小技はナビゲーションの「小技ネタ集」でも確認できます。'));
  const record=el('div','q-mission-panel');record.append(timer,evalBox);
  // Keep existing buttons and event listeners. Move the full step list into the dedicated practice panel.
  answer.style.display='block';$('#mmToggleAns').hidden=true;
  body.replaceChildren(overview,practice,record,related);
  const select=mkTabs(body,['1. 何をする？','2. 操作手順・AI','3. 記録・クリア','関連小技・動画'],[overview,practice,record,related],selectedMissionTab,i=>{selectedMissionTab=i;const jump=body.querySelector('.q-mission-jump');if(jump)jump.textContent=i===0?'操作手順へ →':i===1?'記録・クリアへ →':'ミッション内容へ';});
  const nav=el('div','q-mission-nav');
  const ordered=missionItems.includes(mid)&&screen==='list'?missionItems:DB.missions.filter(x=>x.stage===m.stage).map(x=>x.id);
  const idx=ordered.indexOf(mid);const back=btn('← 前のミッション',()=>openMission(ordered[idx-1]));back.disabled=idx<=0;
  const next=btn('次のミッション →',()=>openMission(ordered[idx+1]));next.disabled=idx<0||idx>=ordered.length-1;
  const jump=btn(selectedMissionTab===0?'操作手順へ →':selectedMissionTab===1?'記録・クリアへ →':'ミッション内容へ',()=>select(selectedMissionTab===0?1:selectedMissionTab===1?2:0),'btn btn-primary btn-sm q-mission-jump');
  nav.append(back,el('span','q-sub',(idx+1)+' / '+ordered.length),jump,next);body.append(nav);body.classList.add('q-mission-ready');
  } catch(error) {
    // Keep the original, fully functional mission detail if the view enhancement fails.
    console.error('Mission layout enhancement failed:',error);
    missionBody.classList.remove('q-mission-ready');
    originalOpen(mid);
  }
};
const oldPrompts=renderPrompts;
renderPrompts=function(){oldPrompts();$$('#promptGrid .pm-card').forEach(card=>{const pre=card.querySelector('.pm-pre');const details=el('details','q-prompt-details');details.append(el('summary','','プロンプト全文を見る'));pre.before(details);details.append(pre);});pageGrid($('#promptGrid'),'prompt',[currentPromptCat,currentPromptSearch].join('|'));};
const textPanel=$('#pm-panel-text'),compare=$('.pm-compare-box');
const comparePanel=el('div','pm-panel q-scrolltable');comparePanel.id='pm-panel-formats';comparePanel.append(compare);
$('#view-prompts').append(comparePanel);
const promptSub=$('#view-prompts .pm-subtabs'),formats=btn('クイズの取込形式・注意点',()=>{ $$('.pm-subtab').forEach(b=>b.classList.remove('active'));formats.classList.add('active');$$('.pm-panel').forEach(p=>p.classList.toggle('active',p===comparePanel));},'pm-subtab');
promptSub.append(formats);
const imagePanel=$('#pm-panel-image'),ibWrap=imagePanel.querySelector('.ib-wrap'),ibSteps=Array.from(ibWrap.children);
const ibNav=el('div','q-pager');ibWrap.before(ibNav);
let ibPage=0;
function drawIB(){ibSteps.forEach((n,i)=>n.hidden=i!==ibPage);ibNav.replaceChildren();
 const p=btn('← 戻る',()=>{ibPage--;drawIB()});p.disabled=ibPage===0;
 const n=btn(ibPage===3?'完成プロンプト →':'次へ →',()=>{ibPage++;drawIB()});n.disabled=ibPage===ibSteps.length-1;
 ibNav.append(p,el('span','',ibPage===ibSteps.length-1?'完成プロンプト':'STEP '+(ibPage+1)+' / 4'),n);
}drawIB();
const tricks=$('#view-tricks'),vidGrid=$('#naotaroVidGrid'),vidBlock=vidGrid.parentElement, trickFilter=$('#trickFilterBar'),trickGrid=$('#tricksGrid');
const trickPanel=el('div'),videoPanel=el('div');tricks.append(trickPanel,videoPanel);trickPanel.append(trickFilter,trickGrid);videoPanel.append(vidBlock);
const trickTabsHost=el('div');tricks.insertBefore(trickTabsHost,trickPanel);mkTabs(trickTabsHost,['小技・時短テクニック','ショート動画'],[trickPanel,videoPanel]);
const oldVideos=renderNaotaroVideos;renderNaotaroVideos=function(){oldVideos();pageGrid(vidGrid,'video',currentVidCat);};
const oldTricks=renderTricks;renderTricks=function(){oldTricks();pageGrid(trickGrid,'trick',[currentTrickCat,currentTrickSearch].join('|'));};
const oldTools=renderTools;renderTools=function(){oldTools();pageGrid($('#toolDirectory'),'tools','tools');};
const toolsView=$('#view-tools');const settings=toolsView.querySelector('.box-orange');
const settingDetails=el('details','box');settingDetails.append(el('summary','q-secondary-link','連携アプリのURL設定を開く'));settings.before(settingDetails);settingDetails.append(settings);
const ideas=toolsView.querySelector('.box[style*="linear-gradient"]');if(ideas){const det=el('details','box');det.append(el('summary','q-secondary-link','授業で使えるゲーム活動アイデア'));ideas.before(det);det.append(ideas);}
const navLabels={stages:'ホーム',sims:'操作実演',progress:'進捗',tools:'便利帳',assets:'練習素材',tricks:'小技集',prompts:'AIプロンプト',shortcuts:'キー早見表'};
$$('.nav-btn[data-view]').forEach(b=>b.textContent=navLabels[b.dataset.view]||b.textContent);
$('#btnHome').setAttribute('role','button');$('#btnHome').tabIndex=0;$('#btnHome').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();switchView('stages')}});
const mobileNav=el('nav','q-mobile-nav');mobileNav.setAttribute('aria-label','モバイルナビゲーション');
const mobileMore=el('div','q-mobile-more');mobileMore.hidden=true;
const navItems=[['stages','⌂','ホーム'],['sims','▶','実演'],['tricks','✦','小技'],['prompts','AI','AI'],['progress','▤','進捗']];
for(const [name,ico,label] of navItems){const b=btn('<span aria-hidden="true">'+ico+'</span>'+label,()=>{mobileMore.hidden=true;switchView(name)},'q-mobile-button');b.dataset.mobileView=name;mobileNav.append(b);}
const moreBtn=btn('<span aria-hidden="true">•••</span>その他',()=>{mobileMore.hidden=!mobileMore.hidden;moreBtn.setAttribute('aria-expanded',String(!mobileMore.hidden))},'q-mobile-button');moreBtn.setAttribute('aria-expanded','false');mobileNav.append(moreBtn);
for(const name of ['tools','assets','shortcuts'])mobileMore.append(btn(navLabels[name],()=>{mobileMore.hidden=true;moreBtn.setAttribute('aria-expanded','false');switchView(name)}));
const settingsBtn=btn('文字サイズ・リセット',()=>{mobileMore.hidden=true;moreBtn.setAttribute('aria-expanded','false');const dialog=el('div','q-mobile-more q-settings');for(const b of $$('.fs-btn'))dialog.append(btn('文字 '+b.textContent,()=>{b.click();dialog.remove()}));dialog.append(btn('進捗のリセット',()=>{dialog.remove();$('#btnResetOpen').click()}),btn('閉じる',()=>dialog.remove()));document.body.append(dialog)});
mobileMore.append(settingsBtn);document.body.append(mobileNav,mobileMore);
const previousSwitch=switchView;switchView=function(name){previousSwitch(name);$$('[data-mobile-view]').forEach(b=>b.classList.toggle('active',b.dataset.mobileView===name));mobileMore.hidden=true;moreBtn.setAttribute('aria-expanded','false');};mobileNav.querySelector('[data-mobile-view="stages"]').classList.add('active');
renderStages();renderMissions();showHome();
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{renderMissions();if($('#view-prompts').classList.contains('active'))renderPrompts();if($('#view-tricks').classList.contains('active'))renderTricks();if($('#view-tools').classList.contains('active'))renderTools()},150)});
})();
