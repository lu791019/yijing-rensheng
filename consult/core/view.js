// 諮詢流程畫面。由 consult/muse/client/src/legacy.ts 拆出（見 README.md），
// 卦象資料在 data/、規則在 rules.js、提示詞在 prompts.js，這裡只管畫面與流程。
// interpret(kind, input) 由呼叫端提供，回傳 {text}。
import { G, A, S, LAY, POS, PL, PM, ITEM, CATS, linesOf, changed, nuclear, sentenceAt, pickedAt, pickedText, focusOf } from "./rules.js";

export function initView(interpret, ASSETS) {
const ART = (n) => ASSETS[n] || '';

const CATIMG={'工作發展':'cat-work','就業方向':'cat-job','職場人際':'cat-people','創業與副業':'cat-shop','學習進修':'cat-study','家庭關係':'cat-family','婚姻感情':'cat-love','財務規劃':'cat-finance','身心平衡':'cat-balance','人生方向':'cat-direction','其他':'cat-other'};
const CATPOS={'工作發展':50,'就業方向':46,'職場人際':48,'創業與副業':45,'學習進修':55,'家庭關係':48,'婚姻感情':55,'財務規劃':52,'身心平衡':68,'人生方向':58,'其他':72};
const CATALT={'工作發展':'提著公事包拾級而上、走向晨光中辦公大樓入口的上班族','就業方向':'抱著履歷資料夾站在路標前、看著通往辦公大樓與店面的多條道路的求職者','職場人際':'四位同事圍著會議桌用筆電討論','創業與副業':'清晨拉起自己小店遮雨棚的店主','學習進修':'夜裡在書桌前用筆電讀書、旁邊疊著書的人','家庭關係':'三代家人圍坐在餐桌旁一起吃飯','婚姻感情':'夕陽湖畔牽手並肩散步的伴侶','財務規劃':'桌上的算盤、存錢筒、金幣與帳本','身心平衡':'湖畔靜坐冥想、旁邊疊著平衡石的人','人生方向':'背著背包站在岔路口與路標前的人','其他':'霧中湖面划著小船朝光亮處去的人'};
const LAYIMG={'人':'lay-ren','地':'lay-di','天':'lay-tian'};
const SEAIMG={'人春':'sea-ren-chun','人夏':'sea-ren-xia','人秋':'sea-ren-qiu','人冬':'sea-ren-dong','地春':'sea-di-chun','地夏':'sea-di-xia','地秋':'sea-di-qiu','地冬':'sea-di-dong','天春':'sea-tian-chun','天夏':'sea-tian-xia','天秋':'sea-tian-qiu','天冬':'sea-tian-dong'};
const QS={work:{人:'你認為目前自己的職涯或工作發展狀態為何？',地:'你認為目前所待的公司（或所在領域）整體發展狀態為何？',天:'你認為這個產業、大環境的發展狀態為何？'},
 job:{人:'你感覺自己目前在找工作、選擇就業方向上的狀態為何？',地:'你目前考慮的職缺或想投入的領域，機會狀態為何？',天:'你認為目前就業市場與大環境的狀態為何？'},
 rel:{人:'你感覺自己在目前職場關係中的狀態是？',地:'你感覺目前你所在意的職場關係，狀態是？',天:'你感覺大環境對於職場關係的支持度或討論熱度是？'},
 fam:{人:'你覺得自己目前在婚姻、家族或親子關係中，正處於何種狀態？',地:'你覺得目前這段婚姻、家族或親子關係，正處在什麼狀態？',天:'你覺得主流觀點對婚姻、家族或親子關係的支持或討論度是？'},
 gen:{人:'就你問的問題，你對自己整體狀態的感受為何？（專業、資源、優勢、條件、感受）',地:'就你問的問題，你身處的領域（公司、學校、家庭、關係）狀態為何？',天:'就你問的問題，大環境（產業、經濟、文化、主流價值）的狀態為何？'}};
const CQ={工作發展:'work',就業方向:'job',創業與副業:'work',學習進修:'work',財務規劃:'work',人生方向:'gen',職場人際:'rel',家庭關係:'fam',婚姻感情:'fam',身心平衡:'gen',其他:'gen'};
const SEADESC={'人':{'春':'剛起步、想嘗試，能量正在回升','夏':'狀態最旺、表現被看見，機會主動來','秋':'累積不少成果，但熱情與體力漸耗','冬':'卡住使不上力，想動卻動不了，仍在等轉機'},'地':{'春':'公司或部門剛起步、正在擴編招人','夏':'業務最旺、資源與機會都往這裡集中','秋':'成長趨緩、預算緊縮，開始收尾或轉型','冬':'景氣低迷、裁員凍結，志向難伸展'},'天':{'春':'產業剛萌芽、新技術新需求冒出來','夏':'產業最熱、資金與人才大量湧入','秋':'市場飽和、競爭白熱，成長見頂','冬':'產業寒冬、需求萎縮，等待下一波轉機'}};
const st={code:'',cat:'',other:'',q:'',sea:{},mv:new Set(),awSel:new Set(),deepQ:'',deepThread:[],tab:'ben'};
const $=id=>document.getElementById(id);
const FLOW=['ask','draw','ben','aware','read'],FN=['說說心事','畫出此刻','現在的處境','哪裡在轉動','一起解卦'];
let reached=0;
/* 引導式流程狀態：說心事子步驟／畫卦目前層／覺察目前句／解卦已走到第幾段 */
let askStage=0,drawActive=0,awIdx=0,readReached=0,drawTimer=0,awTimer=0,askTimer=0;
const scroller=()=>document.querySelector('[data-generated-space-root]');
function scrollTopNow(){const s=scroller();if(s)s.scrollTop=0;scrollTo(0,0)}
document.addEventListener('keydown',e=>{const t=e.target;
 if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
 if(document.querySelector('.modal.on'))return;
 const s=scroller();if(!s)return;const page=Math.round(s.clientHeight*.85);
 if(e.key==='Home'){e.preventDefault();s.scrollTo({top:0,behavior:'smooth'})}
 else if(e.key==='End'){e.preventDefault();s.scrollTo({top:s.scrollHeight,behavior:'smooth'})}
 else if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();s.scrollBy({top:e.key==='PageDown'?page:-page,behavior:'smooth'})}
 else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();s.scrollBy({top:e.key==='ArrowDown'?96:-96,behavior:'smooth'})}
 else if(e.key===' '&&!(t&&(t.tagName==='BUTTON'||t.tagName==='A'||t.tagName==='SUMMARY'))){e.preventDefault();s.scrollBy({top:(e.shiftKey?-1:1)*page,behavior:'smooth'})}});
let curPage='home',resumePage='',dirty=false;
/* 進行中狀態保存（跳頁根因修復）：
   舊版只存 sessionStorage，手機瀏覽器/殼重建時會被清掉而回首頁；
   且存成首頁後恢復直接丟棄整份進度。改為 localStorage+sessionStorage
   雙寫、讀取取時間最新者；空狀態/未互動的首頁不得覆寫進行中進度；
   恢復時逐欄驗證，資料不完整降回可繼續的步驟（畫本卦/說心事），不回首頁；
   回首頁保留進度，首頁顯示「繼續剛才的諮詢」一鍵回原步驟。 */
const SSK='yjrs-session';
function readStored(){let best=null;[localStorage,sessionStorage].forEach(s=>{try{const r=JSON.parse(s.getItem(SSK)||'null');if(r&&typeof r==='object'&&(!best||(r.ts||0)>=(best.ts||0)))best=r}catch(e){}});return best}
function hasProgress(r){return !!(r&&(r.cat||(typeof r.q==='string'&&r.q.trim())||(r.sea&&Object.keys(r.sea).length)))}
function snapshot(){return{v:2,cc:window.YJ_CASE.code(),ts:Date.now(),page:curPage,resumePage,code:$('code')?$('code').value:st.code,cat:st.cat,other:$('other')?$('other').value:st.other,q:$('q')?$('q').value:st.q,sea:st.sea,mv:[...st.mv],awSel:[...st.awSel],deepQ:st.deepQ,deepThread:st.deepThread,tab:st.tab,reached,askStage,drawActive,awIdx,readReached}}
function saveState(force){try{const cur=snapshot();if(!force){if(!dirty&&curPage==='home')return;if(!hasProgress(cur)&&hasProgress(readStored()))return}const s=JSON.stringify(cur);try{localStorage.setItem(SSK,s)}catch(e){}try{sessionStorage.setItem(SSK,s)}catch(e){}}catch(e){}}
function seaComplete(){return LAY.every(l=>!!S[st.sea[l.k]])}
function updateResume(){const b=$('resumeBtn');if(!b)return;const show=!!(resumePage&&FLOW.includes(resumePage)&&(st.cat||st.q||Object.keys(st.sea).length));b.style.display=show?'':'none';if(show)b.textContent='繼續剛才的諮詢（'+FN[FLOW.indexOf(resumePage)]+'） →';const sb=$('startBtn');if(sb){sb.classList.toggle('gold',!show);sb.classList.toggle('ghost',show);sb.textContent=show?'重新開始一件事':'陪我一起看 →'}}
function restoreState(){try{const r=readStored();if(!r)return false;window.YJ_CASE.restored(r);if(r.page==='sum')r.page='read';
 st.code=typeof r.code==='string'?r.code:'';st.cat=CATS.includes(r.cat)?r.cat:'';st.other=typeof r.other==='string'?r.other:'';st.q=typeof r.q==='string'?r.q:'';
 st.sea={};if(r.sea&&typeof r.sea==='object')LAY.forEach(l=>{if(S[r.sea[l.k]])st.sea[l.k]=r.sea[l.k]});
 st.mv=new Set((Array.isArray(r.mv)?r.mv:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<6));
 st.awSel=new Set((Array.isArray(r.awSel)?r.awSel:[]).filter(k=>/^[0-5]-[1-6]$/.test(k)));
 st.deepQ=typeof r.deepQ==='string'?r.deepQ:'';
 st.deepThread=Array.isArray(r.deepThread)?r.deepThread.filter(x=>x&&typeof x.q==='string'&&typeof x.a==='string').slice(-20):[];
 st.tab=['ben','hu','bian'].includes(r.tab)?r.tab:'ben';
  askStage=r.askStage===1?1:(st.cat?1:0);drawActive=Number.isInteger(r.drawActive)?Math.max(0,Math.min(2,r.drawActive)):0;
  awIdx=Number.isInteger(r.awIdx)?Math.max(0,Math.min(6,r.awIdx)):0;readReached=Math.max(['ben','hu','bian'].indexOf(st.tab),Number.isInteger(r.readReached)?Math.max(0,Math.min(2,r.readReached)):0);
 resumePage=FLOW.includes(r.resumePage)?r.resumePage:(FLOW.includes(r.page)?r.page:'');
 let p=FLOW.includes(r.page)?r.page:'home';
 if(['ben','aware','read'].includes(p)&&!seaComplete())p='draw';
 if(p==='draw'&&(!st.cat||!st.q.trim()))p='ask';
 reached=Math.max(0,Math.min(FLOW.length-1,Math.max(r.reached||0,FLOW.indexOf(p))));
 $('code').value=st.code;$('other').value=st.other;$('q').value=st.q;
 document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.c===st.cat));
 $('other').style.display=st.cat==='其他'?'block':'none';
  renderTpl();applyAskStage();dirty=true;go(p);return true}catch(e){return false}}
addEventListener('pagehide',()=>saveState());addEventListener('beforeunload',()=>saveState());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveState()});
function go(p){if(p!=='home'&&!FLOW.includes(p))return;clearTimeout(drawTimer);clearTimeout(awTimer);clearTimeout(askTimer);if(['ben','aware','read'].includes(p)&&!seaComplete())p='draw';dirty=true;curPage=p;const i=FLOW.indexOf(p);if(i>=0){resumePage=p;if(i>reached)reached=i}
 document.querySelectorAll('.page').forEach(x=>x.classList.toggle('on',x.id==='p-'+p));
 $('steps').innerHTML=p==='home'?'':FN.map((n,j)=>'<span class="'+(j===i?'on':j<=reached?'done':'')+'" data-step="'+FLOW[j]+'">'+(j+1)+' '+n+'</span>').join('');
 if(p==='ask')applyAskStage();if(p==='draw')drawPage();if(p==='ben')benPage();if(p==='aware')awPage();if(p==='read')readPage();updateResume();updateProgress();scrollTopNow();saveState()}
/* 進度條：五步＋步內小進度，一眼知道走到哪、下一步做什麼 */
function updateProgress(){const w=$('progwrap');if(!w)return;const i=FLOW.indexOf(curPage);w.hidden=i<0;if(i<0)return;
 let pct=0,hint='';
 if(curPage==='ask'){pct=askStage?14:6;hint=askStage?'寫下心事，再按底部按鈕':'先選一個方向'}
 else if(curPage==='draw'){const done=LAY.filter(l=>st.sea[l.k]).length;pct=20+done/3*22;hint=done>=3?'卦象浮現了，陪你看這一卦':'第 '+(Math.min(drawActive,2)+1)+' 層／共 3 層，選一個季節'}
 else if(curPage==='ben'){pct=52;hint='先看現在的處境'}
 else if(curPage==='aware'){pct=58+Math.min(awIdx,6)/6*20;hint=awIdx>=6?'六句走完了，一起解卦':'第 '+(awIdx+1)+' 句／共 6 句'}
 else if(curPage==='read'){const t=['ben','hu','bian'].indexOf(st.tab);pct=82+t/3*18;hint='第 '+(t+1)+' 段／共 3 段'}
 $('proglabel').textContent='第 '+(i+1)+' 步／共 5 步・'+FN[i];$('proghint').textContent=hint;
 $('progfill').style.width=Math.round(pct)+'%';$('progbar').setAttribute('aria-valuenow',Math.round(pct))}
function scrollToEl(el){if(!el)return;const s=scroller();if(s&&el.getBoundingClientRect){const top=s.scrollTop+el.getBoundingClientRect().top-(s.getBoundingClientRect?s.getBoundingClientRect().top:0)-84;s.scrollTo({top:Math.max(0,top),behavior:'smooth'})}else el.scrollIntoView({behavior:'smooth',block:'start'})}
/* 可拖曳捲軸滑軌：筆電/平板/手機皆可拖，同步真正的捲動容器 */
(function(){
 const rail=document.createElement('div');rail.className='scrollrail';rail.setAttribute('aria-hidden','true');
 rail.innerHTML='<div class="scrollthumb"></div>';document.body.appendChild(rail);
 const thumb=rail.firstChild;let dragging=false,startY=0,startTop=0;
 function metrics(){const s=scroller();if(!s)return null;
  const trackH=rail.clientHeight,max=s.scrollHeight-s.clientHeight;
  const thumbH=max>0?Math.min(Math.round(trackH*.45),Math.max(52,Math.round(trackH*s.clientHeight/s.scrollHeight))):trackH;
  return{s,trackH,max,thumbH,range:Math.max(0,trackH-thumbH)}}
 function update(){const m=metrics();if(!m)return;
  rail.style.display=m.max>8?'block':'none';
  thumb.style.height=m.thumbH+'px';
  thumb.style.transform='translateY('+(m.max>0?Math.round(m.range*m.s.scrollTop/m.max):0)+'px)'}
 function jump(clientY){const m=metrics();if(!m||m.max<=0)return;
  const r=rail.getBoundingClientRect();
  const ratio=Math.min(1,Math.max(0,(clientY-r.top-m.thumbH/2)/Math.max(1,m.range)));
  m.s.scrollTop=ratio*m.max}
 thumb.addEventListener('pointerdown',e=>{const m=metrics();if(!m)return;
  dragging=true;startY=e.clientY;startTop=m.s.scrollTop;
  thumb.setPointerCapture(e.pointerId);rail.classList.add('drag');e.preventDefault()});
 thumb.addEventListener('pointermove',e=>{if(!dragging)return;const m=metrics();if(!m||m.range<=0)return;
  m.s.scrollTop=startTop+(e.clientY-startY)/m.range*m.max});
 const end=()=>{dragging=false;rail.classList.remove('drag')};
 thumb.addEventListener('pointerup',end);thumb.addEventListener('pointercancel',end);
 rail.addEventListener('pointerdown',e=>{if(e.target===thumb)return;jump(e.clientY)});
 let raf=0;const soon=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;update()})};
 const s0=scroller();if(s0)s0.addEventListener('scroll',soon,{passive:true});
 addEventListener('resize',soon);
 new MutationObserver(soon).observe(document.querySelector('main')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']});
 update();setTimeout(update,350);setTimeout(update,1200);
})();
document.addEventListener('click',e=>{if(e.target.closest('.sea,.chip,.qpick,.tpl,.modal,.scrollrail,#readdeep'))return;const g=e.target.closest('[data-go]');if(g)go(g.dataset.go);const s=e.target.closest('[data-step]');if(s&&s.classList.contains('done'))go(s.dataset.step)});
$('how').onclick=()=>{$('howbox').style.display=$('howbox').style.display==='none'?'block':'none'};
$('resumeBtn').onclick=()=>{if(resumePage)go(resumePage)};
$('cats').innerHTML=CATS.map(c=>'<button class="chip" data-c="'+c+'"><img src="'+ART(CATIMG[c])+'" alt="'+CATALT[c]+'" loading="lazy" decoding="async" style="object-position:center '+CATPOS[c]+'%"><span>'+c+'</span></button>').join('');

/* 問話範本：依所選分類給可直接套用的主述例句，點選帶入主述欄再改 */
const TPLGEN=['我正面臨一個重要的決定，心裡還拿不定主意，可以怎麼面對？','我正面臨工作與家庭失衡，可以怎麼面對？','如果想轉換工作，目前適合嗎？可以怎麼開始？'];
const TPLS={
'工作發展':['如果想轉換工作，目前適合嗎？可以怎麼開始？','主管交付了新的任務，我還沒有把握，可以怎麼準備？','在現在的工作待了很多年，感覺停滯了，下一步可以往哪裡走？'],
'就業方向':['我正在找工作，方向還不確定，可以怎麼選擇？','手邊有兩個工作機會，我該怎麼評估哪一個適合我？','離開職場一段時間了，想重新開始，可以怎麼跨出第一步？'],
'職場人際':['我和主管的溝通一直卡住，可以怎麼面對？','和同事合作常常有摩擦，我可以怎麼調整？','剛加入新團隊，還不太適應，可以怎麼慢慢融入？'],
'創業與副業':['我想創業，但還不確定時機，可以怎麼評估與開始？','想發展副業，又怕影響正職，可以怎麼平衡？','自己的小店經營遇到瓶頸，下一步可以怎麼走？'],
'學習進修':['我想進修充實自己，但不知道選什麼，可以怎麼開始？','想學 AI 用在工作上，不知道從哪裡開始，可以怎麼安排？','想考證照，又擔心和工作時間衝突，可以怎麼規劃？'],
'家庭關係':['照顧父母和工作兩頭拉扯，我可以怎麼面對？','和孩子的溝通常常卡住，我可以怎麼靠近他？','家人的期待和我自己的想法不同，我可以怎麼拿捏？'],
'婚姻感情':['和伴侶的溝通越來越少，我可以怎麼重新靠近？','考慮結婚，心裡有些猶豫，我可以怎麼看清楚？','這段感情走到十字路口，我可以怎麼面對？'],
'財務規劃':['收入和支出一直失衡，我可以怎麼整理？','想開始存退休金，但不知道怎麼著手，可以怎麼規劃？','買房的壓力很大，我可以怎麼評估自己的負擔？'],
'身心平衡':['工作和家庭失衡，身心都很疲憊，我可以怎麼調整？','最近壓力大、睡不好，我可以怎麼找回自己的節奏？','我總是撐著不敢休息，可以怎麼學會放鬆？'],
'人生方向':['走到人生下半場，我想找新的方向，可以怎麼開始？','對現在的生活提不起勁，下一步可以往哪裡走？','想改變現況，又怕來不及，我可以怎麼跨出第一步？'],
'其他':['心裡有一件事一直放不下，我可以怎麼看清楚？','我正面臨一個重要的決定，可以怎麼面對？','想改變現在的處境，但不知道從哪裡開始，可以怎麼走？']};
function renderTpl(){const box=$('tpls');if(!box)return;const list=TPLS[st.cat]||TPLGEN;
 $('tplnote').textContent=st.cat?('「'+st.cat+'」可以這樣說，點一句帶進上面的欄位，再改成你的話：'):'先選上面的分類，這裡會換成那一類的說法；也可以先點一句通用的：';
 box.innerHTML=list.map(t=>'<button type="button" class="tpl'+(t===$('q').value.trim()?' on':'')+'" data-t="'+t+'">'+t+'</button>').join('')}
$('tpls').onclick=e=>{const b=e.target.closest('.tpl');if(!b)return;const cur=$('q').value.trim();
 const all=[...Object.values(TPLS).flat(),...TPLGEN];
 if(cur&&cur!==b.dataset.t&&!all.includes(cur)&&b.dataset.armed!=='1'){document.querySelectorAll('.tpl').forEach(x=>delete x.dataset.armed);b.dataset.armed='1';b.textContent='再點一次，用這句取代目前寫的文字';return}
 $('q').value=b.dataset.t;st.q=b.dataset.t;dirty=true;$('askerr').textContent='';renderTpl();updateAskBtn();saveState();$('q').focus();$('q').scrollIntoView({behavior:'smooth',block:'center'})};
renderTpl();
function applyAskStage(){$('askStageCat').hidden=askStage!==0;$('askStageWrite').hidden=askStage!==1;
 document.querySelectorAll('#askSteps span').forEach(x=>x.classList.toggle('on',+x.dataset.s===askStage));
 $('askBack').textContent=askStage?'← 換個方向':'回首頁';
 $('askPicked').innerHTML=st.cat?'方向：<b>'+catName()+'</b>'+prepNote():' ';updateAskBtn();if(curPage==='ask')updateProgress()}
function updateAskBtn(){const b=$('toDraw');if(!b)return;
 if(askStage===0){const ok=!!st.cat&&(st.cat!=='其他'||$('other').value.trim());b.disabled=!ok;b.textContent=st.cat==='其他'&&!$('other').value.trim()?'把類別寫下來，再往下走':(st.cat?'下一步：寫下心事 →':'先選一個方向')}
 else{b.disabled=false;b.textContent='寫好了，下一步：畫出此刻 →'}}
function askAdvance(){if(askStage!==0)return;askStage=1;applyAskStage();saveState();scrollToEl($('askStageWrite'));setTimeout(()=>{try{$('q').focus({preventScroll:true})}catch(e){}},450)}
$('askBack').onclick=()=>{clearTimeout(askTimer);if(askStage){askStage=0;applyAskStage();saveState();scrollTopNow()}else go('home')};
$('cats').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;st.cat=b.dataset.c;dirty=true;document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b));$('other').style.display=st.cat==='其他'?'block':'none';$('askerr').textContent='';renderTpl();updateAskBtn();saveState();clearTimeout(askTimer);if(st.cat!=='其他')askTimer=setTimeout(askAdvance,420);else setTimeout(()=>$('other').focus(),60)};
['code','other','q'].forEach(k=>$(k).oninput=()=>{$('askerr').textContent='';dirty=true;updateAskBtn();if(k==='q')document.querySelectorAll('.tpl').forEach(b=>b.classList.toggle('on',b.dataset.t===$('q').value.trim()));saveState()});
$('other').addEventListener('keydown',e=>{if(e.key==='Enter'&&$('other').value.trim()){e.preventDefault();askAdvance()}});
$('toDraw').onclick=()=>{st.other=$('other').value.trim();
 if(askStage===0){if(!st.cat)return $('askerr').textContent='先選一個最靠近的方向就好';if(st.cat==='其他'&&!st.other)return $('askerr').textContent='把這個類別寫下來吧';return askAdvance()}
 AIC={};st.code=$('code').value.trim();st.q=$('q').value.trim();
 if(!st.q){$('askerr').textContent='把心裡的話寫下來，我們再慢慢往下走';$('q').focus();return}drawActive=LAY.findIndex(l=>!st.sea[l.k]);if(drawActive<0)drawActive=0;go('draw')};
const catName=()=>st.cat==='其他'?st.other:st.cat;
const lines=()=>linesOf(st.sea);
const ben=()=>lines().join('');const bian=()=>changed(ben(),st.mv);
const hu=nuclear;
function sym(a){return '<span class="sym">'+[a[1],a[0]].map(v=>'<i>'+(v?'<u></u>':'<u></u><u></u>')+'</i>').join('')+'</span>'}
function hexHTML(l,mv,nk){let h='';for(let i=5;i>=0;i--){const v=l[i];h+='<div class="row'+(v===null?' empty':'')+(mv&&mv.has(i)?' mv':'')+(nk&&nk===PL[i]?' new':'')+'">'+((v===null||v===1||v==='1')?'<u></u>':'<u></u><u></u>')+'</div>'}return h}
function drawPage(){$('qtag').textContent=(st.code||'個案')+' ・ '+catName();$('qtext').textContent=st.q;const nx=LAY.findIndex(l=>!st.sea[l.k]);drawActive=nx<0?-1:(LAY[drawActive]&&!st.sea[LAY[drawActive].k]?drawActive:nx);
 const qs=QS[CQ[st.cat]||'gen'];
 $('layers').innerHTML=LAY.map((l,i)=>'<div class="panel layer" data-k="'+l.k+'"><img class="layimg" src="'+ART(LAYIMG[l.k])+'" alt="" loading="lazy"><div class="laybody"><div class="lh"><b>'+(i+1)+'．'+l.k+'</b><span>'+l.t+'</span></div><p class="lq">'+qs[l.k]+'</p><div class="seasons">'+Object.keys(S).map(s=>'<button class="sea" data-s="'+s+'"><img src="'+ART(SEAIMG[l.k+s])+'" alt="" loading="lazy">'+sym(S[s])+'<span>'+s+'</span><small>'+SEADESC[l.k][s]+'</small></button>').join('')+'</div></div></div>').join('');
 renderDraw()}
$('drawSummary').onclick=e=>{const b=e.target.closest('[data-layer]');if(!b)return;clearTimeout(drawTimer);drawActive=+b.dataset.layer;renderDraw();saveState();scrollToEl($('layers'))};
$('layers').onclick=e=>{const b=e.target.closest('.sea');if(!b)return;const k=b.closest('.layer').dataset.k;const wasComplete=seaComplete();st.sea[k]=b.dataset.s;st.mv.clear();st.awSel.clear();st.deepQ='';st.deepThread=[];awIdx=0;AIC={};$('readdeep').innerHTML='';$('drawerr').textContent='';
 const nx=LAY.findIndex(l=>!st.sea[l.k]);
 if(nx>=0){drawActive=nx;renderDraw(k);saveState();setTimeout(()=>scrollToEl($('layers')),60)}
 else{drawActive=-1;renderDraw(k);saveState();if(!wasComplete){clearTimeout(drawTimer);drawTimer=setTimeout(()=>{if(curPage==='draw'&&seaComplete())go('ben')},1500)}}};
function renderDraw(nk){document.querySelectorAll('#layers .layer').forEach((d,di)=>{d.querySelectorAll('.sea').forEach(b=>b.classList.toggle('on',st.sea[d.dataset.k]===b.dataset.s));d.hidden=di!==drawActive;d.classList.toggle('cur',di===drawActive)});
 $('drawSummary').innerHTML=LAY.map((l,li)=>'<button type="button" class="dsum'+(st.sea[l.k]?' done':'')+(li===drawActive?' cur':'')+'" data-layer="'+li+'"><span>'+(li+1)+'．'+l.k+'</span><b>'+(st.sea[l.k]||'還沒選')+'</b>'+(st.sea[l.k]?'<small>點我可改</small>':'')+'</button>').join('');
 const complete=seaComplete(),tb=$('toBen');tb.disabled=!complete;tb.textContent=complete?'陪我看這一卦 →':'選好三層，卦就會浮現';if(curPage==='draw')updateProgress();
 const l=lines();$('hex').innerHTML=hexHTML(l,null,nk);
 if(l.every(v=>v!==null)){const p=l.join(''),g=G[p];$('gname').textContent=g.n+' '+g.name;$('gmeta').innerHTML='上卦 '+g.up+'　下卦 '+g.lo+'<br>互卦 '+G[hu(p)].n+' '+G[hu(p)].name;const da=$('drawArt');da.src=ART(g.n);da.alt=g.n+' '+g.name+' 插畫卡';$('drawBadge').innerHTML=badgeHTML(p);$('drawArtWrap').hidden=false}
 else{$('gname').textContent='　';$('gmeta').textContent='還差 '+l.filter(v=>v===null).length/2+' 層，慢慢選';$('drawArtWrap').hidden=true}}
$('toBen').onclick=()=>{clearTimeout(drawTimer);if(lines().some(v=>v===null))return $('drawerr').textContent='還差一層，慢慢來，選好我們再看';awIdx=0;go('ben')};
function mini(p,mv){return '<span class="mini">'+[5,4,3,2,1,0].map(i=>'<i'+(mv&&mv.has(i)?' class="mv"':'')+'>'+(p[i]=='1'?'<u></u>':'<u></u><u></u>')+'</i>').join('')+'</span>'}
function badgeHTML(p,mv){return '<div class="gbadge" aria-hidden="true">'+mini(p,mv)+'</div>'}
function cardHTML(p,mv,ask){const g=G[p];const art='<div class="art"><img loading="eager" decoding="async" onerror="if(!this.dataset.r){this.dataset.r=1;var u=this.src;this.removeAttribute(&quot;src&quot;);setTimeout(()=>{this.src=u},400)}" src="'+ART(g.n)+'" alt="'+g.n+' '+g.name+' 插畫卡">'+badgeHTML(p,mv)+'</div>';return '<div class="card">'+art+(ask?'<div class="cq"><small>陪你想一想</small>'+g.ask+'</div>':'')+'</div>'}
function foryou(role,p){const g=Object.assign({},G[p]);g.core=g.core.replace(/[。．]$/,'');const q='「'+st.q+'」';
 if(role==='ben')return '就你問的'+q+'來看，你現在的處境是：'+g.core+'。這一卦提醒你：'+g.zj;
 if(role==='hu')return '從現在走到結果的過程中，'+q+'的關鍵在於：'+g.core+'。過程中可以這樣做：'+g.zj;
 return '如果順著你覺察到的轉變走下去，'+q+'可能會走向：'+g.core+'。到那時要記得：'+g.zj}
// 專家解讀三段分工：解卦 1 現在的狀態（st）／2 你做事的樣子（tr）／3 可以這樣走（ac），
// 第三步不呈現、覺察頁不重複；每段只出現一次。
function bookPart(g,part){const M={st:['現在的狀態　<small style="color:var(--muted);font-weight:normal">'+g.bt+'</small>',g.st],tr:['你做事的樣子',g.tr],ac:['可以這樣走',g.ac]};const m=M[part];return '<div class="book bookone"><h4>'+m[0]+'</h4>'+m[1].map(x=>'<p>'+x+'</p>').join('')+'</div>'}
function guaHTML(role,p,mv,opts){opts=opts||{};const g=G[p],
 R={ben:'本卦・現在的處境',hu:'2　互卦・過程的關鍵',bian:'3　變卦・未來的行動方案'},
 ST={ben:'現在的處境',hu:'過程的關鍵',bian:'未來的行動方案'},
 LB={ben:['你現在的處境','轉機，可能在這裡'],hu:['過程中會遇到的','要注意的事項'],bian:['轉變之後的走向','行動時，記得']}[role];
 return '<div class="gua '+role+'"><div class="ghead"><span class="role">'+(opts.label||R[role])+'</span><b>'+g.n+'　'+g.name+'</b><span>上卦 '+g.up+'　下卦 '+g.lo+'　｜　'+g.theme+'</span></div>'+
  '<div class="lay">'+cardHTML(p,mv,opts.ask)+'<div class="rightcol">'+
  '<div class="info"><div class="hexstate"><div class="hexlines" aria-hidden="true">'+hexHTML(p.split(''),mv)+'</div><div class="hexmeta"><b>'+ST[role]+'</b><span>上卦 '+g.up+'　下卦 '+g.lo+(mv&&mv.size?'　｜　紅色是正在轉動的位置':'')+'</span></div></div>'+
  '<div class="blk"><div class="k">這一卦的意思</div><div class="v">'+g.yi+'</div></div>'+
  '<div class="blk core"><div class="k">'+LB[0]+'</div><div class="v">'+g.core+'</div></div>'+
  '<div class="blk turn"><div class="k">'+LB[1]+'</div><div class="v">'+g.zj+'</div></div>'+
  '</div>'+aiBox(opts.aiKey||role,opts.aiId)+'</div></div>'+
  (opts.expert?'<div class="sec expertsec"><div class="sec-h">專家解讀</div>'+(role==='ben'?'<p class="gentle" style="margin:0 0 10px">先看個案現在站在哪裡——這一段只談現在的狀態。</p>':'')+bookPart(g,opts.expert)+'</div>':'')+
  '<div class="sec origwrap"><div class="sec-h">《易經》原文與白話，左右對照慢慢看</div>'+origHTML(p,role==='hu'?null:mv)+'</div></div>'}
function benPage(){$('benbox').innerHTML=guaHTML('ben',ben(),null,{ask:true});runAI('ben');[hu(ben()),bian()].forEach(x=>{const im=new Image();im.src=ART(G[x].n)})}
const AWSEQ=[3,2,1,0,5,4];
/* 覺察點選精確到句：天地人每層兩句，哪一句打中就點哪一句；
   任一句被點選，該爻即為變爻；解卦引用打中的句子。 */
const awSentence=(i,n)=>sentenceAt(ben(),i,n);
const awPicked=i=>pickedAt(st.awSel,i);
const awPickedText=()=>pickedText(ben(),st.mv,st.awSel);
function awNextLabel(){if(awIdx>=6)return'好，一起解卦 →';const i=AWSEQ[awIdx],sel=awPicked(i).length>0;
 return awIdx===5?(sel?'選好了，看整理 →':'看完了，整理一下 →'):(sel?'選好了，下一句 →':'下一句 →')}
function awPage(){const p=ben(),q=bian(),gq=G[q];{const im=new Image();im.src=ART(gq.n)}
$('p-aware').classList.toggle('awdone-mode',awIdx>=6);
 if(awIdx>=6){prefetchAI(['benread','hu','bian']);$('awbox').innerHTML='<div class="awdonewrap"><div class="awdonetop"><div class="panel awdone"><div class="sec-h">六句都走完了</div>'
  +(st.mv.size?'<p class="gentle">你點選的位置：</p>'+[...st.mv].sort().map(i=>'<p class="awpick"><b>'+POS[i]+'爻・'+PL[i]+'層</b>（'+PM[i]+'）：'+G[p].yao[i][3]+(G[p].yao[i][4]?' '+G[p].yao[i][4]:'')+awPicked(i).map(n=>'<span class="awhit">打中的那一句：「'+awSentence(i,n)+'」</span>').join('')+'</p>').join('')
   :'<p class="gentle">這次沒有點選——都不點也沒關係，那也是一種狀態，處境相對安穩。</p>')
  +'<p class="stagehint">想再看某一句，按底部「上一句」慢慢回去就好。</p></div>'
+'<figure class="awcard"><div class="art"><img loading="eager" decoding="async" onerror="if(!this.dataset.r){this.dataset.r=1;var u=this.src;this.removeAttribute(&quot;src&quot;);setTimeout(()=>{this.src=u},400)}" src="'+ART(gq.n)+'" alt="'+gq.n+' '+gq.name+' 插畫卡">'+badgeHTML(q,st.mv.size?st.mv:null)+'</div><figcaption><span>'+(st.mv.size?'變卦':'本卦')+'</span><b>'+gq.n+'　'+gq.name+'</b><small>上卦 '+gq.up+'　下卦 '+gq.lo+'</small></figcaption></figure></div>'
+'<div class="panel awmeaning"><div class="sec-h">'+(st.mv.size?'變卦在說什麼':'這一卦在說什麼')+'</div>'
+'<div class="blk"><div class="k">這一卦的意思</div><div class="v">'+gq.yi+'</div></div>'
+'<div class="blk core"><div class="k">'+(st.mv.size?'轉變之後的走向':'現在的走向')+'</div><div class="v">'+gq.core+'</div></div>'
+'<div class="blk turn"><div class="k">'+(st.mv.size?'行動時，記得':'可以這樣走')+'</div><div class="v">'+gq.zj+'</div></div>'
+'<p class="stagehint" style="margin:14px 0 0">下一步「一起解卦」會依序整理這局卦的結果：本卦現在的處境、互卦過程的關鍵、變卦未來的行動方案，再結合諮詢師建議。</p></div></div>'}
 else{const i=AWSEQ[awIdx],li=LAY.findIndex(l=>l.pos.includes(i)),l=LAY[li],tri=i<3?p.slice(0,3):p.slice(3),w=i%3,card=A[tri],items=ITEM[w];
  $('awbox').innerHTML='<div class="awprog" aria-hidden="true">'+AWSEQ.map((_,j)=>'<i class="'+(j<awIdx?'done':j===awIdx?'on':'')+'"></i>').join('')+'</div>'
  +'<div class="panel layer awlayer"><img class="layimg" src="'+ART(LAYIMG[l.k])+'" alt="" loading="lazy"><div class="laybody">'
  +'<div class="lh"><b>'+(li+1)+'．'+l.k+'</b><span>'+l.t+'</span></div>'
  +'<div class="aw awsingle'+(st.mv.has(i)?' mv':'')+'" data-i="'+i+'"><div class="pos">'+POS[i]+'爻<div class="ln">'+(p[i]=='1'?'<u></u>':'<u></u><u></u>')+'</div><small>第 '+(awIdx+1)+' 句／共 6 句</small></div><div>'
  +items.map(n=>{const on=st.awSel.has(i+'-'+n);return '<button type="button" class="qa qpick'+(on?' on':'')+'" data-n="'+n+'" aria-pressed="'+on+'"><span class="qmark" aria-hidden="true">'+(on?'✓':'')+'</span><span>'+card.items[n]+'</span><small>'+(on?'就是這一句打中我（再點一次取消）':'這句打中我了，點我選它')+'</small></button>'}).join('')
  +'</div></div>'
  +'</div></div>'}
 $('awBack').textContent=awIdx>0?'← 上一句':'回上一步';
 $('awNext').textContent=awNextLabel();
 renderAw();if(curPage==='aware')updateProgress()}
function awAdvance(){clearTimeout(awTimer);if(awIdx<6){awIdx++;awPage();saveState();scrollTopNow()}}
$('awNext').onclick=()=>{if(awIdx>=6){st.tab='ben';readReached=0;go('read')}else awAdvance()};
$('awBack').onclick=()=>{clearTimeout(awTimer);if(awIdx>0){awIdx--;awPage();saveState();scrollTopNow()}else go('ben')};
$('awbox').onclick=e=>{const b=e.target.closest('.qpick');if(!b)return;const i=+b.closest('.aw').dataset.i,key=i+'-'+b.dataset.n;
 st.awSel.has(key)?st.awSel.delete(key):st.awSel.add(key);
 awPicked(i).length?st.mv.add(i):st.mv.delete(i);
 delete AIC.bian;delete AIC.deep;delete AIC.ben;delete AIC.benread;delete AIC.hu;st.deepThread=[];const rd=$('readdeep');if(rd)rd.innerHTML='';
 const on=st.awSel.has(key);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
 b.querySelector('.qmark').textContent=on?'✓':'';b.querySelector('small').textContent=on?'就是這一句打中我（再點一次取消）':'這句打中我了，點我選它';
 b.closest('.aw').classList.toggle('mv',st.mv.has(i));$('awNext').textContent=awNextLabel();renderAw();saveState()};
function renderAw(){const p=ben(),q=bian();$('hex2').innerHTML=hexHTML(p.split(''),st.mv);
 $('gname2').textContent=G[p].n+' '+G[p].name;$('gmeta2').innerHTML=st.mv.size?'變爻 '+[...st.mv].sort().map(i=>POS[i]).join('、')+'<br>→ 變卦 '+G[q].n+' '+G[q].name:'還沒有點選——都不點也沒關係，那也是一種狀態';const aa=$('awArt'),ap=st.mv.size?q:p,ag=G[ap];aa.src=ART(ag.n);aa.alt=ag.n+' '+ag.name+' 插畫卡';$('awBadge').innerHTML=badgeHTML(ap,st.mv.size?st.mv:null);$('awArtWrap').hidden=false}
function cmpHTML(){const p=ben(),q=bian();if(!st.mv.size)return '';
  return '<div class="panel"><p class="gentle" style="margin:0">有些位置，正在悄悄轉動。</p><details class="fold"><summary>看看每個位置怎麼變</summary><div class="foldbody"><div class="focus">這次的重點：'+focusOf(st.mv.size)+'</div>'+[...st.mv].sort().map(i=>{const a=G[p].yao[i],b=G[q].yao[i],up=p[i]=='1';
 return '<div style="margin-top:14px"><span class="pill">'+POS[i]+'爻・'+PL[i]+'層</span><span style="font-size:14px;color:var(--muted)">這個位置在說：'+PM[i]+'</span>'+
 '<div class="cmp"><div class="c"><small style="color:var(--muted)">原來・'+G[p].name+'</small><br><b>'+a[0]+'　'+a[1]+'</b><br>'+a[2]+'</div><div class="ar">→</div><div class="c"><small style="color:var(--muted)">慢慢轉向・'+G[q].name+'</small><br><b>'+b[0]+'　'+b[1]+'</b><br>'+b[2]+'</div></div>'+
 awPicked(i).map(n=>'<div class="awhit">打中個案的那一句：「'+awSentence(i,n)+'」</div>').join('')+
 '<div style="font-size:14px;line-height:1.8"><b style="color:var(--navy)">這個轉變在說什麼：</b>'+(up?'從主動往外衝，慢慢收回來、等一等；':'從默默累積、等待，慢慢變成可以行動；')+'落在「'+PL[i]+'」層，代表'+({天:'順著大環境走，不要硬扭。',人:'關鍵在你自己的狀態和選擇。',地:'轉變會發生在你身邊的環境和關係裡。'})[PL[i]]+'<br><b style="color:var(--navy)">陪你留意：</b>'+(a[4]||a[3])+'</div></div>'}).join('')+'</div></details></div>'}
function readPage(){const ti=['ben','hu','bian'].indexOf(st.tab);if(ti>readReached)readReached=ti;document.querySelectorAll('#tabs button').forEach((b,bi)=>{b.classList.toggle('on',b.dataset.t===st.tab);b.classList.toggle('done',bi<ti);b.disabled=bi>readReached;b.setAttribute('aria-current',b.dataset.t===st.tab?'step':'false')});
 const p=ben();let h='';
 if(st.tab==='ben')h=guaHTML('ben',p,st.mv,{label:'1　本卦・現在的處境',expert:'st',aiId:'ben-read',aiKey:'benread'});
 if(st.tab==='hu')h=guaHTML('hu',hu(p),null,{expert:'tr'});
 if(st.tab==='bian')h=(st.mv.size?cmpHTML():'<div class="panel"><p class="gentle" style="margin:0">這次沒有明顯的轉動——現在相對安穩。我們就照專家解讀的建議，陪你把下一步走穩。</p></div>')+guaHTML('bian',bian(),st.mv,{expert:'ac'});
 $('readbox').innerHTML=h;prefetchAI(['benread','hu','bian']);runAI(st.tab==='ben'?'benread':st.tab,false,st.tab==='ben'?'ben-read':st.tab);
 const nx=$('readNext'),en=$('readEnd');
 if(st.tab==='ben'){nx.style.display='';nx.textContent='下一步：互卦・過程的關鍵 →';en.style.display='none'}
 else if(st.tab==='hu'){nx.style.display='';nx.textContent='下一步：變卦・未來的行動方案 →';en.style.display='none'}
 else{nx.style.display='none';en.style.display='flex'}$('readBack').textContent=st.tab==='ben'?'回上一步':'← 上一段';if(curPage==='read')updateProgress()}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;st.tab=b.dataset.t;readPage();scrollTopNow();saveState()};
$('readBack').onclick=()=>{if(st.tab==='bian')st.tab='hu';else if(st.tab==='hu')st.tab='ben';else return go('aware');readPage();scrollTopNow();saveState()};
$('readNext').onclick=()=>{st.tab=st.tab==='ben'?'hu':'bian';readPage();scrollTopNow();saveState()};
/* 我的準備：依問事範疇整理，存這台裝置；日後同範疇自動出現，
   AI 再答時參考已準備（善用）與未準備（提醒先補）。 */
const PREPK='yjrs-prep-v1';
function prepAll(){try{const r=JSON.parse(localStorage.getItem(PREPK)||'{}');return r&&typeof r==='object'?r:{}}catch(e){return{}}}
function prepList(){const r=window.YJ_CASE.prep(catName());return Array.isArray(r)?r.filter(x=>x&&typeof x.t==='string'&&x.t.trim()).map(x=>({t:x.t,done:!!x.done})):[]}
function prepSave(list){window.YJ_CASE.setPrep(catName(),list)}
function prepNote(){if(!st.cat)return'';const l=prepList();if(!l.length)return'';
 return '<span class="prepnote">我的準備（'+catName()+'）：已準備 '+l.filter(x=>x.done).length+'／'+l.length+'，深入解讀時會一起參考</span>'}
window.YJ_PREP={list:()=>prepList(),save:a=>prepSave(a),render:()=>renderPrep(),cat:()=>catName()};function esc(t){return t.replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))}
function renderPrep(){const box=$('prepbox');if(!box)return;const l=prepList();
 box.innerHTML='<div class="sec-h" style="margin-top:18px">我的準備・'+esc(catName())+'</div>'
 +'<p class="gentle" style="margin:0 0 10px">依這位個案的這個範疇整理要準備的事，勾起來的算已準備。同一位個案（相同代號）日後同範疇再來，這份清單會自動出現，解讀時也會參考已準備與未準備。</p>'
 +(l.length?'<ul class="preplist">'+l.map((x,i)=>'<li class="'+(x.done?'done':'')+'"><label><input type="checkbox" aria-label="'+esc(x.t)+' 已準備" data-prep="'+i+'"'+(x.done?' checked':'')+'><span>'+esc(x.t)+'</span><small>'+(x.done?'已準備':'未準備')+'</small></label><button type="button" class="prepdel" data-del="'+i+'" aria-label="刪除這一項準備">×</button></li>').join('')+'</ul>'
  :'<p class="stagehint">這個範疇還沒有準備清單，在下面加第一項吧。</p>')
 +'<div class="prepadd"><input class="t" id="prepIn" aria-label="新增一項準備" placeholder="例如：整理好作品集、存三個月生活費"><button type="button" class="btn ghost sm" id="prepAdd">加入準備</button></div>';
 box.querySelectorAll('[data-prep]').forEach(c=>c.onchange=()=>{const a=prepList();a[+c.dataset.prep].done=c.checked;prepSave(a);delete AIC.deep;renderPrep()});
 box.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const a=prepList();a.splice(+b.dataset.del,1);prepSave(a);delete AIC.deep;renderPrep()});
 const add=()=>{const v=$('prepIn').value.trim();if(!v)return;const a=prepList();a.push({t:v,done:false});prepSave(a);delete AIC.deep;renderPrep();const n=$('prepIn');if(n)n.focus()};
 if(window.YJ_OLD_PREP)window.YJ_OLD_PREP(box);$('prepAdd').onclick=add;$('prepIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add()}})}
/* 同問題繼續追問：跳出對話式追問視窗，帶著卦象與前次解讀，
   在本卦（現在處境）・互卦（過程關鍵）・變卦（行動方案）原則下回應。 */
function deepHexHTML(){const p=ben(),h=hu(p),q=bian(),hit=awPickedText();
 return '<span><b>本卦</b> '+G[p].n+' '+G[p].name+'・現在的處境</span><span><b>互卦</b> '+G[h].n+' '+G[h].name+'・過程的關鍵</span>'
 +(st.mv.size?'<span><b>變卦</b> '+G[q].n+' '+G[q].name+'・未來的行動方案</span>':'<span><b>變卦</b> 無變爻，處境相對安穩</span>')
 }
function renderThread(){const t=$('deepThread');if(!t)return;
 t.innerHTML=st.deepThread.length?st.deepThread.map(x=>'<div class="msg me"><small>個案追問</small>'+esc(x.q)+'</div><div class="msg ai-msg"'+(x.a?'':' data-live="1"')+'><small>'+esc(CFG.name)+'回應</small>'+(x.a||x.p?fmt(x.a||x.p):'<span class="st">正在陪你整理…</span>')+'</div>').join('')
  :'<p class="stagehint" style="text-align:center;padding:14px 6px">個案想再問什麼，就在下面寫下來。'+esc(CFG.name)+'會帶著這一卦與前次解讀，在本卦、互卦、變卦的原則下回應。</p>';
 t.scrollTop=t.scrollHeight}
let deepBusy=false;
async function deepSend(){if(deepBusy)return;const q=$('deepQ').value.trim();
 if(!q){$('deeerr').textContent='先把個案再問的問題寫下來，我們再沿同一卦象深入';$('deepQ').focus();return}
 $('deeerr').textContent='';st.deepQ=q;const item={q,a:''},th=st.deepThread;th.push(item);
 $('deepQ').value='';renderThread();saveState();deepBusy=true;$('deepGo').disabled=true;
 try{const r=await interpret('deep',aiInput(),t=>{if(th===st.deepThread){item.p=t;renderThread()}});if(th!==st.deepThread){deepBusy=false;$('deepGo').disabled=false;return}item.a=r.text;delete item.p;AIC.deep=r.text}
 catch(e){if(th!==st.deepThread){deepBusy=false;$('deepGo').disabled=false;return}if(window.YJ_MANUAL){deepBusy=false;$('deepGo').disabled=false;st.deepThread.pop();$('deepQ').value=q;renderThread();const box=document.createElement('div');$('deepThread').appendChild(box);window.YJ_MANUAL(box,'',()=>deepSend(),e&&e.code==='no_ai'?null:e);return}item.a='解讀暫時沒寫出來，請稍後再送出一次，會沿同一卦象重新回應。'}
 deepBusy=false;$('deepGo').disabled=false;renderThread();saveState()}
$('deepBtn').onclick=()=>{$('deepHex').innerHTML=deepHexHTML();renderPrep();renderThread();
 $('deepModal').classList.add('on');setTimeout(()=>$('deepQ').focus(),120)};
$('deepClose').onclick=()=>$('deepModal').classList.remove('on');
$('deepModal').onclick=e=>{if(e.target.id==='deepModal')$('deepModal').classList.remove('on')};
$('deepGo').onclick=deepSend;
$('deepQ').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();deepSend()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('deepModal').classList.remove('on')});
window.YJ_FLOW={snapshot,saved:()=>{st.code=$('code').value.trim();applyAskStage();saveState(true)},reset:()=>{AIC={};st.sea={};st.mv.clear();st.awSel.clear();st.deepQ='';st.deepThread=[];st.code=$('code').value.trim();$('deepQ').value='';$('readdeep').innerHTML='';st.tab='ben';drawActive=0;awIdx=0;readReached=0;reached=0;resumePage='ask';go('ask');saveState(true)},restore:s=>{const j=JSON.stringify({...s,ts:Date.now()});[localStorage,sessionStorage].forEach(x=>{try{x.setItem(SSK,j)}catch(e){}});AIC={};restoreState()}};
$('newq').onclick=()=>{window.YJ_CASE.clearAnon();$('deepQ').value='';if(window.YJ_BG_SHOW)window.YJ_BG_SHOW();AIC={};st.sea={};st.mv.clear();st.awSel.clear();st.deepQ='';st.deepThread=[];st.tab='ben';askStage=0;drawActive=0;awIdx=0;readReached=0;st.cat='';document.querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));$('other').value='';$('other').style.display='none';renderTpl();$('readdeep').innerHTML='';st.q='';$('q').value='';reached=0;resumePage='ask';go('ask');saveState(true)};

/* ---------- 設定 ---------- */
const SK='yjrs-settings';let CFG={name:'輝哥',style:'溫暖陪伴',custom:'',ai:'auto'};
try{Object.assign(CFG,JSON.parse(localStorage.getItem(SK)||'{}'))}catch(e){}CFG.ai='auto';delete CFG.key;
function openCfg(){$('sName').value=CFG.name;document.querySelectorAll('[name=sty]').forEach(r=>r.checked=r.value===CFG.style);$('sCustom').value=CFG.custom;
 cfgVis();$('modal').classList.add('on')}
function cfgVis(){const sty=(document.querySelector('[name=sty]:checked')||{}).value,ai=(document.querySelector('[name=ai]:checked')||{}).value;
 $('sCustom').style.display=sty==='自訂'?'block':'none'}
$('modal').onchange=cfgVis;$('helpBtn').onclick=()=>$('help').classList.add('on');$('helpClose').onclick=$('helpClose2').onclick=()=>$('help').classList.remove('on');$('help').onclick=e=>{if(e.target.id==='help')$('help').classList.remove('on')};$('gear').onclick=openCfg;$('sCancel').onclick=()=>$('modal').classList.remove('on');
$('sSave').onclick=()=>{CFG.name=$('sName').value.trim()||'輝哥';CFG.style=(document.querySelector('[name=sty]:checked')||{}).value||'溫暖陪伴';CFG.custom=$('sCustom').value.trim();
 CFG.ai='auto';
 try{localStorage.setItem(SK,JSON.stringify(CFG))}catch(e){}$('modal').classList.remove('on');AIC={};const rp={draw:drawPage,ben:benPage,aware:awPage,read:readPage}[curPage];if(rp)rp()}
/* ---------- 原文 ---------- */
function otRow(h,orig,plain,cls){return '<div class="ot'+(cls?' '+cls:'')+'"><div class="ot-l"><div class="h">'+h+'・原文</div><div class="ot-t">'+orig+'</div></div><div class="ot-r"><div class="h">白話解釋</div><div class="ot-t">'+plain+'</div></div></div>'}
function origHTML(p,mv){const g=G[p];
 let a=otRow('卦辭','<b>'+g.gua+'</b>',g.bh);
 a+=otRow('彖傳','<b>'+g.tuan.replace('《彖》曰：','')+'</b>',g.tbh);
 a+=otRow('大象・卦象的啟示','<b>'+g.dx.replace('《象》曰：','')+'</b>',g.pl);
 let b='';
 for(let i=0;i<6;i++){const y=g.yao[i],m=mv&&mv.has(i);b+=otRow(y[0]+'・'+PL[i]+'層'+(m?'・本次變爻':''),'<b>'+y[1]+'</b>'+(y[2]?'<div class="x">'+y[2]+'</div>':''),y[3]+(y[4]?'<div class="x">提醒：'+y[4]+'</div>':''),m?'mv':'')}
 if(g.yong&&mv&&mv.size===6)b+=otRow(g.yong[0],'<b>'+g.yong[1]+'</b>',g.yong[3],'mv');
 return '<div class="origbody"><div class="origsec"><h4 class="orig-h">一、卦辭與彖傳</h4>'+a+'</div><div class="origsec"><h4 class="orig-h">二、六爻爻辭</h4>'+b+'</div></div>'}
/* ---------- AI ---------- */
let AIC={};const busy={};
function aiBox(k,idk){idk=idk||k;const t={ben:CFG.name+'陪你看・現在的處境',benread:CFG.name+'陪你看・本卦：現在的處境',hu:CFG.name+'陪你看・互卦：過程的關鍵',bian:CFG.name+'陪你看・變卦：未來的行動方案',deep:CFG.name+'繼續深入解讀'}[k];
 return '<div class="ai" id="ai-'+idk+'"><div class="hd"><b>'+t+'</b><span><span class="st" id="ais-'+idk+'"></span></span></div><div class="out" id="aio-'+idk+'">'+(AIC[k]?fmt(AIC[k]):'')+'</div></div>'}
function fmt(t){const e=t.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'})[c]).trim();return e.split(/\n+/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^【(.+?)】\s*(.*)$/);if(m)return '<h5>'+(m[1]==='諮詢師建議'?esc(CFG.name)+'建議':m[1])+'</h5>'+(m[2]?'<p>'+m[2]+'</p>':'');return '<p>'+x+'</p>'}).join('')}
/* 送給 AI 的內容：只交出個案狀態，提示詞由 interpret 那一端組（見 prompts.js） */
function aiInput(){return{cat:catName(),q:st.q,sea:{...st.sea},mv:[...st.mv].sort(),awSel:[...st.awSel].sort(),counselor:{name:CFG.name,style:CFG.style,custom:CFG.custom},
 background:window.YJ_BG?window.YJ_BG():'',prep:prepList(),question:st.deepQ,thread:st.deepThread.filter(x=>x.a).map(x=>({q:x.q,a:x.a})),
 previous:{benread:AIC.benread||AIC.ben||'',hu:AIC.hu||'',bian:AIC.bian||''}}}
const pending={};
function aiSig(k){return [k,catName(),st.q,(window.YJ_BG?window.YJ_BG():''),JSON.stringify(st.sea),[...st.mv].sort().join(','),[...st.awSel].sort().join(','),CFG.name,CFG.style,CFG.custom,k==='deep'?st.deepQ+'|'+st.deepThread.length:''].join('|')}
function aiCacheLoad(k){try{const r=JSON.parse(localStorage.getItem('yjrs-ai-v1')||'{}');const v=r[aiSig(k)];return typeof v==='string'&&v?v:null}catch(e){return null}}
function aiCacheSave(k,t){try{const r=JSON.parse(localStorage.getItem('yjrs-ai-v1')||'{}');r[aiSig(k)]=t;const ks=Object.keys(r);while(ks.length>24)delete r[ks.shift()];localStorage.setItem('yjrs-ai-v1',JSON.stringify(r))}catch(e){}}
/* 邊寫邊顯示：這一段正開著才畫；data-live 表示還沒寫完 */
function paintAI(k,t){const o=$('aio-'+(k==='benread'?'ben-read':k));if(!o||!t)return;o.dataset.live='1';o.innerHTML=fmt(t)}
function ensureAI(k,force){
 if(AIC[k]&&!force)return Promise.resolve(AIC[k]);
 if(!force){const c=aiCacheLoad(k);if(c){AIC[k]=c;return Promise.resolve(c)}}
 if(pending[k]&&!force)return pending[k];
 const sig=aiSig(k);
 const live=t=>{if(aiSig(k)===sig)paintAI(k,t)};
 const pr=(async()=>{const r=await interpret(k,aiInput(),live);if(aiSig(k)===sig){AIC[k]=r.text;aiCacheSave(k,r.text)}return r.text})();
 pending[k]=pr;
 pr.catch(()=>{}).finally(()=>{const o=$('aio-'+(k==='benread'?'ben-read':k));if(o)delete o.dataset.live;if(pending[k]===pr)delete pending[k]});
 return pr}
/* 預先生成：覺察走完就三段同時跑，進解卦時多半已寫好，不必一段等一段 */
function prefetchAI(ks){ks.forEach(k=>{ensureAI(k).catch(()=>{})})}
async function runAI(k,force,idk){idk=idk||k;const out=$('aio-'+idk),sts=$('ais-'+idk);if(!out)return;
 if(AIC[k]&&!force){out.innerHTML=fmt(AIC[k]);return}
 const sig=aiSig(k);if(sts)sts.textContent='正在陪你整理…';
 try{const t=await ensureAI(k,force);
  if($('aio-'+idk)&&aiSig(k)===sig)$('aio-'+idk).innerHTML=fmt(t);
  if($('ais-'+idk))$('ais-'+idk).textContent=''}
 catch(e){if(window.YJ_MANUAL&&e&&(e.code==='no_ai'||e.code==='no_key')){if($('ais-'+idk))$('ais-'+idk).textContent='';window.YJ_MANUAL($('aio-'+idk),'',()=>runAI(k,true,idk),e.code==='no_key'?e:null);return}if(!force){setTimeout(()=>runAI(k,true,idk),1500);return}
  if($('ais-'+idk))$('ais-'+idk).textContent='';
  if($('aio-'+idk)){if(window.YJ_MANUAL)window.YJ_MANUAL($('aio-'+idk),'',()=>runAI(k,true,idk),e);else $('aio-'+idk).innerHTML='<span class="st">解讀暫時沒寫出來，請稍後再回來這一頁，會自動重新呈現。</span>'}}}


/* ---------- 諮詢報告：預覽／下載（列印存 PDF）／Gmail・郵件寄出 ---------- */
function reportSecs(){const p=ben(),h=hu(p),q=bian();return[
 {role:'1　本卦・現在的處境',g:G[p],ai:AIC.benread||AIC.ben||'',expert:'st'},
 {role:'2　互卦・過程的關鍵',g:G[h],ai:AIC.hu||'',expert:'tr'},
 {role:'3　變卦・未來的行動方案',g:G[q],ai:AIC.bian||'',expert:'ac'}]}
function reportMeta(){const d=new Date();const ds=d.getFullYear()+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getDate()).padStart(2,'0');
 return{date:ds,code:st.code||'（未填代號）',cat:catName(),q:st.q,
 sea:LAY.map(l=>l.k+'＝'+st.sea[l.k]).join('、'),hit:awPickedText(),
 mv:st.mv.size?[...st.mv].sort().map(i=>POS[i]+'爻・'+PL[i]+'層').join('、'):'無變爻，處境相對安穩'}}
function reportFrag(imgSrc){const m=reportMeta();
 let h='<div class="rp"><div class="rp-cap">易 理 人 生 ・ 生 涯 諮 詢</div><h2 class="rp-title">諮詢報告</h2>'
 +'<table class="rp-meta"><tr><th>日期</th><td>'+esc(m.date)+'</td><th>個案代號</th><td>'+esc(m.code)+'</td></tr>'
 +'<tr><th>問事分類</th><td>'+esc(m.cat)+'</td><th>天・地・人</th><td>'+esc(m.sea)+'</td></tr>'
 +'<tr><th>主述</th><td colspan="3">'+esc(m.q)+'</td></tr>'
 +'<tr><th>轉動的位置</th><td colspan="3">'+esc(m.mv)+'</td></tr></table>';
 reportSecs().forEach(sec=>{const g=sec.g;
  h+='<section class="rp-sec"><h3>'+esc(sec.role)+'　'+g.n+' '+esc(g.name)+'</h3>'
  +'<div class="rp-top"><img class="rp-img" src="'+imgSrc(g.n)+'" alt="'+g.n+' '+esc(g.name)+' 插畫卡">'
  +'<div><p><b>這一卦的意思：</b>'+esc(g.yi)+'</p><p><b>處境核心：</b>'+esc(g.core)+'</p><p><b>提醒：</b>'+esc(g.zj)+'</p>'
  +'<p class="rp-orig">卦辭：'+esc(g.gua)+'（'+esc(g.bh)+'）<br>'+esc(g.dx)+'（'+esc(g.pl)+'）</p></div></div>'
  +(sec.ai?'<h4>'+esc(CFG.name)+'陪你看</h4><div class="rp-ai">'+fmt(sec.ai)+'</div>':'<p class="rp-note">這一段的解讀尚未生成，回到解卦頁看過後再開啟報告即可補上。</p>')
  +(window.YJ_REPORT_PART?window.YJ_REPORT_PART(AIC.report,sec.expert):'<h4>專家解讀</h4>'+bookPart(g,sec.expert))+'</section>'});
 if(st.deepThread.some(x=>x.a)){h+='<section class="rp-sec"><h3>同一個問題，繼續深入</h3>'
  +st.deepThread.filter(x=>x.a).map(x=>'<p><b>個案追問：</b>'+esc(x.q)+'</p><div class="rp-ai">'+fmt(x.a)+'</div>').join('')+'</section>'}
 h+='<p class="rp-foot">卦象是幫助覺察的鏡子，不是命運的定論；本報告僅供諮詢參考。諮詢師：'+esc(CFG.name)+'</p></div>';
 return h}
function reportText(){const m=reportMeta();let t='易理人生・生涯諮詢報告\n日期：'+m.date+'　個案代號：'+m.code+'\n問事分類：'+m.cat+'　天・地・人：'+m.sea+'\n主述：'+m.q+'\n轉動的位置：'+m.mv+'\n';
 reportSecs().forEach(sec=>{const g=sec.g;t+='\n【'+sec.role+'】'+g.n+' '+g.name+'\n'+(window.YJ_REPORT_TEXT?window.YJ_REPORT_TEXT(AIC.report,sec.expert):'')+'這一卦的意思：'+g.yi+'\n處境核心：'+g.core+'\n提醒：'+g.zj+'\n卦辭：'+g.gua+'（'+g.bh+'）\n'+(sec.ai?CFG.name+'陪你看：\n'+sec.ai.replace(/【諮詢師建議】/g,'【'+CFG.name+'建議】')+'\n':'')});
 if(st.deepThread.some(x=>x.a))t+='\n【同一個問題，繼續深入】\n'+st.deepThread.filter(x=>x.a).map(x=>'個案追問：'+x.q+'\n'+x.a).join('\n');
 return t+'\n卦象是幫助覺察的鏡子，不是命運的定論；本報告僅供諮詢參考。諮詢師：'+CFG.name}
const RP_CSS='.rp{font-family:"Noto Serif TC","Songti TC",serif;color:#2b2620;line-height:1.85}.rp-cap{letter-spacing:6px;color:#93301f;font-size:13px;font-weight:700}.rp-title{font-size:30px;margin:4px 0 14px;letter-spacing:4px}.rp-meta{width:100%;border-collapse:collapse;margin-bottom:8px;font-size:14.5px}.rp-meta th,.rp-meta td{border:1px solid #c4a878;padding:7px 10px;text-align:left;vertical-align:top}.rp-meta th{background:#f3e8cf;white-space:nowrap;width:92px}.rp-sec{margin-top:26px;border-top:2px solid #c4a878;padding-top:14px}.rp-sec h3{font-size:20px;margin:0 0 12px;letter-spacing:2px}.rp-sec h4{font-size:16px;color:#93301f;margin:16px 0 6px;letter-spacing:2px}.rp-top{display:grid;grid-template-columns:190px 1fr;gap:18px;align-items:start}.rp-img{width:190px;aspect-ratio:3/4;object-fit:cover;border-radius:12px;border:1px solid #b39b6d}.rp p{margin:0 0 8px}.rp-orig{color:#5d5040;font-size:14px}.rp-ai p{margin:0 0 8px}.rp-ai h5{font-size:15px;color:#8a5c14;margin:12px 0 3px}.rp .book{background:#fffaf0;border:1px solid #ddd0b4;border-radius:12px;padding:12px 15px}.rp .book h4{margin:0 0 5px;color:#3a3226;letter-spacing:1px}.rp .book p{margin:0 0 7px}.rp-note{color:#93301f}.rp-foot{margin-top:28px;color:#71634f;font-size:13.5px;border-top:1px dashed #c4a878;padding-top:10px}@media(max-width:560px){.rp-top{grid-template-columns:1fr}.rp-img{width:min(240px,80%)}}@media print{body{background:#fff}.rp-sec{break-inside:avoid}}';
async function imgDataURL(n){try{const r=await fetch(ART(n));const b=await r.blob();return await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=()=>res(ART(n));fr.readAsDataURL(b)})}catch(e){return ART(n)}}
async function downloadReport(btn){const o=btn.textContent;btn.disabled=true;btn.textContent='整理報告中…';
 try{const secs=reportSecs();const imgs={};await Promise.all(secs.map(async sec=>{imgs[sec.g.n]=await imgDataURL(sec.g.n)}));
  const m=reportMeta();const html='<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>易理人生諮詢報告</title><style>body{margin:0;background:#f6efe0;padding:28px 18px}.wrap{max-width:820px;margin:0 auto;background:#fffdf6;border:1px solid #c4a878;border-radius:16px;padding:30px 34px}'+RP_CSS+'</style></head><body><div class="wrap">'+reportFrag(n=>imgs[n]||ART(n))+'</div></body></html>';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  a.download='易理人生諮詢報告-'+(st.code||'個案')+'-'+m.date.replace(/\//g,'')+'.html';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);btn.textContent='已下載，開啟後可列印存 PDF'}
 catch(e){btn.textContent='下載失敗，請再試一次'}
 btn.disabled=false;setTimeout(()=>btn.textContent=o,2600)}
function mailReport(kind,to){const m=reportMeta();const su='易理人生諮詢報告・'+m.cat+'・'+m.date;
 let body=reportText();const LIM=5200;
 if(body.length>LIM)body=body.slice(0,LIM)+'\n……（內容較長，完整報告請見下載的報告檔，可列印存成 PDF 後附上寄出）';
 const u=kind==='gmail'
  ?'https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(to||'')+'&su='+encodeURIComponent(su)+'&body='+encodeURIComponent(body)
  :'mailto:'+encodeURIComponent(to||'')+'?subject='+encodeURIComponent(su)+'&body='+encodeURIComponent(body);
 window.open(u,'_blank')}
async function openReport(){let mo=$('reportModal');
 if(!mo){mo=document.createElement('div');mo.className='modal';mo.id='reportModal';mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-label','諮詢報告');
  mo.innerHTML='<div class="box reportwin"><div class="deephead"><div><b>諮詢報告</b><small>先預覽確認；下載報告檔開啟後可列印存成 PDF，也可用 Gmail 或郵件寄出文字版（完整版請附上下載的報告檔）。</small></div><button class="btn ghost sm" id="reportClose">關閉</button></div>'
  +'<div class="reporttools"><input class="t" id="reportTo" type="email" aria-label="收件人信箱（可留空）" placeholder="收件人信箱（可留空，寄出時再填）">'
  +'<div class="reportbtns"><button class="btn gold sm" id="reportDl">下載報告檔</button><button class="btn ghost sm" id="reportGmail">用 Gmail 寄出</button><button class="btn ghost sm" id="reportMail">用郵件寄出</button><button class="btn ghost sm" id="reportCopy">複製報告文字</button></div>'
  +'<div class="err" id="reportErr" role="alert"></div></div><div class="reportbody" id="reportBody"></div></div>';
  document.body.appendChild(mo);
  mo.onclick=e=>{if(e.target.id==='reportModal')mo.classList.remove('on')};
  $('reportClose').onclick=()=>mo.classList.remove('on');
  $('reportDl').onclick=e=>downloadReport(e.currentTarget);
  $('reportGmail').onclick=()=>mailReport('gmail',$('reportTo').value.trim());
  $('reportMail').onclick=()=>mailReport('mail',$('reportTo').value.trim());
  $('reportCopy').onclick=async e=>{const b=e.currentTarget,o=b.textContent;
   try{await navigator.clipboard.writeText(reportText());b.textContent='已複製'}catch(err){b.textContent='複製失敗'}
   setTimeout(()=>b.textContent=o,1800)}}
 mo.classList.add('on');
 const body=$('reportBody');body.innerHTML='<p class="gentle">正在整理三段解讀，稍等一下…</p>';
 await Promise.allSettled([ensureAI('benread'),ensureAI('hu'),ensureAI('bian'),ensureAI('report')]);
 body.innerHTML=reportFrag(n=>ART(n));body.scrollTop=0}
$('reportBtn').onclick=openReport;

let printOpened=[];addEventListener('beforeprint',()=>{printOpened=[...document.querySelectorAll('details:not([open])')];printOpened.forEach(d=>d.open=true)});
addEventListener('afterprint',()=>{printOpened.forEach(d=>d.open=false);printOpened=[]});
const U=new URLSearchParams(location.search);if(!U.get('demo'))restoreState();if(U.get('demo')){st.code='A023';st.cat='工作發展';st.q='如果我想要轉換工作，目前適合嗎？可以怎麼開始？';st.sea={人:'冬',地:'春',天:'夏'};st.mv=new Set([0,3]);reached=4;askStage=1;awIdx=6;readReached=2;go(U.get('demo'))}

window.runAI = runAI; window.go = go;
}
