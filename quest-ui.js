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
// Mission detail: preserve original controls, place them in purpose-based panels.
const classroomExamples={
"01":["英文・例文・日本語訳を1枚のWordプリントにまとめる。","読解本文・設問・授業指示を順番に貼り付け、配布教材を作る。"],
"02":["英文の段落や会話文を並べ替え、語順整序課題を作る。","作文の段落や説明文の構成を入れ替え、推敲の見本を作る。"],
"03":["英文プリント編集で誤って消した単語をすぐに復元する。","作文添削中の削除・書式変更を元に戻し、原文を守る。"],
"04":["単元別に授業スライド・音声・テストを整理する。","学年や単元ごとに教材・配布用・評価用のフォルダを作る。"],
"05":["ダウンロードしたリスニング音源を単元・日付で管理する。","漢字テストや読解プリントのファイル名を統一する。"],
"06":["左に英文やAI、右にWordを置いて語彙プリントを作る。","左に本文資料、右にWordを置いて読解設問を作る。"],
"13":["長文から特定の単語・文法表現を一瞬で探す。","説明文からキーワードや登場人物名を素早く探す。"],
"14":["教材内の年度・人名・単語表記を一括で直す。","指示文の表記ゆれや誤字を文書内でまとめて修正する。"],
"15":["オンライン辞書の発音記号や英文の図表を教材に貼る。","漢字の書き順や資料の必要部分だけを切り抜いて示す。"],
"16":["紙の英文プリントを編集できるテキストに変える。","紙の作文や読解資料を文字データにし、再利用する。"],
"23":["長文から授業で扱う重要英単語を抽出する。","説明文から難しい語句を抜き出し、語彙学習に使う。"],
"24":["単語・品詞・意味・例文をまとめた語彙表を作る。","難語・意味・用例の一覧を作り、日本語学習を支援する。"],
"25":["本文の重要語句を4択の復習問題に変える。","漢字・語彙・読解の確認問題を4択で用意する。"],
"26":["AIの語彙問題をExcelに一括貼り付けし、問題表を作る。","漢字・語句と意味の一覧をスプレッドシートにまとめる。"],
"27":["文法や選択肢、正解番号を確認して誤答を修正する。","読み・意味・本文根拠を照合し、誤った解答を防ぐ。"],
"28":["同じ長文から穴埋め・内容理解・整序問題を作る。","同じ説明文から要約・語彙・理由説明の問題を作る。"],
"37":["人物や物の写真から背景を除き、英単語カードにする。","写真から不要な背景を除き、説明用の図版を作る。"],
"38":["加工したイラストを英会話・語彙プリントに配置する。","図版を読解資料や語彙プリントに配置する。"],
"39":["長い教材PDFから今日使うページだけを配布する。","複数ページの資料から読解に必要な部分を抽出する。"],
"40":["語彙プリントと読解プリントを1つのPDFにまとめる。","本文・設問・解答などを配布用PDFとしてまとめる。"],
"43":["完成した英文ワークシートをレイアウトを保ったPDFにする。","作文・読解教材を印刷・配布しやすいPDFにする。"],
"45":["作成済み4択問題をクイズサービスで授業の復習に使う。","漢字・語彙の確認問題をゲーム形式で練習する。"],
"46":["新しい単語や文法問題を既存クイズに追加する。","新しい漢字・語彙問題を既存の問題集に追加する。"],
"47":["学習者側でクイズを解き、難易度や正解設定を確認する。","他の先生のクイズを試し、問題の分かりやすさを確認する。"],
"48":["英語の音読・シャドーイング素材を作り練習に使う。","日本語学習者向けの読み上げ・音読素材を用意する。"],
"51":["クイズや英文教材を閲覧専用リンクで生徒に届ける。","配布教材を誤編集されない閲覧用リンクで共有する。"],
"53":["新しい長文をAIでクイズ化し、授業冒頭の復習に使う。","新しい読解本文から授業の理解度確認クイズを作る。"],
"54":["図版付きの語彙・読解ワークシートを仕上げる。","図解や写真を使った読解・語彙プリントを仕上げる。"],
"55":["完成した英語教材を単元別フォルダへPDF保存する。","完成した国語教材を所定のフォルダに整理して保存する。"],
"56":["作ったクイズや配布資料を講師や同僚と共有する。","完成した読解教材を共有し、別の授業でも再利用する。"]
};
let selectedMissionTab=0,lastMission=null;
const originalOpen=openMission;
const simReturn=el('div','q-sim-return');
simReturn.hidden=true;$('#view-sims').prepend(simReturn);
function showSimReturn(mid,stage,required){
  simReturn.replaceChildren(el('span','','ミッション M'+esc(mid)+' の操作実演'),btn('ミッションへ戻る',()=>{simReturn.hidden=true;switchView('stages');showList(stage,required?'must':'all');openMission(mid)},'btn btn-primary btn-sm'));
  simReturn.hidden=false;
}
const switchWithReturn=switchView;
switchView=function(name){simReturn.hidden=true;switchWithReturn(name);};
openMission=function(mid){
  const same=lastMission===mid&&$('#missionModal').classList.contains('open');
  if(!same)selectedMissionTab=0;
  const body=$('#mmBody');body.classList.remove('q-mission-ready');
  originalOpen(mid);lastMission=mid;
  try {
    // Resolve every required node while it is still connected. Never query the document for moved nodes.
    const m=DB.missions.find(x=>x.id===mid), nodes=Array.from(body.children);
    const required=(selector)=>{const node=body.querySelector(selector);if(!node)throw Error('Missing mission node '+selector);return node;};
    const visual=required('.mm-visual-strip'), situation=required('.mm-sit-card'), info=required('.mm-info-grid'), task=required('.mm-task-card');
    const hintButton=required('#mmToggleHint'),answerButton=required('#mmToggleAns'),simButton=required('#mmOpenSim'),zoomButton=required('#mmZoomAll');
    const actions=hintButton.parentElement, hint=required('#mmHintBox'),answer=required('#mmAnsBox');
    const timer=required('#mmTimerDisplay').closest('.box'),evalBox=required('#mmClear').closest('.box');
    const prompt=body.querySelector('#mmCopyPrompt')?.closest('.box');
    const situationsText=situation.querySelector('.mm-sit-title')?.parentElement;
    const videoBlock=situation.querySelector('.mm-vid-row')?.parentElement;
    if(!timer||!evalBox||!situationsText)throw Error('Incomplete mission layout');
    const infoChips=Array.from(info.children);
    const keys=visual.querySelector('.mm-key-row');
    const overview=el('div','q-mission-panel q-mission-overview q-overview-v3');
    const left=el('div','q-overview-left'),right=el('div','q-overview-right');
    const image=el('div','q-visual-card','<h3>操作イメージ</h3>'+getMiniThumbSvg(m));
    if(keys&&keys.textContent.trim())image.append(keys);
    task.querySelector('div:first-child').textContent='今回の課題';
    left.append(task,image);
    const use=el('section','q-classroom-card','<h3>授業でこう使える</h3>');
    const examples=classroomExamples[mid];
    if(examples){
      use.append(el('div','q-use-row','<span class="q-subject en">英語</span><p>'+esc(examples[0])+'</p>'),el('div','q-use-row','<span class="q-subject jp">国語・日本語</span><p>'+esc(examples[1])+'</p>'));
    }else{
      situationsText.querySelector('.mm-sit-title').hidden=true;
      use.append(situationsText);
    }
    const materials=el('section','q-materials');
    if(infoChips[0])use.append(infoChips[0]);
    if(infoChips[1])materials.append(infoChips[1]);
    right.append(use,materials);overview.append(left,right);
    const practice=el('div','q-mission-panel q-practice-panel');
    const instructions=el('div','q-practice-heading','<h3>実際に操作してみよう</h3><span>まずは手順を見ながら練習できます。</span>');
    answerButton.hidden=true;answer.style.display='block';
    hintButton.textContent='ヒントを見る';
    simButton.textContent='操作実演を開く';zoomButton.textContent='投影用に拡大';
    simButton.addEventListener('click',()=>showSimReturn(mid,m.stage,m.required));
    const actionTools=el('div','q-teach-tools');actionTools.append(zoomButton,simButton);
    // Separate external review link from the practice's action row.
    const externalLink=actions.querySelector('a');
    practice.append(instructions,visual,actions,hint,answer);
    if(prompt)practice.append(prompt);
    const related=el('div','q-mission-panel q-review-panel');
    if(examples){
      const further=el('details','q-further-use');further.append(el('summary','','その他の授業・校務での活用例'),situationsText);related.append(further);
    }
    nodes.filter(n=>![visual,situation,info,task,prompt,actions,hint,answer,timer,evalBox].includes(n)).forEach(n=>related.append(n));
    if(videoBlock)related.append(videoBlock);
    if(externalLink)related.append(externalLink);
    const record=el('div','q-mission-panel q-record-panel','<h3>できた度と練習時間を記録する</h3>');
    record.append(timer,evalBox);
    body.replaceChildren(overview,practice,related,record);
    const jump=btn('操作手順へ',()=>select(selectedMissionTab===0?1:selectedMissionTab===1?3:0),'btn btn-primary btn-sm q-mission-jump');
    const labelJump=i=>i===0?'操作手順へ':i===1?'記録・クリアへ':'課題に戻る';
    const select=mkTabs(body,['課題・授業活用','操作手順・AI','復習・動画','記録・クリア'],[overview,practice,related,record],selectedMissionTab,i=>{selectedMissionTab=i;jump.textContent=labelJump(i);});
    const top=el('div','q-mission-top'),tabs=body.querySelector('.q-tabs');top.append(tabs,actionTools);body.prepend(top);
    const nav=el('div','q-mission-nav');
    const ordered=missionItems.includes(mid)&&screen==='list'?missionItems:DB.missions.filter(x=>x.stage===m.stage).map(x=>x.id);
    const idx=ordered.indexOf(mid);const back=btn('← 前の課題',()=>openMission(ordered[idx-1]));back.disabled=idx<=0;
    const next=btn('次の課題 →',()=>openMission(ordered[idx+1]));next.disabled=idx<0||idx>=ordered.length-1;
    nav.append(back,el('span','q-sub',(idx+1)+' / '+ordered.length),jump,next);body.append(nav);
    body.classList.add('q-mission-ready');
  }catch(error){
    console.error('Mission layout enhancement failed:',error);
    body.classList.remove('q-mission-ready');originalOpen(mid);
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
