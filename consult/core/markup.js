// 畫面骨架（HTML）
export const MARKUP = `
<div class="taiji" aria-hidden="true">
<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
<defs>
<radialGradient id="tjInk" cx="38%" cy="30%" r="85%"><stop offset="0%" stop-color="#7a6547"/><stop offset="55%" stop-color="#5a4830"/><stop offset="100%" stop-color="#42331f"/></radialGradient>
<radialGradient id="tjLight" cx="62%" cy="70%" r="85%"><stop offset="0%" stop-color="#ecd3a0"/><stop offset="55%" stop-color="#dbba7c"/><stop offset="100%" stop-color="#bd9450"/></radialGradient>
<filter id="tjWash" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter>
</defs>
<circle cx="200" cy="200" r="192" fill="none" stroke="#a5761f" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="260 90 420 60"/>
<circle cx="200" cy="200" r="176" fill="none" stroke="#2f7064" stroke-opacity=".28" stroke-width="1" stroke-dasharray="90 140 520 80"/>
<g opacity=".92">
<path d="M200,24 a176,176 0 0,1 0,352 a88,88 0 0,1 0,-176 a88,88 0 0,0 0,-176 Z" fill="url(#tjLight)"/>
<path d="M200,24 a176,176 0 0,0 0,352 a88,88 0 0,0 0,-176 a88,88 0 0,1 0,-176 Z" fill="url(#tjInk)"/>
</g>
<circle cx="200" cy="112" r="17" fill="#f9ecd2" opacity=".95"/>
<circle cx="200" cy="288" r="17" fill="#5a4830" opacity=".9"/>
<circle cx="200" cy="112" r="30" fill="none" stroke="#f9ecd2" stroke-opacity=".5"/>
<circle cx="200" cy="288" r="30" fill="none" stroke="#5a4830" stroke-opacity=".4"/>
</svg>
<svg class="echo" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
<circle cx="200" cy="200" r="190" fill="none" stroke="#2f7064" stroke-opacity=".4" stroke-dasharray="300 120 500 70"/>
<g opacity=".9">
<path d="M200,24 a176,176 0 0,1 0,352 a88,88 0 0,1 0,-176 a88,88 0 0,0 0,-176 Z" fill="url(#tjInk)"/>
<path d="M200,24 a176,176 0 0,0 0,352 a88,88 0 0,0 0,-176 a88,88 0 0,1 0,-176 Z" fill="url(#tjLight)"/>
</g>
<circle cx="200" cy="112" r="15" fill="#f9ecd2"/><circle cx="200" cy="288" r="15" fill="#5a4830"/>
</svg></div>
<div class="sky"><div class="grid"></div><div class="cloud" style="width:520px;height:220px;left:-120px;top:8%"></div><div class="cloud" style="width:420px;height:160px;right:8%;top:2%;opacity:.8"></div><div class="cloud" style="width:620px;height:240px;left:30%;bottom:6%;opacity:.7"></div></div>
<header><div class="brand"><svg class="taijilogo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fbf4e2" stroke="#b39b6d" stroke-width="2"/><path d="M50 8 a42 42 0 0 1 0 84 a21 21 0 0 1 0-42 a21 21 0 0 0 0-42 Z" fill="#c9a45c"/><path d="M50 8 a42 42 0 0 0 0 84 a21 21 0 0 0 0-42 a21 21 0 0 1 0-42 Z" fill="#3a3226"/><circle cx="50" cy="29" r="6" fill="#3a3226"/><circle cx="50" cy="71" r="6" fill="#c9a45c"/></svg><span class="logoword">易理人生</span><span class="logosub">生涯諮詢</span></div><div class="steps" id="steps"></div><div class="headtools"><button class="gear" id="helpBtn">？ 操作說明</button><button class="gear" id="gear">⚙ 設定</button></div><div class="progwrap" id="progwrap" hidden><div class="progmeta"><span id="proglabel"></span><span id="proghint"></span></div><div class="progbar" role="progressbar" aria-label="諮詢進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="progbar"><i id="progfill"></i></div></div></header>
<div class="modal" id="modal"><div class="box">
<h2>設定</h2><p class="sub">這些設定只留在這台裝置，不會傳出去。</p>
<label class="f">諮詢師名稱</label><input class="t" id="sName" placeholder="輝哥" aria-label="諮詢師名稱">
<label class="f">陪伴的口吻</label><div class="radio" id="sStyle">
<label><input type="radio" name="sty" value="溫暖陪伴">溫暖陪伴：先同理，再慢慢引導</label>
<label><input type="radio" name="sty" value="務實行動">務實行動：直接點出重點，給具體步驟</label>
<label><input type="radio" name="sty" value="教練提問">教練提問：多用提問，讓個案自己找答案</label>
<label><input type="radio" name="sty" value="自訂">自訂</label></div>
<textarea class="t" id="sCustom" aria-label="自訂建議風格" placeholder="例如：口吻像長輩，常用生活比喻，少用術語" style="display:none;margin-top:8px;min-height:70px"></textarea>
<div class="nav"><button class="btn ghost sm" id="sCancel">取消</button><button class="btn gold sm" id="sSave">儲存</button></div>
</div></div>
<div class="modal" id="help"><div class="box help" style="max-width:760px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="color:var(--navy);font-size:18px">操作說明</b><button class="btn ghost sm" id="helpClose">關閉</button></div><blockquote><p>本工具協助生涯諮詢師，依《易生涯》的步驟，和個案一起把處境畫成卦，再結合《易經》原文與 AI 解讀進行諮詢。<br>卦象是幫助覺察的鏡子，不是命運的定論；所有解讀僅供諮詢參考。</p></blockquote><hr><h2>一、開啟方式</h2><table><tr><th>方式</th><th>怎麼開</th><th>AI 解讀</th></tr><tr><td>直接開啟</td><td>點連結開啟即可，手機、平板、筆電都能用</td><td>解讀直接在這裡寫給你看，不需填金鑰、不用另外操作</td></tr></table><p>手機、平板、筆電都可以使用，畫面會自動調整。</p><hr><h2>二、第一次使用：設定（右上角「⚙ 設定」）</h2><ol><li><b>諮詢師名稱</b>：預設「輝哥」，改成你的稱呼後，全頁相關文字都會跟著變：陪你一起看、解讀標題（例如「王老師解讀」）、提示詞裡的諮詢師名。</li><li><b>陪伴的口吻</b>：</li></ol><p>   - 溫暖陪伴：先同理，再慢慢引導</p><p>   - 務實行動：直接點出重點，給具體步驟</p><p>   - 教練提問：多用提問，讓個案自己找答案</p><p>   - 自訂：自己寫，例如「口吻像長輩，常用生活比喻」</p><ol><li>按「儲存」。設定只存在這台裝置的瀏覽器中。</li></ol><hr><h2>三、諮詢流程（五步）</h2><p>像生命靈數、塔羅測驗一樣一步一步引導：每一步只做一件事，做完會自動往下；上方有進度條與「第幾步」，底部只有一個主要按鈕帶著走。已完成的步驟可以點上方步驟列回去修改。</p><h3>1. 說說心事</h3><ul><li>先請個案深呼吸、閉上眼睛，只想著「最近最牽掛或待解決的問題」。</li><li>填入 <b>個案代號</b>（不要填真實姓名）、選 <b>問事分類</b>（沒有合適的選「其他」並自行輸入）。</li><li>和個案確認後寫下 <b>主述</b>。一次只問一個問題，避免「會不會、什麼時候」的複合問題。</li><li>好的問法：「我正面臨……，可以怎麼面對？」「如果想轉換工作，目前適合嗎？可以怎麼開始？」不知道怎麼開口時，展開主述欄下方的「不知道怎麼開口？看看這樣說」，依分類點一句範本帶入主述欄，再改成個案自己的話。進度會自動保存，頁面重載或不小心回到首頁，都能回到原步驟繼續。</li></ul><h3>2. 畫出此刻</h3><ul><li>分三層和個案一起看——<b>你自己 → 身邊的環境 → 大環境</b>，每一層選一個最像現在感覺的季節：</li><li>人：你自己的狀態　地：身邊環境（公司或領域）　天：大環境（產業與局勢）</li><li>每題的春夏秋冬都有各自的判定說明：人看自己能量與階段、地看公司領域盛衰、天看產業環境趨勢，照畫面上的描述對照個案選。</li><li>一次只看一層：選好這一層的季節，會自動進到下一層；三層選完，卦象浮現後自動進到「現在的處境」。想改某一層，點上方已選的摘要即可。</li></ul><h3>3. 現在的處境</h3><ul><li>插畫卡下有「<b>陪你想一想</b>」，可以直接請個案看圖、說說感受。</li><li>版面左右並排：左邊是插畫卡全貌，右邊上半是<b>卦象與現在的狀態</b>、下半是「<b>陪你一起看</b>」的解讀，一眼看完。</li><li>下方是《易經》原文與白話左右對照，分「一、卦辭與彖傳」「二、六爻爻辭」兩區。專家解讀不在這一頁重複：解卦三段分工呈現——1 本卦現在的處境、2 互卦過程的關鍵、3 變卦未來的行動方案。</li></ul><h3>4. 哪裡在轉動</h3><ul><li>每一層有兩句：請個案慢慢讀，感受哪一句碰到自己。</li><li>天地人每層兩句，哪一句打中個案就點那一句（兩句都可以點，再點一次取消），選好按底部往下；沒有感覺就直接按「下一句」。點選精確到句，解卦時會引用打中的那一句來解讀。六句走完會整理出點選的位置，左邊是點選整理、右邊是變卦圖卡並排，下方呈現變卦解釋的意義，再按底部按鈕一起解卦。</li><li>點選的位置會即時標紅；走完六句後按「<b>好，一起解卦</b>」。</li></ul><h3>5. 一起解卦</h3><ul><li>解卦是這局卦的結果整理，依序看三件事：<b>1 本卦・現在的處境</b>、<b>2 互卦・過程的關鍵</b>（含要注意的事項）、<b>3 變卦・未來的行動方案</b>，每段最後結合諮詢師建議，不再提問追問。三段版面相同：左邊圖卡全貌（卦號卦名只在標題出現一次，圖卡角落只留六爻線條），右邊上半卦象狀態、下半陪你一起看的解讀，下方先看專家解讀，最後才是《易經》原文與白話左右對照（卦辭彖傳／六爻爻辭）。底部按鈕會帶著一步一步往下看。</li><li>「變卦・未來的行動方案」會先列出每個位置<b>原來 → 慢慢轉向</b>的對照，和這次的重點。</li><li>每一段都有陪你看的解讀，直接呈現，不用另外操作；本卦段是結果整理，不重複第三步的探索提問。</li><li>最後一段的頁尾可以：<b>同一個問題，繼續深入解讀</b>（同一議題、同一卦象不重新起卦，跳出追問視窗，輸入個案再問的問題，在本卦、互卦、變卦的原則下，帶著卦象與前次解讀對話式繼續解讀；「我的準備」依個案代號與範疇保存，同一位個案日後同範疇會自動出現，解讀時會參考已準備與未準備）、<b>換另一個新議題</b>（代號保留）、<b>報告／寄出</b>（先預覽完整報告，可下載報告檔列印存成 PDF，也可用 Gmail 或郵件寄出文字版）。沒有另外的總結步驟。</li></ul><hr><h2>四、常見問題</h2><ul><li><b>AI 解讀沒有出現？</b> 解讀會自動生成並直接呈現；若暫時沒寫出來，稍後再回來這一頁即可。</li><li><b>想改季節或點選？</b> 點上方步驟列回到該步驟修改，後面的解讀會自動重新產生。</li></ul><hr><h2>五、注意事項</h2><ul><li>個案資料請用代號，不要輸入可辨識身分的資訊。</li><li>AI 解讀用來協助諮詢師思考，請依現場狀況判斷，不要直接當作結論告訴個案。</li><li>進行中的進度只保存在這台裝置的瀏覽器中，方便重載後回到原步驟；按「換另一個新議題」後，上一件的主述與季節選擇會清除。</li></ul><div class="nav"><span></span><button class="btn gold sm" id="helpClose2">我知道了</button></div></div></div>
<div class="modal" id="deepModal" role="dialog" aria-modal="true" aria-label="同一個議題，繼續追問"><div class="box deepwin">
<div class="deephead"><div><b>同一個議題，繼續追問</b><small>議題不變、卦象不變，在本卦・互卦・變卦的原則下，帶著前次解讀陪你往下談</small></div><button class="btn ghost sm" id="deepClose">關閉</button></div>
<div class="deephex" id="deepHex"></div>
<details class="fold deepprep"><summary>我的準備</summary><div class="foldbody"><div id="prepbox"></div></div></details>
<div class="deepthread" id="deepThread" aria-live="polite"></div>
<div class="err" id="deeerr" role="alert"></div>
<div class="deepinput"><textarea class="t" id="deepQ" aria-label="個案再問的問題" placeholder="個案想再問什麼？例如：那我現在該先跟主管談，還是先把作品做出來？"></textarea><button class="btn gold" id="deepGo">送出追問 →</button></div>
</div></div>
<main>
<section class="page on" id="p-home"><div class="hero"><div>
 <div class="cap">易 理 人 生 ・ 生 涯 諮 詢</div><h1>把心裡的結，<br>慢慢<em>看清楚</em></h1>
 <p class="lead">有些路，不是想不通，是心裡太擠了。這裡不急著給答案，我陪你先停下來，把此刻的處境一層一層看清楚——<b>你站在哪裡、什麼正在悄悄轉動、下一步可以往哪裡走。</b></p>
 <div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn gold" id="resumeBtn" style="display:none">繼續剛才的諮詢</button><button class="btn gold" id="startBtn" data-go="ask">陪我一起看 →</button><button class="btn ghost" id="how">不知道怎麼開口？</button></div>
 <div class="tip" id="howbox" style="display:none;max-width:520px">一次只問一個問題，不要問「會不會、什麼時候」這種複合問題。<br>可以這樣問：「我正面臨工作與家庭失衡，可以怎麼面對？」「如果想轉換工作，目前適合嗎？可以怎麼開始？」</div>
</div><div class="vis"><img class="hero-art" src="assets/20.webp" alt="觀卦插畫：站在山巔俯瞰雲霧山巒的人"></div></div></section>

<section class="page" id="p-ask">
 <div class="cap">第 一 步 ・ 說 說 心 事</div><h2>先陪自己，靜一靜</h2>
 <p class="sub">深呼吸，閉上眼睛。不用急著說得完整，心裡最牽掛的那件事，慢慢浮出來就好。我們一次，只陪你看一件事。</p>
 <div class="banner"><img loading="lazy" decoding="async" src="assets/banner-ask.webp" alt="湖畔靜坐、提著一盞燈的人"></div>
 <div class="substeps" id="askSteps" aria-hidden="true"><span data-s="0" class="on">1　選一個方向</span><i>→</i><span data-s="1">2　寫下心事</span></div>
 <div class="panel substage" id="askStageCat">
  <label class="f big">這份牽掛，比較靠近哪裡？</label>
  <p class="stagehint">選一個最接近的就好，選好會自動往下走。</p>
  <div class="chips" id="cats"></div>
  <input class="t" id="other" aria-label="其他問事類別" placeholder="請輸入其他類別，寫好按下方按鈕" style="display:none;margin-top:12px;max-width:360px">
 </div>
 <div class="panel substage" id="askStageWrite" hidden>
  <div class="picked" id="askPicked"></div>
  <label class="f big">想說的話，慢慢寫下來</label>
  <p class="stagehint">一次只說一件事，不用寫得完整，心裡最牽掛的那句就好。</p>
  <textarea class="t" id="q" aria-label="個案主述" placeholder="如果我想要轉換工作，目前適合嗎？可以怎麼開始？"></textarea>
  <details class="fold"><summary>不知道怎麼開口？看看這樣說</summary><div class="foldbody"><p class="tplnote" id="tplnote"></p><div class="tpls" id="tpls"></div><div class="tip">好的問法：一次只問一件事，說說你正面臨什麼、想怎麼面對。避免：「我會不會……？什麼時候……？」</div></div></details>
  <label class="f">個案代號（不用真名，可留空）</label><input class="t" id="code" aria-label="個案代號" placeholder="A023" style="max-width:220px">
 </div>
 <div class="err" id="askerr" role="alert"></div>
 <div class="nav"><button class="btn ghost sm" id="askBack">回首頁</button><button class="btn gold" id="toDraw" disabled>先選一個方向</button></div>
</section>

<section class="page" id="p-draw"><div class="two"><div>
 <div class="panel" style="padding:12px 16px"><div class="cap" style="margin:0" id="qtag"></div><div style="font-size:17px;color:var(--navy)" id="qtext"></div></div>
 <div class="cap">第 二 步 ・ 畫 出 此 刻</div><h2>把此刻的心境，輕輕畫下來</h2>
 <p class="sub">一次只看一層：你自己 → 身邊的環境 → 大環境。選一個最像現在感覺的季節，選好會自動進到下一層。</p><div class="drawsum" id="drawSummary"></div><div id="layers"></div>
</div><div class="side"><div class="gbox"><div class="glow"></div><svg viewBox="0 0 340 340" xmlns="http://www.w3.org/2000/svg" class="ring" aria-hidden="true"><circle cx="170.0" cy="170.0" r="166" fill="none" stroke="#2b2620" stroke-opacity=".14"/><circle cx="170.0" cy="170.0" r="106" fill="none" stroke="#2b2620" stroke-opacity=".12"/><g transform="translate(170.0 170.0) rotate(0)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="30" height="5" rx="1"/><rect x="-15" y="-134" width="30" height="5" rx="1"/><rect x="-15" y="-143" width="30" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(0 0 -156)">乾</text></g><g transform="translate(170.0 170.0) rotate(45)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="12" height="5" rx="1"/><rect x="3" y="-125" width="12" height="5" rx="1"/><rect x="-15" y="-134" width="30" height="5" rx="1"/><rect x="-15" y="-143" width="30" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-45 0 -156)">巽</text></g><g transform="translate(170.0 170.0) rotate(90)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="12" height="5" rx="1"/><rect x="3" y="-125" width="12" height="5" rx="1"/><rect x="-15" y="-134" width="30" height="5" rx="1"/><rect x="-15" y="-143" width="12" height="5" rx="1"/><rect x="3" y="-143" width="12" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-90 0 -156)">坎</text></g><g transform="translate(170.0 170.0) rotate(135)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="12" height="5" rx="1"/><rect x="3" y="-125" width="12" height="5" rx="1"/><rect x="-15" y="-134" width="12" height="5" rx="1"/><rect x="3" y="-134" width="12" height="5" rx="1"/><rect x="-15" y="-143" width="30" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-135 0 -156)">艮</text></g><g transform="translate(170.0 170.0) rotate(180)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="12" height="5" rx="1"/><rect x="3" y="-125" width="12" height="5" rx="1"/><rect x="-15" y="-134" width="12" height="5" rx="1"/><rect x="3" y="-134" width="12" height="5" rx="1"/><rect x="-15" y="-143" width="12" height="5" rx="1"/><rect x="3" y="-143" width="12" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-180 0 -156)">坤</text></g><g transform="translate(170.0 170.0) rotate(225)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="30" height="5" rx="1"/><rect x="-15" y="-134" width="12" height="5" rx="1"/><rect x="3" y="-134" width="12" height="5" rx="1"/><rect x="-15" y="-143" width="12" height="5" rx="1"/><rect x="3" y="-143" width="12" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-225 0 -156)">震</text></g><g transform="translate(170.0 170.0) rotate(270)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="30" height="5" rx="1"/><rect x="-15" y="-134" width="12" height="5" rx="1"/><rect x="3" y="-134" width="12" height="5" rx="1"/><rect x="-15" y="-143" width="30" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-270 0 -156)">離</text></g><g transform="translate(170.0 170.0) rotate(315)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="30" height="5" rx="1"/><rect x="-15" y="-134" width="30" height="5" rx="1"/><rect x="-15" y="-143" width="12" height="5" rx="1"/><rect x="3" y="-143" width="12" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-315 0 -156)">兌</text></g></svg><div class="hex" id="hex"></div></div>
 <div class="gname" id="gname">　</div><div class="gmeta" id="gmeta">三層都選好，你的卦就會慢慢浮現</div><div class="sidewrap" id="drawArtWrap" hidden><img class="sideart" id="drawArt" alt=""><div id="drawBadge"></div></div>
 <div class="err" id="drawerr" role="alert"></div>
</div></div><div class="nav"><button class="btn ghost sm" data-go="ask">回上一步</button><button class="btn gold" id="toBen" disabled>選好三層，卦就會浮現</button></div></section>

<section class="page" id="p-ben"><div class="cap">第 三 步 ・ 現 在 的 處 境</div><div id="benbox"></div>
 <div class="nav"><button class="btn ghost sm" data-go="draw">重新選季節</button><button class="btn gold" data-go="aware">下一步：看看哪裡在轉動 →</button></div></section>

<section class="page" id="p-aware"><div class="two"><div>
 <div class="cap">第 四 步 ・ 哪 裡 在 轉 動</div><h2>哪一句，輕輕碰到了你？</h2>
 <p class="sub">這裡有兩句，慢慢讀。哪一句打中了你，就點那一句——兩句都可以點，再點一次取消。選好按底部往下；都沒有感覺，就直接按「下一句」。</p><div id="awbox"></div>
</div><div class="side"><div class="gbox"><div class="glow"></div><svg viewBox="0 0 340 340" xmlns="http://www.w3.org/2000/svg" class="ring" aria-hidden="true"><circle cx="170.0" cy="170.0" r="166" fill="none" stroke="#2b2620" stroke-opacity=".14"/><circle cx="170.0" cy="170.0" r="106" fill="none" stroke="#2b2620" stroke-opacity=".12"/><g transform="translate(170.0 170.0) rotate(0)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="30" height="5" rx="1"/><rect x="-15" y="-134" width="30" height="5" rx="1"/><rect x="-15" y="-143" width="30" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(0 0 -156)">乾</text></g><g transform="translate(170.0 170.0) rotate(45)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="12" height="5" rx="1"/><rect x="3" y="-125" width="12" height="5" rx="1"/><rect x="-15" y="-134" width="30" height="5" rx="1"/><rect x="-15" y="-143" width="30" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-45 0 -156)">巽</text></g><g transform="translate(170.0 170.0) rotate(90)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="12" height="5" rx="1"/><rect x="3" y="-125" width="12" height="5" rx="1"/><rect x="-15" y="-134" width="30" height="5" rx="1"/><rect x="-15" y="-143" width="12" height="5" rx="1"/><rect x="3" y="-143" width="12" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-90 0 -156)">坎</text></g><g transform="translate(170.0 170.0) rotate(135)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="12" height="5" rx="1"/><rect x="3" y="-125" width="12" height="5" rx="1"/><rect x="-15" y="-134" width="12" height="5" rx="1"/><rect x="3" y="-134" width="12" height="5" rx="1"/><rect x="-15" y="-143" width="30" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-135 0 -156)">艮</text></g><g transform="translate(170.0 170.0) rotate(180)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="12" height="5" rx="1"/><rect x="3" y="-125" width="12" height="5" rx="1"/><rect x="-15" y="-134" width="12" height="5" rx="1"/><rect x="3" y="-134" width="12" height="5" rx="1"/><rect x="-15" y="-143" width="12" height="5" rx="1"/><rect x="3" y="-143" width="12" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-180 0 -156)">坤</text></g><g transform="translate(170.0 170.0) rotate(225)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="30" height="5" rx="1"/><rect x="-15" y="-134" width="12" height="5" rx="1"/><rect x="3" y="-134" width="12" height="5" rx="1"/><rect x="-15" y="-143" width="12" height="5" rx="1"/><rect x="3" y="-143" width="12" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-225 0 -156)">震</text></g><g transform="translate(170.0 170.0) rotate(270)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="30" height="5" rx="1"/><rect x="-15" y="-134" width="12" height="5" rx="1"/><rect x="3" y="-134" width="12" height="5" rx="1"/><rect x="-15" y="-143" width="30" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-270 0 -156)">離</text></g><g transform="translate(170.0 170.0) rotate(315)" fill="#2b2620" fill-opacity="0.38"><rect x="-15" y="-125" width="30" height="5" rx="1"/><rect x="-15" y="-134" width="30" height="5" rx="1"/><rect x="-15" y="-143" width="12" height="5" rx="1"/><rect x="3" y="-143" width="12" height="5" rx="1"/><text x="0" y="-156" text-anchor="middle" font-size="12" fill="#2b2620" fill-opacity=".6" transform="rotate(-315 0 -156)">兌</text></g></svg><div class="hex" id="hex2"></div></div>
 <div class="gname" id="gname2"></div><div class="gmeta" id="gmeta2"></div><div class="sidewrap" id="awArtWrap" hidden><img class="sideart" id="awArt" alt=""><div id="awBadge"></div></div></div></div><div class="nav"><button class="btn ghost sm" id="awBack">回上一步</button><button class="btn gold" id="awNext">下一句 →</button></div></section>

<section class="page" id="p-read"><div class="cap">第 五 步 ・ 一 起 解 卦</div><h2>這一卦，想陪你說的話</h2><p class="sub">這是這局卦的結果整理：本卦看現在的處境、互卦看過程的關鍵、變卦看未來的行動方案，一段一段慢慢看。</p>
 <div class="tabs" id="tabs"><button data-t="ben" class="on">1　本卦・現在的處境</button><button data-t="hu">2　互卦・過程的關鍵</button><button data-t="bian">3　變卦・未來的行動方案</button></div>
 <div id="readbox"></div>
 <div id="readdeep"></div>
 <div class="nav"><button class="btn ghost sm" id="readBack">回上一步</button><button class="btn gold" id="readNext">下一步：看過程的關鍵 →</button><div id="readEnd" style="display:none;gap:10px;flex-wrap:wrap;flex:1"><button class="btn gold" id="deepBtn" style="flex:1">同一個問題，繼續深入解讀</button><button class="btn ghost" id="newq" style="flex:1">換另一個新議題</button><button class="btn ghost sm" id="reportBtn">報告／寄出</button></div></div></section>
</main>
`;
