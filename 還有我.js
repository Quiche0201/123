// ====== 小工具 ======
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function randInt(min, max){
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ====== Navbar (RWD) ======
const navToggle = $("#navToggle");
const nav = $("#nav");
navToggle.addEventListener("click", () => {
  nav.classList.toggle("is-open");
});

// ====== Hero 假數字（展示互動） ======
$("#statMatch").textContent = randInt(12, 48);
$("#statCases").textContent = randInt(30, 120);
$("#statOrg").textContent = randInt(5, 22);

// ====== Tabs ======
const tabs = $$(".tab");
const panels = $$(".tabs__panel");

tabs.forEach(btn => {
  btn.addEventListener("click", () => {
    tabs.forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");

    const target = btn.dataset.tab;
    panels.forEach(p => p.classList.remove("is-show"));
    $("#" + target).classList.add("is-show");
  });
});

// ====== Accordion ======
$$(".acc__q").forEach(q => {
  q.addEventListener("click", () => {
    const a = q.nextElementSibling;
    a.classList.toggle("is-show");
  });
});

// ====== 匹配資料（Demo 用，可期末換成 API） ======
const RESOURCE_POOL = {
  education: [
    { title: "學習扶助 / 課後陪伴資源", desc: "針對學生學習落差，提供補救教學、陪讀或課後支持。" },
    { title: "獎助學金/學雜費減免資訊整理", desc: "彙整可申請的補助條件與申請流程，降低資訊落差。" },
    { title: "數位學習設備與網路支持", desc: "協助解決數位落差（設備、網路、課程資源）。" }
  ],
  medical: [
    { title: "醫療補助 / 急難救助窗口", desc: "針對醫療負擔與突發事件，提供補助與轉介服務。" },
    { title: "長照/照護資源媒合", desc: "依照照護需求連結居家服務、喘息服務等。" },
    { title: "社福機構健康資源包", desc: "彙整可用的健康檢查、衛教、心理支持資源。" }
  ],
  job: [
    { title: "職訓課程與技能培訓", desc: "依能力與需求推薦職訓、證照或技能課程。" },
    { title: "就業媒合與履歷諮詢", desc: "提供履歷健檢、面試練習與就業媒合資訊。" },
    { title: "青年/弱勢就業補助", desc: "整合補助條件與申請指引，提升取得率。" }
  ],
  life: [
    { title: "生活補助/物資平台轉介", desc: "連結物資站、食物銀行、生活補助管道。" },
    { title: "租屋/急難救助資訊", desc: "針對短期困境，提供可申請的救助資源與流程。" },
    { title: "一站式福利資訊整理", desc: "用清單化、可搜尋的方式降低資訊落差。" }
  ]
};

function calcScore(needType, tags, channel, painText){
  let score = 55;

  // 需求類型有選就加
  if(needType) score += 10;

  // 多個弱勢標籤 => 優先度更高（示意）
  score += Math.min(tags.length * 6, 18);

  // 若描述具體（字數多）=> 需求更清楚 => 提升匹配品質（示意）
  if(painText.length >= 12) score += 8;
  if(painText.length >= 20) score += 6;

  // channel
  if(channel === "both") score += 6;

  // clamp
  score = Math.max(0, Math.min(98, score));
  return score;
}

function buildExplain(needType, tags, channel){
  const typeMap = {
    education:"教育資源",
    medical:"醫療協助",
    job:"就業/職訓",
    life:"生活補助"
  };

  const tagMap = {
    low_income:"低收入/中低收入",
    disability:"身心障礙/照護需求",
    student:"學生/在學",
    unemployed:"失業/待業"
  };

  const channelMap = {
    online:"偏好線上申請/線上資源",
    offline:"偏好實體窗口/到點服務",
    both:"線上/線下皆可"
  };

  const tagText = tags.length ? tags.map(t => tagMap[t]).join("、") : "未勾選特殊身分";
  return `依「${typeMap[needType]}」為主，並參考「${tagText}」與「${channelMap[channel]}」，先推薦最常用且可降低資訊落差的資源組合（示意），後續可接資料庫與實際單位資料提升精準度。`;
}

function renderResults(needType, score, explain, pain){
  $("#resultEmpty").style.display = "none";
  $("#resultBox").classList.remove("is-hide");

  const typeTitle = {
    education:"教育資源匹配建議",
    medical:"醫療協助匹配建議",
    job:"就業/職訓匹配建議",
    life:"生活補助匹配建議"
  };

  $("#resultTitle").textContent = typeTitle[needType] || "匹配建議";
  $("#resultReason").textContent = `你目前的困難：${pain}`;
  $("#resultScore").textContent = score;

  const list = $("#resultList");
  list.innerHTML = "";

  const items = RESOURCE_POOL[needType] || [];
  items.forEach((it, idx) => {
    const div = document.createElement("div");
    div.className = "rec";
    div.innerHTML = `<h5>${idx+1}. ${it.title}</h5><p>${it.desc}</p>`;
    list.appendChild(div);
  });

  $("#resultExplain").textContent = explain;
}

function collectTags(){
  return $$(".checks input[type='checkbox']:checked").map(c => c.value);
}

// ====== Form submit ======
$("#matchForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const needType = $("#needType").value;
  const tags = collectTags();
  const pain = $("#pain").value.trim();
  const channel = $("#channel").value;

  const score = calcScore(needType, tags, channel, pain);
  const explain = buildExplain(needType, tags, channel);

  renderResults(needType, score, explain, pain);
});

// 一鍵填範例
$("#fillExample").addEventListener("click", () => {
  $("#needType").value = "education";
  $$(".checks input[type='checkbox']").forEach(c => c.checked = false);
  // 勾兩個示意
  $$(".checks input[type='checkbox']").find(c => c.value === "student").checked = true;
  $$(".checks input[type='checkbox']").find(c => c.value === "low_income").checked = true;

  $("#pain").value = "資源資訊太分散，常常不知道哪裡可以申請，也不確定條件。";
  $("#channel").value = "both";
});

// 複製結果（報告可貼）
$("#copyResult").addEventListener("click", async () => {
  const title = $("#resultTitle").textContent;
  const reason = $("#resultReason").textContent;
  const score = $("#resultScore").textContent;
  const explain = $("#resultExplain").textContent;

  const recTitles = $$("#resultList .rec h5").map(h => h.textContent).join("\n");
  const text =
`【匹配結果】
${title}
${reason}
匹配分數：${score}

推薦資源：
${recTitles}

透明說明：
${explain}
`;

  try{
    await navigator.clipboard.writeText(text);
    $("#resultBadge").textContent = "已複製";
    setTimeout(()=> $("#resultBadge").textContent = "匹配完成", 1200);
  }catch(err){
    alert("瀏覽器未允許剪貼簿權限，請手動複製。");
  }
});

// 再跑一次
$("#rerun").addEventListener("click", () => {
  $("#resultBox").classList.add("is-hide");
  $("#resultEmpty").style.display = "block";
  window.location.hash = "#demo";
});
// ===== 狗狗游標特效（無泡泡版） =====
(() => {
  const layer = document.getElementById("dog-bubbles");
  if (!layer) return;

  const icons = ["🐶", "🐾", "🦴"];
  let last = 0;

  // 數字越大 → 出現越少（推薦 35~60）
  const interval = 45;

  function spawn(x, y){
    const el = document.createElement("div");
    el.className = "dog-icon";

    const size = 18 + Math.random() * 20;      // 表情大小
    const dur  = 700 + Math.random() * 500;    // 動畫時間
    const dx   = (Math.random() * 2 - 1) * 30; // 左右飄
    const dy   = 50 + Math.random() * 50;      // 上飄距離
    const icon = icons[Math.floor(Math.random() * icons.length)];

    el.textContent = icon;
    el.style.left = x + "px";
    el.style.top  = y + "px";
    el.style.setProperty("--size", size + "px");
    el.style.setProperty("--dur", dur + "ms");
    el.style.setProperty("--dx", dx + "px");
    el.style.setProperty("--dy", dy + "px");

    layer.appendChild(el);
    setTimeout(() => el.remove(), dur + 50);
  }

  window.addEventListener("mousemove", (e) => {
    const now = performance.now();
    if (now - last < interval) return;
    last = now;

    spawn(e.clientX, e.clientY);
  }, { passive: true });
})();
