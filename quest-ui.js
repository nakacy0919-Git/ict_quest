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
/* Mission-specific, original instructional diagrams (not product screenshots). */
const qVisualData={"01":["文書:元の文章","コピー:選択してコピー","文書:新規Wordに貼る","Word","本文の選択範囲 → 貼り付け先","word"],"02":["文書:移動する段落","切取:切り取り","文書:段落を並べ替え","Word","段落選択 → 挿入位置","word"],"03":["文書:誤って削除","戻す:元に戻す","文書:文章を復元","Word","クイックアクセス → 元に戻す","word"],"04":["フォルダ:練習フォルダ","追加:新規フォルダ","フォルダ:3つに分類","エクスプローラー","フォルダ内の空白 → 新規作成","files"],"05":["ファイル:未整理の名前","編集:F2で変更","フォルダ:分類して保存","エクスプローラー","対象ファイル名を選択","files"],"06":["画面:ブラウザ","分割:左右に配置","画面:Wordと並べる","Windows","ウィンドウを選択 → 左右へ","split"],"07":["画面:作業中アプリ","切替:アプリ一覧","画面:別アプリへ","Windows","タスク切替画面 → アプリを選択","apps"],"08":["ファイル:ファイル一覧","選択:複数を選択","フォルダ:まとめて操作","エクスプローラー","一覧で複数のファイルを選択","files"],"09":["ファイル:元ファイル","コピー:コピーと貼付","ファイル:複製を作成","エクスプローラー","元ファイル → コピー先フォルダ","files"],"10":["ファイル:練習ファイル","削除:ごみ箱へ","戻す:元の場所に復元","Windows","ごみ箱 → 対象ファイル → 元に戻す","files"],"11":["画面:閉じたタブ","戻す:タブを復元","画面:再表示","ブラウザ","ブラウザのタブ列","browser"],"12":["ファイル:ZIPファイル","フォルダ:すべて展開","フォルダ:教材フォルダ","エクスプローラー","ZIPを右クリック → すべて展開","files"],"13":["文書:長文","検索:検索語を入力","選択:一致箇所を表示","Word","検索欄 → 検索結果","find"],"14":["文書:古い語句","編集:検索と置換","文書:一括置換完了","Word","置換ダイアログ → すべて置換","replace"],"15":["画面:元の画面","切取:範囲を選択","画像:Wordに貼付","Windows / Word","画面上で切り取る範囲をドラッグ","capture"],"16":["画像:文字入り画像","検索:文字を抽出","文書:編集可能な文字","OCRツール","画像を選択 → テキスト抽出","ocr"],"17":["文書:単語の先頭","切替:単語単位で移動","文書:次の語の先頭","Word","本文のカーソル位置","cursor"],"18":["文書:対象の単語","選択:範囲選択","削除:単語単位で削除","Word","本文の選択範囲","select"],"19":["コピー:複数のコピー","一覧:履歴を表示","文書:選んで貼り付け","Windows","クリップボード履歴 → 項目をクリック","clipboard"],"20":["声:話す","編集:音声入力","文書:文章に変換","Windows / Word","本文にカーソル → マイク","voice"],"21":["文書:頻出指示文","編集:IME単語登録","文書:読みから変換","Microsoft IME","タスクバーの「あ／A」→ 単語の登録","ime"],"22":["文書:色付き文章","選択:テキストのみ保持","文書:書式を統一","Word","貼り付けオプション → テキストのみ保持","paste"],"23":["文書:教材本文","AI:重要語彙を抽出","一覧:語彙候補10語","生成AI","入力欄 → 条件と本文 → 送信","ai"],"24":["一覧:重要語彙","AI:意味・例文を生成","表:語彙一覧の完成","生成AI","入力欄 → 語彙・出力項目 → 送信","ai"],"25":["文書:教材本文","AI:4択問題を生成","問題:正解1・誤答3","生成AI","入力欄 → 4択の条件 → 送信","quiz"],"26":["一覧:TSV出力","コピー:全体をコピー","表:ExcelのA1へ貼付","Excel","セルA1を選択 → 貼り付け","excel"],"27":["表:問題と正解","検索:本文と照合","確認:正解・誤答を確認","Excel","問題表の該当セル → 編集","excel"],"28":["文書:同じ本文","AI:問題形式を変更","問題:別形式の問題","生成AI","入力欄 → 問題形式を追加指定","ai"],"29":["一覧:語彙候補","AI:CEFRを指定","一覧:難易度別の語彙","生成AI","入力欄 → 対象レベルを指定","ai"],"30":["文書:元の英文","AI:難易度を変更","一覧:3段階の英文","生成AI","入力欄 → 3段階の指示","ai"],"31":["文書:本文","AI:空欄を作成","問題:穴埋め問題","生成AI","入力欄 → 空欄数・語群を指定","quiz"],"32":["文書:例文","AI:語順をシャッフル","問題:並べ替え問題","生成AI","入力欄 → 語順整序を指定","quiz"],"33":["文書:読解本文","AI:理解問題を生成","問題:設問と根拠","生成AI","入力欄 → 内容理解・根拠を指定","quiz"],"34":["問題:問題＋解答","分割:出力を分離","文書:問題用・解答用","Word / 生成AI","Word本文の境界 → 改ページ","word"],"35":["文書:授業テーマ","AI:5枚の構成","画面:スライド案","生成AI / PowerPoint","入力欄 → スライド枚数と構成","ai"],"36":["AI:使える指示文","編集:条件をテンプレ化","ファイル:プロンプトを保存","Word / 生成AI","保存先とファイル名を指定","word"],"37":["画像:背景付き画像","切取:背景を削除","画像:透過PNG","背景削除ツール","画像をアップロード → 背景削除","image"],"38":["画像:加工済みPNG","追加:画像を挿入","文書:プリントに配置","Word / PowerPoint","挿入 → 画像 → このデバイス","insert"],"39":["PDF:複数ページ","選択:必要ページだけ","PDF:抽出したPDF","PDFツール","ページ一覧で必要ページを選択","pdf"],"40":["PDF:PDF A・B","追加:順番に結合","PDF:1つのPDF","PDFツール","PDFを追加 → 並び順 → 結合","pdf"],"41":["画像:大きな画像","編集:寸法を変更","画像:指定サイズの画像","画像ツール","幅・高さ → 比率維持","image"],"42":["画像:大容量画像","編集:圧縮設定","画像:軽い画像","画像ツール","圧縮率 → ダウンロード","image"],"43":["文書:編集用Word","保存:PDFを選ぶ","PDF:配布用PDF","Word","名前を付けて保存 → ファイルの種類 PDF","save"],"44":["文書:2つの原稿","検索:差分を比較","選択:変更箇所を確認","文章比較ツール","左右に原稿 → 比較","compare"],"45":["表:Excel問題表","追加:クイズへ登録","問題:問題一覧","クイズサービス","問題追加・インポート → 内容を確認","quiz"],"46":["一覧:新規語彙","追加:問題を追加","問題:更新済みクイズ","クイズサービス","編集 → 問題を追加","quiz"],"47":["問題:作成したクイズ","選択:回答を選ぶ","確認:改善点を確認","クイズサービス","プレイ画面 → 選択肢","quiz"],"48":["文書:音読用文章","声:音読教材を作る","確認:音声・本文を確認","Copeak / Japeak","本文入力欄 → 音読教材を作成","voice"],"49":["一覧:学習素材","問題:ツールで体験","確認:学習活動を確認","VocaDash / Tracegram","学習メニュー → 練習開始","quiz"],"50":["一覧:名前・テーマ","切替:ルーレットを回す","確認:テーマを決定","ルーレット","項目の入力欄 → 回転ボタン","wheel"],"51":["ファイル:完成教材","共有:閲覧権限を設定","リンク:共有用URL","共有サービス","共有 → 閲覧範囲 → リンクをコピー","share"],"52":["リンク:教材URL","編集:QRコード生成","QR:配布用QR","QRコードツール","URL入力欄 → QR生成","qr"],"53":["文書:新しい本文","AI:4択問題を作る","表:Excelで内容確認","生成AI / Excel","AI入力 → TSV → Excel A1","excel"],"54":["文書:本文・設問","画像:画像を挿入","文書:A4授業プリント","Word","挿入 → 画像 → 配置・サイズ調整","insert"],"55":["文書:完成教材","保存:PDFに変換","フォルダ:指定フォルダ保存","Word","名前を付けて保存 → PDF・保存先","save"],"56":["PDF:完成教材","共有:閲覧権限を設定","確認:講師に共有","共有サービス","共有 → 講師のアクセス権限","share"],"57":["表:提出管理表","選択:入力規則を設定","表:選択式のセル","Excel","データ → データの入力規則 → リスト","dropdown"],"58":["表:氏名・連番","編集:自動入力","表:列全体を補完","Excel","セル右下のハンドル／フラッシュフィル","fill"],"59":["表:提出状況・点数","選択:条件付き書式","表:未提出を色分け","Excel","ホーム → 条件付き書式","conditional"],"60":["ファイル:ファイルを選択","画面:プレビューを表示","文書:開かず中身確認","エクスプローラー","ファイル一覧 → 右側プレビュー欄","preview"],"61":["文書:入力位置","一覧:絵文字パネル","文書:絵文字を挿入","Windows","入力欄 → 絵文字一覧を選択","emoji"],"62":["文書:見本の見出し","コピー:書式のみコピー","文書:別の見出しへ適用","Word","ホーム → 書式のコピー／貼り付け","format"],"63":["文書:縦に並ぶ文字","選択:矩形選択","文書:縦方向を編集","Word","本文の列をAlt＋ドラッグ","rectangle"],"64":["画面:動画","切替:秒数・再生操作","画面:必要な場面から","YouTube","再生位置と共有時の開始位置","browser"],"65":["画面:1つの図形","コピー:同方向へ複製","画面:規則的に整列","PowerPoint","図形を選択 → ドラッグ → 整列","shape"],"66":["画面:動画の文字起こし","AI:教材・クイズ化","問題:授業用の問題","生成AI / YouTube","文字起こし → AI入力欄","ai"],"67":["表:日付・文字・数値","編集:3つの時短キー","表:入力・合計完了","Excel","対象セル → 日付・改行・オートSUM","excel"],"68":["画面:作業中の画面","切替:デスクトップ表示","画面:アプリを起動","Windows","タスクバーのアプリ位置","apps"],"69":["画面:固まったアプリ","一覧:タスクマネージャー","確認:状態を確認","Windows","プロセス一覧で対象アプリを確認","apps"],"70":["文書:授業テーマ","AI:導入トークを生成","一覧:3つの導入案","生成AI","入力欄 → 学年・テーマ・時間","ai"],"71":["文書:匿名の作文","AI:添削コメント","確認:先生が確認","生成AI","入力欄 → 匿名本文と添削条件","ai"],"72":["文書:授業の復習内容","AI:短いクイズを作る","問題:5分ミニゲーム","生成AI / クイズ","問題登録 → 試遊して調整","quiz"],"73":["表:Excel管理表","フォルダ:授業別に整理","PDF:配布PDFと保存","エクスプローラー","授業フォルダ → Excel・PDFを保存","files"],"74":["画面:投影前の画面","選択:応答不可を設定","画面:必要な箇所を拡大","Windows","通知パネル → 応答不可","notify"],"75":["ファイル:対象ファイル","コピー:パスをコピー","文書:場所を共有","エクスプローラー","対象ファイル選択 → パスのコピー","files"],"76":["文書:漢字・英文","編集:ルビ／読み上げ","声:読みやすい教材","Word","ホーム → ルビ／校閲 → 音声読み上げ","word"],"77":["文書:元の英文","AI:難易度別に調整","一覧:3段階＋語注","生成AI","入力欄 → 3段階・語注の指定","ai"],"78":["文書:硬い説明文","AI:やさしい日本語に","一覧:要約・語彙・構造","生成AI","入力欄 → 3行要約・重要語・構造","ai"],"79":["一覧:テーマ・番号","切替:タイマーと指名","画面:時間を見える化","ブラウザ","タイマー検索／ルーレットの回転","wheel"],"80":["画面:PC画面","分割:投影方法を選択","画面:複製／拡張","Windows","投影メニュー → 複製・拡張","project"],"81":["画面:デスクトップ1","追加:別デスクトップ作成","切替:画面を行き来","Windows","タスクビュー → 新しいデスクトップ","apps"],"82":["画面:手元PC","分割:拡張画面で準備","画面:タイマー→解答投影","Windows / PowerPoint","教員用画面と投影用画面を分離","split"],"83":["画面:スライドショー","切替:B黒／W白画面","戻す:再度押して復帰","PowerPoint","スライドショー中の投影画面","slide"]};
const qStageColors={1:['#2459bd','#eaf2ff','#b7cdef'],2:['#16735c','#e7f7f0','#abdccc'],3:['#6d36b8','#f1eafe','#d6c1f3'],4:['#b45b12','#fff1df','#efc99f'],5:['#087e83','#e4f7f6','#a9d9d8'],6:['#b52f4b','#fff0f2','#efbdc8']};
const qPalette=m=>qStageColors[m.stage]||qStageColors[1];
const qStyle=m=>{const [c,b,l]=qPalette(m);return `--q-accent:${c};--q-tint:${b};--q-line:${l}`};
const qIconPaths={
 '文書':'M6 2h9l5 5v15H6z M15 2v6h5 M9 12h8 M9 16h8 M9 19h5',
 'ファイル':'M6 2h9l5 5v15H6z M15 2v6h5',
 'PDF':'M5 2h10l5 5v15H5z M15 2v5h5 M8 12h9 M8 16h9',
 'フォルダ':'M2 7h8l2 3h10v10H2z M2 7V4h8l2 3h8v3',
 'コピー':'M8 8h13v13H8z M16 8V3H3v13h5',
 '切取':'M3 8v-5h5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M8 8l8 8 M16 8l-8 8',
 '戻す':'M9 5 3 11l6 6 M4 11h11a6 6 0 0 1 6 6',
 '追加':'M3 3h18v18H3z M12 7v10 M7 12h10',
 '編集':'M4 17 16 5l3 3L7 20H4z M14 7l3 3 M12 21h9',
 '画面':'M2 3h20v15H2z M9 18v4 M15 18v4 M7 22h10',
 '分割':'M2 4h20v16H2z M12 4v16 M5 8h4 M15 8h4',
 '切替':'M3 7h17l-4-4 M21 17H4l4 4 M20 7l-4 4 M4 17l4-4',
 '選択':'M3 3h18v18H3z M7 12l4 4 6-8',
 '削除':'M4 6h16 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
 '検索':'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0 M14 15l7 7',
 '画像':'M2 3h20v18H2z M3 17l6-6 4 4 3-3 5 5 M16 7h1',
 '一覧':'M8 5h13 M8 12h13 M8 19h13 M3 5h1 M3 12h1 M3 19h1',
 '声':'M9 3h6v10a3 3 0 0 1-6 0z M5 11v2a7 7 0 0 0 14 0v-2 M12 20v3 M8 23h8',
 'AI':'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z M20 2v4 M18 4h4',
 '表':'M2 3h20v18H2z M2 9h20 M2 15h20 M9 3v18 M16 3v18',
 '問題':'M3 3h18v18H3z M8 8a4 4 0 1 1 5 4c-1 1-1 2-1 3 M12 18h.1',
 '確認':'M12 2l9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6z M8 12l3 3 5-6',
 '保存':'M3 3h16l2 2v16H3z M7 3v7h10V3 M7 21v-7h10v7',
 '共有':'M7 9l10-5 M7 15l10 5 M3 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0 M15 4a3 3 0 1 0 6 0 3 3 0 0 0-6 0 M15 20a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
 'リンク':'M9 15l6-6 M7 17l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0 M17 7l2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0',
 'QR':'M2 2h8v8H2z M14 2h8v8h-8z M2 14h8v8H2z M14 14h4v4h4v4h-8z'
};
function qIcon(n){return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${qIconPaths[n]||qIconPaths['文書']}"/></svg>`}
function qFlow(m){const row=qVisualData[m.id];return `<div class="q-flow-diagram" style="${qStyle(m)}" aria-label="操作の流れ">${row.slice(0,3).map((v,i)=>{const [ic,lab]=v.split(':');return `<div class="q-flow-node"><span class="q-flow-icon">${qIcon(ic)}</span><span>${esc(lab)}</span></div>${i<2?'<span class="q-flow-arrow" aria-hidden="true">→</span>':''}`}).join('')}</div>`;}

/* Direct downloads: original workshop assets extracted from the existing 45-file ZIP. */
const qMaterialFiles={"10":[{"path":"practice/01_STAGE1_PC操作/001_コピー＆ペースト練習.docx","label":"複製練習用のWord文書"}],"12":[{"path":"ICT_QUEST_Practice_Files.zip","label":"教材セット一式（45ファイル）"}],"13":[{"path":"practice/02_STAGE2_検索置換_OCR/004_検索置換_英文.docx","label":"004_検索置換_英文.docx"},{"path":"practice/02_STAGE2_検索置換_OCR/005_検索置換_日本語.docx","label":"005_検索置換_日本語.docx"}],"14":[{"path":"practice/02_STAGE2_検索置換_OCR/004_検索置換_英文.docx","label":"004_検索置換_英文.docx"},{"path":"practice/02_STAGE2_検索置換_OCR/005_検索置換_日本語.docx","label":"005_検索置換_日本語.docx"}],"15":[{"path":"practice/新規Word文書.docx","label":"新規Word文書（空白）"}],"16":[{"path":"practice/02_STAGE2_検索置換_OCR/006_OCR_英語サンプル.png","label":"006_OCR_英語サンプル.png"},{"path":"practice/02_STAGE2_検索置換_OCR/007_OCR_日本語サンプル.png","label":"007_OCR_日本語サンプル.png"},{"path":"practice/02_STAGE2_検索置換_OCR/008_OCR_表サンプル.png","label":"008_OCR_表サンプル.png"}],"17":[{"path":"practice/02_STAGE2_検索置換_OCR/004_検索置換_英文.docx","label":"004_検索置換_英文.docx"}],"18":[{"path":"practice/02_STAGE2_検索置換_OCR/004_検索置換_英文.docx","label":"004_検索置換_英文.docx"}],"19":[{"path":"practice/01_STAGE1_PC操作/001_コピー＆ペースト練習.docx","label":"001_コピー＆ペースト練習.docx"}],"20":[{"path":"practice/新規Word文書.docx","label":"新規Word文書（空白）"}],"21":[{"path":"practice/02_STAGE2_検索置換_OCR/009_頻出指示文・コメント例.docx","label":"009_頻出指示文・コメント例.docx"}],"22":[{"path":"practice/02_STAGE2_検索置換_OCR/009_頻出指示文・コメント例.docx","label":"009_頻出指示文・コメント例.docx"}],"23":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/020_english_B1_01.docx","label":"020_english_B1_01.docx"}],"24":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/020_english_B1_01.docx","label":"020_english_B1_01.docx"}],"25":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/020_english_B1_01.docx","label":"020_english_B1_01.docx"}],"28":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/020_english_B1_01.docx","label":"020_english_B1_01.docx"}],"29":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/025_english_B2_01.docx","label":"025_english_B2_01.docx"}],"30":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/020_english_B1_01.docx","label":"020_english_B1_01.docx"}],"31":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/020_english_B1_01.docx","label":"020_english_B1_01.docx"}],"32":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/015_english_A2_01.docx","label":"015_english_A2_01.docx"}],"33":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/020_english_B1_01.docx","label":"020_english_B1_01.docx"}],"35":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/020_english_B1_01.docx","label":"020_english_B1_01.docx"}],"37":[{"path":"practice/groups/画像素材.zip","label":"画像素材（6枚）"}],"39":[{"path":"practice/04_STAGE4_画像PDF加工/075_ページ抽出用_10ページ.pdf","label":"075_ページ抽出用_10ページ.pdf"}],"40":[{"path":"practice/04_STAGE4_画像PDF加工/076_結合用_パートA.pdf","label":"076_結合用_パートA.pdf"},{"path":"practice/04_STAGE4_画像PDF加工/077_結合用_パートB.pdf","label":"077_結合用_パートB.pdf"}],"41":[{"path":"practice/groups/画像素材.zip","label":"画像素材（6枚）"}],"42":[{"path":"practice/groups/画像素材.zip","label":"画像素材（6枚）"}],"44":[{"path":"practice/04_STAGE4_画像PDF加工/080_文章比較_v1.docx","label":"080_文章比較_v1.docx"},{"path":"practice/04_STAGE4_画像PDF加工/081_文章比較_v2.docx","label":"081_文章比較_v2.docx"}],"45":[{"path":"practice/05_STAGE5_クイズ_音読/082_クイズ練習データ.xlsx","label":"082_クイズ練習データ.xlsx"}],"46":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/015_english_A2_01.docx","label":"015_english_A2_01.docx"}],"48":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/015_english_A2_01.docx","label":"015_english_A2_01.docx"},{"path":"practice/03_STAGE3_AI教材作成/02_日本語素材/030_convo_01.docx","label":"030_convo_01.docx"}],"53":[{"path":"practice/groups/英文素材_A1-B2.zip","label":"英文素材 A1〜B2（4ファイル）"},{"path":"practice/groups/日本語素材.zip","label":"日本語素材（3ファイル）"}],"54":[{"path":"practice/06_STAGE6_総合実践_保存先/授業プリント_編集用.docx","label":"授業プリント_編集用.docx"}],"57":[{"path":"practice/99_補足_Excel練習/087_ICT_QUEST_Excel_Practice.xlsx","label":"087_ICT_QUEST_Excel_Practice.xlsx"}],"58":[{"path":"practice/99_補足_Excel練習/087_ICT_QUEST_Excel_Practice.xlsx","label":"087_ICT_QUEST_Excel_Practice.xlsx"}],"59":[{"path":"practice/99_補足_Excel練習/087_ICT_QUEST_Excel_Practice.xlsx","label":"087_ICT_QUEST_Excel_Practice.xlsx"}],"60":[{"path":"practice/groups/未整理フォルダ練習用.zip","label":"未整理フォルダ練習用（12ファイル）"}],"61":[{"path":"practice/新規Word文書.docx","label":"新規Word文書（空白）"}],"62":[{"path":"practice/01_STAGE1_PC操作/002_段落並べ替え練習.docx","label":"002_段落並べ替え練習.docx"}],"63":[{"path":"practice/01_STAGE1_PC操作/001_コピー＆ペースト練習.docx","label":"001_コピー＆ペースト練習.docx"}],"65":[{"path":"practice/04_STAGE4_画像PDF加工/078_PowerPoint図形練習.pptx","label":"078_PowerPoint図形練習.pptx"}],"67":[{"path":"practice/99_補足_Excel練習/087_ICT_QUEST_Excel_Practice.xlsx","label":"087_ICT_QUEST_Excel_Practice.xlsx"}],"70":[{"path":"practice/03_STAGE3_AI教材作成/02_日本語素材/036_作文添削素材.docx","label":"036_作文添削素材.docx"}],"71":[{"path":"practice/03_STAGE3_AI教材作成/02_日本語素材/036_作文添削素材.docx","label":"036_作文添削素材.docx"}],"73":[{"path":"practice/groups/総合実践_保存先.zip","label":"保存用フォルダ（ひな形入り）"}],"75":[{"path":"practice/01_STAGE1_PC操作/001_コピー＆ペースト練習.docx","label":"001_コピー＆ペースト練習.docx"}],"76":[{"path":"practice/03_STAGE3_AI教材作成/02_日本語素材/030_convo_01.docx","label":"030_convo_01.docx"}],"77":[{"path":"practice/03_STAGE3_AI教材作成/01_英文素材_A1-B2/020_english_B1_01.docx","label":"020_english_B1_01.docx"}],"78":[{"path":"practice/03_STAGE3_AI教材作成/02_日本語素材/035_exp_01.docx","label":"035_exp_01.docx"}],"82":[{"path":"practice/04_STAGE4_画像PDF加工/078_PowerPoint図形練習.pptx","label":"078_PowerPoint図形練習.pptx"}],"83":[{"path":"practice/04_STAGE4_画像PDF加工/078_PowerPoint図形練習.pptx","label":"078_PowerPoint図形練習.pptx"}],"01":[{"path":"practice/01_STAGE1_PC操作/001_コピー＆ペースト練習.docx","label":"001_コピー＆ペースト練習.docx"}],"02":[{"path":"practice/01_STAGE1_PC操作/002_段落並べ替え練習.docx","label":"002_段落並べ替え練習.docx"}],"03":[{"path":"practice/01_STAGE1_PC操作/003_元に戻す練習.docx","label":"003_元に戻す練習.docx"}],"04":[{"path":"practice/groups/未整理フォルダ練習用.zip","label":"未整理フォルダ練習用（12ファイル）"}],"05":[{"path":"practice/groups/未整理フォルダ練習用.zip","label":"未整理フォルダ練習用（12ファイル）"}],"08":[{"path":"practice/groups/未整理フォルダ練習用.zip","label":"未整理フォルダ練習用（12ファイル）"}],"09":[{"path":"practice/groups/未整理フォルダ練習用.zip","label":"未整理フォルダ練習用（12ファイル）"}],"06":[{"path":"practice/新規Word文書.docx","label":"新規Word文書（空白）"}]};
const qMaterialNotes={"10":"ダウンロードしたファイルを複製してから、コピーだけを削除してください。","12":"ZIPを右クリックし「すべて展開」を選びます。","15":"任意の画面を撮影し、空白のWord文書に貼り付けてください。","20":"Wordで新規作成しても練習できます。","26":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","27":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","34":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","36":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","38":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","43":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","45":"M26〜27の作成データを優先。下のExcelは予備教材です。","47":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","51":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","52":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","53":"まだ使用していない素材をどちらか選びます。ZIPは展開してください。","54":"M37〜38で作成した画像・Stage 3の文章や問題と、このWordひな形を使用します。","55":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","56":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","61":"WordまたはPowerPointの新規画面で練習できます。","72":"指定された前の課題で作成した成果物を使用します（新規ダウンロード不要）。","73":"ZIPを展開し、研修中に作ったExcel・PDFを整理します。","06":"空白のWord文書を開くか、Wordで Ctrl＋N を押して開始します。"};
const qMaterialStyle=el('style');
qMaterialStyle.textContent=`
.q-material-downloads{margin-top:8px;padding-top:8px;border-top:1px solid #dbe4ee;display:grid;gap:5px;min-width:0}
.q-material-downloads .q-dl-title{font-size:.77rem;font-weight:850;color:#24425d}
.q-dl-link{display:flex;align-items:center;gap:7px;min-width:0;padding:6px 8px;border:1px solid #c9d9e8;border-radius:7px;background:#f2f7fc;color:#174c81;text-decoration:none;font-weight:750;font-size:.77rem;line-height:1.35}
.q-dl-link:hover{background:#e2effd;border-color:#7fa9d1;color:#103b67;text-decoration:none}
.q-dl-link:focus-visible{outline:3px solid #8ec5fc;outline-offset:2px}
.q-dl-link .q-dl-kind{flex:none;display:grid;place-items:center;min-width:32px;padding:3px 4px;border-radius:4px;background:#e0eefd;color:#1b5085;font-size:.63rem;font-weight:900}
.q-dl-link[data-kind="Excel"] .q-dl-kind{background:#e0f3e8;color:#17623d}
.q-dl-link[data-kind="PDF"] .q-dl-kind{background:#ffe8e5;color:#a1322b}
.q-dl-link[data-kind="PPT"] .q-dl-kind{background:#ffebdc;color:#9d471b}
.q-dl-link[data-kind="ZIP"] .q-dl-kind{background:#fff0cf;color:#875600}
.q-dl-link .q-dl-name{flex:1;overflow-wrap:anywhere;min-width:0}
.q-dl-link .q-dl-arrow{flex:none;font-size:.68rem;white-space:nowrap}
.q-dl-note{color:#586b7d;font-size:.72rem;line-height:1.45;margin:2px 0}
.q-practice-downloads{margin:0 0 8px;background:#fff;border:1px solid #d6e2ed;border-radius:9px;padding:8px 12px}
.q-practice-downloads .q-material-downloads{border:0;margin:0;padding:0}
.q-materials code{overflow-wrap:anywhere;white-space:normal}
`;document.head.append(qMaterialStyle);
function qDownloads(m){
 const wrap=el('div','q-material-downloads');
 const rows=qMaterialFiles[m.id]||[];
 if(rows.length){
  const heading=el('div','q-dl-title');heading.textContent='練習教材をダウンロード';wrap.append(heading);
  for(const row of rows){
   const name=row.path.split('/').pop(),ext=name.split('.').pop().toLowerCase(),kind=({docx:'Word',xlsx:'Excel',pptx:'PPT',pdf:'PDF',png:'画像',jpg:'画像',zip:'ZIP'})[ext]||'FILE';
   const a=el('a','q-dl-link');a.href='./'+row.path.split('/').map(encodeURIComponent).join('/');a.download=name;a.dataset.kind=kind;a.setAttribute('aria-label',row.label+'をダウンロード');
   const badge=el('span','q-dl-kind');badge.textContent=kind;
   const label=el('span','q-dl-name');label.textContent=row.label;
   const arrow=el('span','q-dl-arrow');arrow.textContent='↓ 保存';arrow.setAttribute('aria-hidden','true');a.append(badge,label,arrow);wrap.append(a);
  }
 }
 const note=el('p','q-dl-note');
 note.textContent=qMaterialNotes[m.id]||(rows.some(r=>r.path.endsWith('.zip'))?'ZIPを保存し、右クリック →「すべて展開」で使います。':rows.length?'保存したファイルを開いて練習します。':'指定された画面・ツールで練習します（ファイルのダウンロードは不要です）。');
 wrap.append(note);return wrap;
}

const originalThumb=getMiniThumbSvg;
getMiniThumbSvg=function(m){return qVisualData[m.id]?qFlow(m):originalThumb(m)};
const qKeyRows=[
 [['Esc',1.2],...Array.from({length:12},(_,i)=>['F'+(i+1),1])],
 [['半角',1],...Array.from({length:9},(_,i)=>[String(i+1),1]),['0',1],['-',1],['^',1],['Backspace',1.8]],
 [['Tab',1.5],...Array.from('QWERTYUIOP',k=>[k,1]),['@',1],['[',1],['Enter',1.35]],
 [['Caps',1.7],...Array.from('ASDFGHJKL',k=>[k,1]),[';',1],[':',1],[']',1],['Enter',1.15]],
 [['Shift',2.2],...Array.from('ZXCVBNM',k=>[k,1]),[',',1],['.',1],['/',1],['\\',1],['Shift',1.65]],
 [['Ctrl',1.4],['Win',1.2],['Alt',1.2],['無変換',1.1],['Space',4.2],['変換',1.1],['Alt',1.1],['Ctrl',1.1]]
];
const qExtra=[['Home','End','Delete'],['↑'],['←','↓','→']];
const qKeySet=new Set([...qKeyRows.flat().map(k=>k[0]),...qExtra.flat()]);
const qOverrides={
 '05':['F2','Enter','Ctrl+X','Ctrl+V'],
 '08':['Shift+クリック','Ctrl+クリック','Ctrl+A'],
 '18':['Ctrl+Shift+←','Ctrl+Shift+→','Ctrl+Backspace'],
 '21':['Space','Enter'],
 '22':['Ctrl+Shift+V'],
 '38':['Shift+ドラッグ'],
 '47':['1','2','3','4'],
 '53':['Ctrl+C','Ctrl+V','Win+←','Win+→'],
 '62':['Ctrl+Shift+C','Ctrl+Shift+V'],
 '67':['Ctrl+;','Alt+Enter','Alt+Shift+-'],
 '68':['Win+D','Win+1'],
 '81':['Win+Ctrl+D','Win+Ctrl+←','Win+Ctrl+→','Win+Ctrl+F4']
};
function qCombos(m){
 const raw=qOverrides[m.id]||String(m.keys||'').split(/\s*[／/]\s*/).map(x=>x.replace(/（.*?）/g,'').trim());
 return raw.map(x=>x.replace(/＋/g,'+').replace(/＝/g,'=').trim()).map(label=>({label,keys:label.split('+').map(x=>x.trim()).filter(k=>qKeySet.has(k))})).filter(g=>g.keys.length&&g.label.split('+').every(k=>qKeySet.has(k.trim())||/クリック|ドラッグ|ホイール/.test(k))).filter((g,i,a)=>a.findIndex(x=>x.label===g.label)===i);
}
function qKeyboardSvg(keys){
 let out='', rowY=7;
 const used=new Set(), altKeys=new Set(keys);
 const krect=(key,x,y,w,h)=>{const isOn=altKeys.has(key)&&!used.has(key);if(isOn)used.add(key);
 const label=key==='Win'?'⊞ Win':key==='Space'?'Space':key;
 return `<g class="${isOn?'q-k-on':'q-k-off'}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><text x="${x+w/2}" y="${y+h/2+3.2}" text-anchor="middle" font-size="${label.length>5?8:9.5}">${esc(label)}</text></g>`};
 qKeyRows.forEach((row,i)=>{let x=7;row.forEach(([key,w])=>{out+=krect(key,x,rowY,w*28-3,21);x+=w*28});rowY+=25});
 qExtra.forEach((row,i)=>{row.forEach((key,j)=>{const x=440+(row.length===1?28:j*28);out+=krect(key,x,57+i*37,25,21)})});
 return `<svg class="q-keyboard-svg" viewBox="0 0 526 158" role="img" aria-label="押すキー：${esc(keys.join(' ＋ '))}"><rect class="q-k-board" x="1" y="1" width="524" height="155" rx="7"/>${out}</svg>`;
}
function qKeyboard(m){
 const combos=qCombos(m);if(!combos.length)return null;
 const node=el('div','q-keyboard-panel');node.setAttribute('style',qStyle(m));
 const controls=el('div','q-key-controls'),diagram=el('div','q-key-diagram');
 const label=el('div','q-guide-label','<strong>キーボードの位置</strong><span>Windows・日本語配列の模式図</span>');
 const draw=i=>{controls.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));diagram.innerHTML=qKeyboardSvg(combos[i].keys);};
 combos.forEach((g,i)=>{const b=btn(esc(g.label.replaceAll('+',' ＋ ')),()=>draw(i),'q-key-choice');b.setAttribute('aria-pressed','false');controls.append(b)});
 node.append(label,controls,diagram);draw(0);
 return node;
}
function qScene(m){
 const d=qVisualData[m.id];
 const title=d[3], where=d[4], scene=d[5];
 // qVisualData values are [flow1,flow2,flow3,tool,path,scene].
 const marker=(s)=>`<span class="q-target"><i></i>${esc(s)}</span>`;
 const lines=(n=3)=>Array.from({length:n},(_,i)=>`<i class="q-doc-line" style="width:${[92,74,86,58][i%4]}%"></i>`).join('');
 const doc=(label='本文',content='')=>`<div class="q-doc"><b>${label}</b>${content||lines()}</div>`;
 const grid=(headers,rows,active=[])=>`<div class="q-cell-grid" style="--cols:${headers.length}">${headers.map(h=>`<b>${esc(h)}</b>`).join('')}${rows.flatMap((r,i)=>r.map((v,j)=>`<span class="${active.includes(i+'-'+j)?'q-cell-active':''}">${esc(v)}</span>`)).join('')}</div>`;
 const task=(text)=>`<div class="q-scene-action">${marker(text)}</div>`;
 let visual='';
 switch(scene){
 case 'cursor':visual=`<div class="q-text-demo"><span>Before</span><div><i class="q-caret"></i>Today we study English.</div><span>Ctrl ＋ →</span><div>Today <i class="q-caret"></i><mark>we</mark> study English.</div></div>`;break;
 case 'select':visual=`<div class="q-text-demo"><span>単語単位の選択</span><div>Today <mark>we study</mark> English.</div><span>削除した後</span><div>Today <i class="q-caret"></i>English.</div></div>`;break;
 case 'rectangle':visual=`<div class="q-text-demo"><span>Alt ＋ ドラッグ</span><div><mark>01</mark>　apple<br><mark>02</mark>　book<br><mark>03</mark>　class</div></div>`;break;
 case 'preview':visual=`<div class="q-scene-split"><div class="q-file-list"><span>▱ 01_授業</span>${marker('▤ 授業プリント.docx')}<span>▤ 練習問題.pdf</span></div><div class="q-preview-pane"><strong>プレビュー欄</strong>${doc('授業プリント')}</div></div>`;break;
 case 'files':visual=`<div class="q-scene-split"><div class="q-file-list"><span>▱ 練習用フォルダ</span>${marker('▤ 練習ファイル')}<span>▱ 教材フォルダ</span></div><div class="q-preview-pane">${task(where)}<span class="q-scene-mini-note">対象を選択して操作</span></div></div>`;break;
 case 'find':visual=`<div class="q-scene-split"><div class="q-file-list">${marker('検索: however')}<span>一致 2件</span></div><div class="q-doc">Today, <mark>however</mark>, we study ...<br>And <mark>however</mark> ...</div></div>`;break;
 case 'replace':visual=`<div class="q-form-mini"><span>検索する文字列　<b>2025</b></span><span>置換後の文字列　<b>2026</b></span>${marker('すべて置換')}</div>`;break;
 case 'clipboard':visual=`<div class="q-scene-split">${doc('Word 本文')}<div class="q-file-list"><b>クリップボード</b><span>英文</span>${marker('日本語の文章')}<span>授業の指示</span></div></div>`;break;
 case 'voice':visual=`<div class="q-scene-split">${doc('入力する本文','<div class="q-doc-text">Today we ... <i class="q-caret"></i></div>')}<div class="q-preview-pane">${qIcon('声')}${marker('マイク／音声入力')}</div></div>`;break;
 case 'excel':case 'dropdown':case 'fill':case 'conditional':
  if(scene==='dropdown')visual=grid(['A 氏名','B 提出状況','C 点数'],[['佐藤','提出済 ▼','80'],['鈴木','未提出 ▼','65']],['0-1'])+'<div class="q-scene-action">'+marker('リスト: 提出済／未提出／遅れ')+'</div>';
  else if(scene==='fill')visual=grid(['A 氏名','B 姓','C 番号'],[['佐藤 花子','佐藤','1'],['鈴木 太郎','鈴木','2'],['田中 一郎','田中','3']],['1-1','2-1','2-2'])+task('フラッシュフィル／セル右下のハンドル');
  else if(scene==='conditional')visual=grid(['氏名','提出状況','点数'],[['佐藤','提出済','80'],['鈴木','未提出','45']],['1-1','1-2'])+task('条件付き書式で強調表示');
  else if(m.id==='67')visual=grid(['A 日付','B メモ','C 点数'],[['12/26','1行目↵','80'],['','2行目','65'],['','','145']],['0-0','0-1','2-2'])+task('対象のセルを選ぶ');
  else visual=grid(['A 問題','B 正解','C 誤答'],[['語彙1','正解1','誤答1'],['語彙2','正解2','誤答2']],['0-0'])+task(m.id==='27'?'チェックするセルを選択':'A1から貼り付け');
  break;
 case 'ai':case 'quiz':visual=`<div class="q-scene-split"><div class="q-chat-mini"><b>${scene==='ai'?'入力欄':'問題／条件の入力欄'}</b><p>${esc(d[1].split(':')[1])}</p>${marker('送信／登録 →')}</div><div class="q-output-mini"><b>出力・確認</b>${scene==='quiz'?'<span>Q. 問題文</span><div class="q-choice-grid"><i>A</i><i>B</i><i>C</i><i>D</i></div>':lines()}</div></div>`;break;
 case 'shape':visual=`<div class="q-shapes"><i>Think</i><i>Pair</i><i>Share</i></div>${task('図形を選択 → 配置／整列')}`;break;
 case 'split':case 'project':visual=`<div class="q-scene-split"><div class="q-monitor-mini"><b>${m.id==='06'?'ブラウザ':'手元PC'}</b>${lines(2)}</div><div class="q-monitor-mini">${marker(m.id==='06'?'Word':'投影用画面')}${lines(2)}</div></div>`;break;
 case 'slide':visual=`<div class="q-scene-split"><div class="q-monitor-mini"><b>スライド</b>${lines(2)}</div><div class="q-monitor-mini q-black-slide">B：黒画面</div><div class="q-monitor-mini">W：白画面</div></div>`;break;
 case 'insert':case 'capture':case 'image':case 'ocr':visual=`<div class="q-scene-split"><div class="q-picture">${qIcon('画像')}<span>元の画像</span></div><div class="q-preview-pane">${task(where)}${doc(scene==='ocr'?'抽出テキスト':'加工／挿入後')}</div></div>`;break;
 case 'pdf':visual=`<div class="q-pdf-mini">${[1,2,3,4,5].map((n,i)=>`<span class="${i===1||i===4?'q-page-active':''}">${qIcon('PDF')}${n}</span>`).join('')}</div>${task(where)}`;break;
 case 'save':case 'share':case 'qr':case 'ime':case 'paste':case 'format':case 'emoji':case 'notify':case 'wheel':case 'browser':case 'apps':
  visual=`<div class="q-scene-split"><div class="q-doc"><b>${esc(d[0].split(':')[1])}</b>${lines(2)}</div><div class="q-form-mini">${marker(where)}<span>${esc(d[2].split(':')[1])}</span></div></div>`;break;
 case 'compare':visual=`<div class="q-scene-split">${doc('原稿A','<div>2025年度の授業</div>')}${doc('原稿B','<mark>2026</mark>年度の授業')}</div>`;break;
 default:visual=`<div class="q-scene-split">${doc('本文')}${task(where)}</div>`;break;
 }
 return `<div class="q-locator" style="${qStyle(m)}"><div class="q-guide-label"><strong>画面の操作場所</strong><span>模式図（実画面ではありません）</span></div><div class="q-window"><div class="q-window-top"><span class="q-window-dots">● ● ●</span><b>${esc(title)}</b></div><div class="q-window-body">${visual}</div></div><div class="q-path"><span>操作箇所</span><b>${esc(where)}</b></div></div>`;
}
function qFullGuide(m,includeFlow=true){
 const node=el('div','q-full-guide');node.style.cssText=qStyle(m);if(includeFlow)node.append(el('div','',qFlow(m)));
 const k=qKeyboard(m);if(k)node.append(k);node.append(el('div','',qScene(m)));return node;
}
const oldZoomMissionVisual=openZoomMission;
openZoomMission=function(m){oldZoomMissionVisual(m);const z=$('#zmBody');if(qVisualData[m.id]){const oldKeys=z.querySelector('.zoom-keys-wrap');if(oldKeys)oldKeys.remove();z.prepend(qFullGuide(m));}};

const qVisualStyle=el("style");qVisualStyle.textContent="/* Full-card stage tints, compact instructional diagrams and visual key guide. */\n#stageGrid .stage-card{border:1px solid var(--q-line)!important;background:var(--q-tint)!important;box-shadow:0 2px 7px #193b6509;transition:box-shadow .16s ease,transform .16s ease,border-color .16s ease}\n#stageGrid .stage-card:hover,#stageGrid .stage-card:focus-visible{border-color:var(--q-accent)!important;box-shadow:0 5px 17px #193b651c;transform:translateY(-2px)}\n#stageGrid .stage-card .st-key-pill{background:#ffffffbf;border-color:var(--q-line);color:var(--q-accent)}\n#stageGrid .stage-card .prog-bar{background:var(--q-line)}\n#stageGrid .stage-card .st-ico-wrap{background:#ffffffb5!important;box-shadow:inset 0 0 0 1px var(--q-line)}\n#stageGrid .stage-card .stage-pill,#stageGrid .stage-card .prog-fill{background:var(--q-accent)!important}\n#stageGrid .stage-card .st-ico-wrap svg{color:var(--q-accent)}\n.q-flow-diagram{display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr) 16px minmax(0,1fr);gap:3px;align-items:center;padding:6px 8px;background:var(--q-tint);border:1px solid var(--q-line);border-radius:9px;min-width:0;min-height:76px}\n.q-flow-node{min-width:0;display:flex;align-items:center;flex-direction:column;gap:4px;text-align:center;color:#20364a;font-size:.71rem;line-height:1.25;font-weight:800;overflow-wrap:anywhere}\n.q-flow-icon{display:grid;place-items:center;width:33px;height:33px;border-radius:8px;background:#fff;color:var(--q-accent);border:1px solid var(--q-line)}\n.q-flow-icon svg{width:23px;height:23px}\n.q-flow-arrow{color:var(--q-accent);font-size:1.05rem;font-weight:900;text-align:center}\n.m-card .q-flow-diagram{margin:3px 0}\n.m-card .m-card-keys{min-height:18px}\n.q-visual-card .q-flow-diagram{min-height:84px}\n.q-visual-card .q-flow-node{font-size:.85rem}\n.q-visual-card .q-flow-icon{height:36px;width:36px}\n.q-keyboard-panel,.q-locator{background:#fff;border:1px solid #d6e2ed;border-radius:11px;padding:9px 11px;min-width:0}\n.q-guide-label{display:flex;align-items:baseline;justify-content:space-between;gap:4px;flex-wrap:wrap;margin:0 0 6px;color:#163d64;font-size:.87rem}\n.q-guide-label span{font-size:.67rem;color:#586c80;font-weight:600}\n.q-key-controls{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 5px}\n.q-key-choice{font:inherit;font-size:.76rem;font-weight:800;border:1px solid #bac8d7;border-radius:5px;padding:3px 7px;background:#fff;color:#354d65;cursor:pointer;line-height:1.4}\n.q-key-choice[aria-pressed=true]{background:var(--q-accent);border-color:var(--q-accent);color:white}\n.q-key-choice:focus-visible{outline:3px solid var(--q-line);outline-offset:2px}\n.q-keyboard-svg{display:block;width:100%;height:auto;max-height:138px}\n.q-k-board{fill:#eef2f6;stroke:#c7d2e0}\n.q-k-off rect{fill:#fff;stroke:#b9c7d5;stroke-width:.75}\n.q-k-off text{fill:#4a6077;font-weight:700}\n.q-k-on rect{fill:var(--q-accent);stroke:var(--q-accent);stroke-width:1.3}\n.q-k-on text{fill:white;font-weight:900}\n.q-window{border:1px solid #cdd9e5;border-radius:7px;overflow:hidden;background:#f7f9fc}\n.q-window-top{display:flex;gap:8px;align-items:center;background:#edf1f7;color:#35516b;padding:4px 7px;font-size:.73rem;border-bottom:1px solid #d8e1eb}\n.q-window-dots{color:#9cacc0;font-size:.55rem;letter-spacing:1px}\n.q-window-body{padding:7px;min-height:62px}\n.q-path{display:flex;gap:6px;align-items:baseline;margin-top:6px;line-height:1.35;font-size:.78rem;color:#244258}\n.q-path span{background:var(--q-tint);color:var(--q-accent);padding:2px 5px;border-radius:4px;font-size:.66rem;font-weight:800;flex:none}\n.q-scene-split{display:flex;gap:7px;align-items:stretch}\n.q-scene-split>*{flex:1;min-width:0}\n.q-doc,.q-file-list,.q-preview-pane,.q-form-mini,.q-chat-mini,.q-output-mini,.q-monitor-mini,.q-picture{border:1px solid #d0dce9;border-radius:5px;background:#fff;padding:6px;display:flex;flex-direction:column;gap:4px;font-size:.7rem;color:#29445b;min-width:0;overflow-wrap:anywhere}\n.q-doc b,.q-output-mini b,.q-preview-pane strong{font-size:.7rem}\n.q-doc-line{height:3px;background:#c2d3e3;border-radius:4px;display:block;margin-top:2px}\n.q-file-list span{padding:2px 4px}\n.q-target{display:inline-flex;align-items:center;gap:4px;background:var(--q-tint);border:1.5px solid var(--q-accent);border-radius:4px;padding:3px 5px;color:var(--q-accent);font-weight:850;line-height:1.28;font-size:.72rem}\n.q-target i{width:7px;height:7px;flex:none;display:inline-block;border-radius:50%;background:var(--q-accent);box-shadow:0 0 0 2px var(--q-line)}\n.q-scene-action{display:flex;justify-content:center;align-items:center;margin:4px 0;font-size:.72rem}\n.q-scene-mini-note{font-size:.65rem;color:#65788d}\n.q-preview-pane svg,.q-picture svg{width:26px;height:26px;color:var(--q-accent);align-self:center}\n.q-picture{align-items:center;justify-content:center;background:var(--q-tint)}\n.q-text-demo{display:grid;grid-template-columns:auto 1fr;gap:3px 7px;align-items:center;font-size:.75rem}\n.q-text-demo>span{font-size:.68rem;color:#587087;font-weight:800}\n.q-text-demo>div{padding:4px 6px;border:1px solid #d6e2ed;border-radius:4px;background:white;color:#172d43;line-height:1.5}\n.q-caret{display:inline-block;width:2px;height:1.1em;vertical-align:middle;background:var(--q-accent);margin:0 1px}\n.q-window mark{background:var(--q-tint);color:var(--q-accent);font-weight:800;border-radius:2px}\n.q-form-mini>span{line-height:1.35}.q-form-mini b{background:#eef3fa;padding:2px 5px;border-radius:2px}\n.q-cell-grid{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));font-size:.7rem;border:1px solid #bcd2cb;border-radius:4px;overflow:hidden;background:#fff}\n.q-cell-grid>*{padding:4px 5px;border:1px solid #e4eceb;line-height:1.2;min-width:0;overflow-wrap:anywhere}\n.q-cell-grid>b{background:#e7f4eb;color:#246347}\n.q-cell-grid .q-cell-active{background:var(--q-tint);outline:1px solid var(--q-accent);outline-offset:-1px;color:var(--q-accent);font-weight:850}\n.q-chat-mini p{margin:0;background:#eef3fa;padding:4px;border-radius:4px}\n.q-choice-grid{display:grid;grid-template-columns:1fr 1fr;gap:3px}.q-choice-grid i{background:#edf4fe;border-radius:3px;text-align:center;font-style:normal}\n.q-shapes{display:flex;gap:5px;justify-content:center;padding:5px}.q-shapes i{padding:7px 10px;border:1px solid var(--q-accent);background:var(--q-tint);color:var(--q-accent);font-size:.72rem;font-style:normal;font-weight:700;border-radius:3px}\n.q-black-slide{background:#152331;color:#fff;justify-content:center;text-align:center}\n.q-pdf-mini{display:flex;gap:5px;justify-content:center}.q-pdf-mini span{display:flex;flex-direction:column;align-items:center;background:white;padding:3px 5px;border:1px solid #cbd6e0;border-radius:4px;font-size:.68rem;color:#54697d}.q-pdf-mini svg{width:20px;height:20px}.q-pdf-mini .q-page-active{background:var(--q-tint);color:var(--q-accent);border-color:var(--q-accent)}\n.q-full-guide{display:grid;gap:8px;min-width:0}\n#mmBody .q-overview-v3{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}\n#mmBody .q-overview-v3 .mm-task-card{border-left-color:var(--q-accent,#1769c6);padding:10px 12px}\n#mmBody .q-overview-v3 .mm-crit-row{gap:3px;margin-top:6px}\n#mmBody .q-overview-v3 .mm-crit-pill{padding:2px 5px}\n.q-visual-card,.q-classroom-card{padding:9px 11px}\n.q-visual-card h3,.q-classroom-card h3{margin-bottom:6px;font-size:.91rem}\n.q-use-row{padding:6px 0;gap:6px}\n.q-use-row p{font-size:.83rem;line-height:1.45}\n.q-classroom-card>.mm-info-chip{padding:6px 8px;font-size:.77rem}\n.q-materials .mm-info-chip{padding:8px 10px}\n.q-overview-left,.q-overview-right{gap:8px}\n.q-practice-visual{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin-bottom:8px}\n.q-practice-visual>.q-flow-diagram{grid-column:1/-1}\n.q-practice-visual>.q-keyboard-panel:only-child,.q-practice-visual>.q-locator:only-child{grid-column:1/-1}\n#zmBody .q-full-guide{font-size:1em;max-width:950px;margin:0 auto 12px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}\n#zmBody .q-full-guide>div:first-child{grid-column:1/-1}\n#zmBody .q-keyboard-svg{max-height:none}\n#zmBody .q-flow-node{font-size:1.05rem}\n#zmBody .q-guide-label{font-size:1rem}\n#zmBody .q-window-body{min-height:90px}\n@media(max-width:780px){#mmBody .q-overview-v3{grid-template-columns:1fr}.q-practice-visual,#zmBody .q-full-guide{grid-template-columns:1fr}.q-flow-node{font-size:.73rem}.q-keyboard-svg{max-height:none}.q-guide-label span{font-size:.64rem}}\n@media(prefers-reduced-motion:reduce){#stageGrid .stage-card{transition:none}}\n";document.head.append(qVisualStyle);

const oldRenderStages=renderStages;
renderStages=function(){oldRenderStages();$$('#stageGrid [data-stage-jump]').forEach(card=>{
  const fresh=card.cloneNode(true);card.replaceWith(fresh);
  fresh.setAttribute('role','button');fresh.tabIndex=0;const [accent,tint,line]=qStageColors[Number(fresh.dataset.stageJump)];fresh.style.setProperty('--q-accent',accent);fresh.style.setProperty('--q-tint',tint);fresh.style.setProperty('--q-line',line);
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
    const image=el('div','q-visual-card','<h3>操作の流れ</h3>'+getMiniThumbSvg(m));
    overview.style.cssText=qStyle(m);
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
    if(infoChips[1]){infoChips[1].append(qDownloads(m));materials.append(infoChips[1]);}
    left.append(use);const keyboard=qKeyboard(m);if(keyboard)right.append(keyboard);right.append(el('div','',qScene(m)),materials);overview.append(left,right);
    const practice=el('div','q-mission-panel q-practice-panel');
    const instructions=el('div','q-practice-heading','<h3>実際に操作してみよう</h3><span>まずは手順を見ながら練習できます。</span>');
    answerButton.hidden=true;answer.style.display='block';
    hintButton.textContent='ヒントを見る';
    simButton.textContent='操作実演を開く';zoomButton.textContent='投影用に拡大';
    simButton.addEventListener('click',()=>showSimReturn(mid,m.stage,m.required));
    const actionTools=el('div','q-teach-tools');actionTools.append(zoomButton,simButton);
    // Separate external review link from the practice's action row.
    const externalLink=actions.querySelector('a');
    const practiceVisual=el('div','q-practice-visual',qFlow(m));const practiceKeys=qKeyboard(m);if(practiceKeys)practiceVisual.append(practiceKeys);practiceVisual.append(el('div','',qScene(m)));practice.append(instructions);if(qMaterialFiles[m.id]){const downloads=el('section','q-practice-downloads');downloads.append(qDownloads(m));practice.append(downloads);}practice.append(practiceVisual,actions,hint,answer);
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
