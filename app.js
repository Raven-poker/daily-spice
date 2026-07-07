// ===== ユーティリティ =====
const $ = (id) => document.getElementById(id);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// 日付から決定的にその日の学びを選ぶ（同じ日は誰が見ても同じ）
function dayIndex(len) {
  const key = todayKey();
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash % len;
}

// ===== 学びモード =====
let currentLesson = dayIndex(LESSONS.length);

function renderLesson(i) {
  const l = LESSONS[i];
  $("lesson-quote").textContent = l.q;
  $("lesson-by").textContent = `— ${l.by}`;
  $("lesson-point").textContent = l.point;
  $("lesson-action").textContent = l.action;
  document.querySelector(".lesson-card").classList.remove("pop");
  void document.querySelector(".lesson-card").offsetWidth; // アニメーション再発火
  document.querySelector(".lesson-card").classList.add("pop");
}

// ストリーク（連続日数）管理
function updateStreak(markDone) {
  const data = JSON.parse(localStorage.getItem("dailySpice") || "{}");
  const today = todayKey();

  if (markDone && data.lastDone !== today) {
    const yesterday = new Date(Date.now() - 86400000);
    const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
    data.streak = data.lastDone === yKey ? (data.streak || 0) + 1 : 1;
    data.lastDone = today;
    localStorage.setItem("dailySpice", JSON.stringify(data));
  }

  const doneToday = data.lastDone === today;
  $("streak-label").textContent = `🔥 連続 ${data.streak || 0} 日${doneToday ? "（今日クリア済）" : ""}`;
  return doneToday;
}

$("done-btn").addEventListener("click", () => {
  updateStreak(true);
  $("done-btn").classList.add("hidden");
  $("done-msg").classList.remove("hidden");
});

$("another-lesson").addEventListener("click", () => {
  let next;
  do { next = Math.floor(Math.random() * LESSONS.length); } while (next === currentLesson);
  currentLesson = next;
  renderLesson(currentLesson);
});

// ===== 宴会モード =====
const GAMES = {
  talk: {
    label: "🎤 トークテーマ",
    render: () => `<p>${pick(TALK_THEMES)}</p>`
  },
  choice: {
    label: "⚖️ 究極の二択",
    render: () => {
      const [a, b] = pick(ULTIMATE_CHOICES);
      return `<p>${a}<span class="vs">VS</span>${b}</p>`;
    }
  },
  yamanote: {
    label: "🚃 山手線ゲーム お題",
    render: () => `<p>${pick(YAMANOTE_TOPICS)}</p>`
  },
  trivia: {
    label: "🍺 酒の場のうんちく",
    render: () => `<p class="trivia-text">${pick(TRIVIA)}</p>`
  }
};

let currentGame = null;

function playGame(game) {
  currentGame = game;
  $("party-kind").textContent = GAMES[game].label;
  $("party-content").innerHTML = GAMES[game].render();
  const card = $("party-card");
  card.classList.remove("hidden", "pop");
  void card.offsetWidth;
  card.classList.add("pop");
}

document.querySelectorAll(".party-btn").forEach((btn) => {
  btn.addEventListener("click", () => playGame(btn.dataset.game));
});

$("party-again").addEventListener("click", () => currentGame && playGame(currentGame));

// ===== タブ切り替え =====
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const party = tab.dataset.mode === "party";
    $("learn-view").classList.toggle("hidden", party);
    $("party-view").classList.toggle("hidden", !party);
    document.body.classList.toggle("party-mode", party);
  });
});

// ===== 初期化 =====
$("today-label").textContent = new Date().toLocaleDateString("ja-JP", {
  month: "long", day: "numeric", weekday: "short"
});
renderLesson(currentLesson);
if (updateStreak(false)) {
  $("done-btn").classList.add("hidden");
  $("done-msg").classList.remove("hidden");
}
