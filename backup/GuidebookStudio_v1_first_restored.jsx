import React, { useState, useEffect, useLayoutEffect, useRef } from "react";

/* =====================================================================
   Boutique Stay OS · Guidebook Studio
   - 좌: 숙소 정보 / 매뉴얼 입력 폼
   - 우: 탭1 인쇄용 3단 접지 리플렛(A4 가로) / 탭2 모바일 게스트 뷰 + AI 컨시어지
   - 인쇄 시 리플렛만 출력
   ===================================================================== */

const STORAGE_KEY = "boutique-stay-os.guide.v2";

const THEMES = {
  butter: { label: "Butter Yellow", note: "위트 있는 일러스트 감성", bg: "#F5DF7A", ink: "#1E1E1E", paper: "#FBEDAA", accent: "#E5533D", line: "rgba(30,30,30,.18)" },
  ivory: { label: "Warm Ivory", note: "미니멀 크림", bg: "#F6F3EC", ink: "#222222", paper: "#FFFFFF", accent: "#C8643B", line: "rgba(34,34,34,.16)" },
  sage: { label: "Sage & Clay", note: "자연 / 로컬", bg: "#EAECE4", ink: "#262B25", paper: "#F6F7F2", accent: "#B5643C", line: "rgba(38,43,37,.18)" },
};

/* ---------- 라인 두들 아이콘 (48x48) ---------- */
const ICON_PATHS = {
  noSmoke: (<><circle cx="24" cy="24" r="19" /><path d="M10.6 10.6l26.8 26.8" /><rect x="11" y="22" width="21" height="5" rx="1" /><path d="M28 22v5" /><path d="M35 21c0-3 2.5-3.5 2.5-6.5" /></>),
  moon: (<><path d="M29 9a15 15 0 1 0 10 25A12.5 12.5 0 0 1 29 9z" /><path d="M33 12h6l-6 7h6" /></>),
  trash: (<><path d="M12 16h24l-2.2 24H14.2z" /><path d="M8.5 16h31" /><path d="M19 16v-4h10v4" /><path d="M20 22.5v11.5M28 22.5v11.5" /></>),
  brick: (<><rect x="6" y="11" width="36" height="26" rx="1.5" /><path d="M6 19.7h36M6 28.3h36M18 11v8.7M30 11v8.7M12 19.7v8.6M24 19.7v8.6M36 19.7v8.6M18 28.3V37M30 28.3V37" /></>),
  house: (<><path d="M8 22L24 9l16 13" /><path d="M12 19v20h24V19" /><path d="M21 39V28h6v11" /></>),
  key: (<><circle cx="15" cy="24" r="7" /><path d="M22 24h18M34 24v6M39.5 24v5" /></>),
  coffee: (<><path d="M10 18h22v10a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" /><path d="M32 21h3a4 4 0 0 1 0 8h-3" /><path d="M16 7.5c0 3 2 3.5 2 6.5M22.5 7.5c0 3 2 3.5 2 6.5" /><path d="M8 41h28" /></>),
  water: (<><path d="M24 6c6 9 12 15 12 22a12 12 0 0 1-24 0c0-7 6-13 12-22z" /><path d="M18 29a6 6 0 0 0 6 6" /></>),
  record: (<><circle cx="22" cy="27" r="15" /><circle cx="22" cy="27" r="3.5" /><path d="M22 19a8 8 0 0 1 8 8" /><path d="M39 6v15l-7 7" /></>),
  projector: (<><rect x="5" y="16" width="31" height="16" rx="3" /><circle cx="15.5" cy="24" r="5" /><path d="M36 20l8-5v18l-8-5" /><path d="M10 32l-2 6M31 32l2 6" /></>),
  tv: (<><rect x="6" y="10" width="36" height="25" rx="2" /><path d="M18 41h12M24 35v6" /></>),
  wifi: (<><path d="M6 19a26 26 0 0 1 36 0" /><path d="M12 25.5a17 17 0 0 1 24 0" /><path d="M18 32a8.5 8.5 0 0 1 12 0" /><circle cx="24" cy="38" r="1.6" fill="currentColor" /></>),
  bluetooth: (<><path d="M14 15l19 18-9 8V7l9 8-19 18" /></>),
  clock: (<><circle cx="24" cy="24" r="17" /><path d="M24 14v10l7 5" /></>),
  wave: (<><path d="M4 21c5-5 9-5 13 0s8 5 13 0 9-5 14 0" /><path d="M4 31c5-5 9-5 13 0s8 5 13 0 9-5 14 0" /></>),
  plant: (<><path d="M24 40V20" /><path d="M24 27c-8 0-12-5-12-12 8 0 12 5 12 12z" /><path d="M24 23c0-7 4-11 11-11 0 7-4 11-11 11z" /><path d="M16 40h16" /></>),
  phone: (<><rect x="15" y="5" width="18" height="38" rx="4" /><path d="M21 37h6" /></>),
  car: (<><path d="M8 30l4-10h24l4 10v8H8z" /><circle cx="15" cy="38" r="3" /><circle cx="33" cy="38" r="3" /><path d="M8 30h32" /></>),
  fire: (<><path d="M24 42c-8 0-13-5-13-12 0-8 8-11 8-20 5 3 9 8 9 13 2-2 3-4 3-6 4 4 6 8 6 13 0 7-5 12-13 12z" /></>),
  bed: (<><path d="M6 37V13M6 29h36v8M42 29v-4a6 6 0 0 0-6-6H22v10" /><circle cx="14" cy="23" r="4" /></>),
  instagram: (<><rect x="8" y="8" width="32" height="32" rx="9" /><circle cx="24" cy="24" r="7.5" /><circle cx="33.5" cy="14.5" r="1.6" fill="currentColor" /></>),
  sparkle: (<><path d="M24 6v12M24 30v12M6 24h12M30 24h12" /><path d="M14 14l4 4M30 30l4 4M34 14l-4 4M18 30l-4 4" /></>),
};

const ICON_LABELS = {
  noSmoke: "금연", moon: "정숙 / 밤", trash: "분리수거", brick: "벽돌담", house: "집", key: "열쇠", coffee: "커피",
  water: "정수기 / 물", record: "턴테이블", projector: "빔프로젝터", tv: "TV", wifi: "와이파이", bluetooth: "블루투스",
  clock: "시간", wave: "바다", plant: "식물", phone: "전화", car: "주차", fire: "화기 주의", bed: "침구", instagram: "인스타그램", sparkle: "기타",
};

function Icon({ name, size = 28, stroke = 2.2 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name] || ICON_PATHS.sparkle}
    </svg>
  );
}

/* ---------- 메인 일러스트: 바다 앞 작은 집과 커피 한 잔 ---------- */
function HeroDoodle() {
  return (
    <svg viewBox="0 0 260 118" className="gs-hero" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="212" cy="30" r="13" fill="var(--accent)" stroke="none" />
      <path d="M212 8v-4M212 56v-4M190 30h-4M238 30h-4M197 15l-3-3M230 48l-3-3M227 15l3-3M194 48l3-3" />
      <path d="M40 34c4-3 7-3 10 0M56 26c3-2 6-2 8 0" />
      <path d="M58 92V52l30-22 30 22v40" />
      <path d="M52 56l36-28 36 28" />
      <path d="M64 60h48M64 70h48M64 80h48M76 52v8M100 52v8M70 60v10M88 60v10M106 60v10M76 70v10M100 70v10" strokeWidth="1.2" opacity=".55" />
      <rect x="80" y="74" width="16" height="18" rx="8" fill="var(--paper)" />
      <path d="M100 38h8v-8" />
      <path d="M146 72h26v12a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z" fill="var(--paper)" />
      <path d="M172 76h4a5 5 0 0 1 0 10h-4" />
      <circle cx="154" cy="81" r=".9" fill="currentColor" /><circle cx="164" cy="81" r=".9" fill="currentColor" />
      <path d="M155.5 86c2 2 5 2 7 0" />
      <path d="M153 62c0-4 3-4 3-8M163 62c0-4 3-4 3-8" />
      <path d="M4 104c10-8 18-8 28 0s18 8 28 0 18-8 28 0 18 8 28 0 18-8 28 0 18 8 28 0 18-8 28 0 18 8 28 0 18-8 28 0" />
      <path d="M18 114c8-5 14-5 22 0M120 114c8-5 14-5 22 0M206 114c8-5 14-5 22 0" opacity=".6" />
    </svg>
  );
}

/* ---------- 초기 샘플 데이터: 안목5감도 ---------- */
const uid = () => Math.random().toString(36).slice(2, 9);

const SAMPLE = {
  theme: "butter",
  name: "안목5감도",
  nameEn: "ANMOK 5 GAMDO",
  tagline: "바다 앞, 다섯 가지 감각이 쉬어 가는 집",
  welcome: "먼 길 오시느라 고생 많으셨어요. 커피 향과 파도 소리 사이에서 천천히, 느슨하게 머물다 가세요. 궁금한 건 언제든 편하게 물어봐 주세요.",
  checkIn: "15:00",
  checkOut: "11:00",
  wifiSsid: "U+Net8118",
  wifiPw: "",
  bluetooth: "Rose-24",
  instagram: "",
  hostContact: "",
  qrMode: "wifi",
  guideUrl: "",
  signoff: "Have a slow day by the sea.",
  rules: [
    { id: uid(), icon: "noSmoke", title: "실내 전면 금연", desc: "객실·테라스 모두 금연이에요. 흡연은 건물 밖에서 부탁드려요.", keywords: "담배,흡연,금연,smoke,smoking,cigarette,vape,タバコ,喫煙,禁煙,吸烟,抽烟" },
    { id: uid(), icon: "moon", title: "밤 10시 이후 정숙", desc: "이웃과 함께 사는 동네예요. 밤 10시부터는 음악과 대화 소리를 낮춰 주세요.", keywords: "소음,정숙,조용,시끄,파티,음악,noise,quiet,party,loud,music,静か,騒音,音楽,パーティー,安静,噪音,音乐,派对" },
    { id: uid(), icon: "trash", title: "분리수거", desc: "일반쓰레기 · 플라스틱 · 캔/병 · 음식물을 나눠 분리함에 넣어 주세요.", keywords: "분리수거,쓰레기,재활용,음식물,trash,garbage,recycle,waste,bin,ゴミ,分別,リサイクル,垃圾,分类,回收" },
    { id: uid(), icon: "brick", title: "벽돌담 주의", desc: "오래된 벽돌담은 올라가거나 기대면 위험해요. 사진은 담 앞에 서서 찍어 주세요.", keywords: "벽돌,담장,벽돌담,안전,위험,사진,wall,brick,safety,photo,climb,レンガ,壁,危険,写真,砖,墙,危险,拍照" },
  ],
  appliances: [
    { id: uid(), icon: "coffee", name: "스메그 커피머신", steps: "뒤쪽 물탱크에 물을 채워 주세요.\n전원을 켜고 예열 램프가 깜빡임을 멈출 때까지 기다려요.\n포터필터에 커피를 담아 단단히 끼워요.\n1잔 / 2잔 버튼을 누르면 추출돼요.\n사용 후 포터필터를 비우고 헹궈 주세요.", keywords: "커피,에스프레소,스메그,라떼,coffee,espresso,smeg,latte,コーヒー,スメッグ,エスプレッソ,咖啡,咖啡机" },
    { id: uid(), icon: "water", name: "정수기", steps: "정수 · 냉수는 버튼을 누르는 동안 나와요.\n온수는 잠금 버튼을 3초 눌러 해제한 뒤 사용해요.\n사용 후 온수 잠금을 다시 걸어 주세요.", keywords: "정수기,마실 물,식수,온수,냉수,뜨거운 물,water,hot water,drinking,purifier,浄水器,お湯,飲み水,饮水机,热水,喝水" },
    { id: uid(), icon: "record", name: "턴테이블", steps: "앰프(스피커) 전원을 먼저 켜요.\nLP를 올리고 회전 속도(33 / 45)를 맞춰요.\n리프트 레버로 톤암을 천천히 내려요.\n다 들은 뒤 톤암을 제자리에 올려 두세요.", keywords: "턴테이블,엘피,레코드,lp판,lp,vinyl,record,turntable,レコード,ターンテーブル,唱片,黑胶,唱机" },
    { id: uid(), icon: "projector", name: "빔프로젝터 / TV", steps: "리모컨 전원 버튼으로 켜요.\n입력(Source)에서 HDMI 또는 앱을 선택해요.\n넷플릭스 등 개인 계정은 퇴실 전 로그아웃 부탁드려요.\n사용 후 전원을 꺼 주세요.", keywords: "빔,프로젝터,티비,tv,넷플릭스,영화,유튜브,projector,netflix,movie,youtube,screen,プロジェクター,テレビ,映画,投影仪,电视,电影" },
  ],
  ai: { provider: "local", apiKey: "", model: "" },
};

/* 샘플 번역 (영어 · 중국어 간체) — 게스트 뷰에서 언어를 바꾸면 이 내용이 보여요 */
SAMPLE.i18n = {
  en: {
    tagline: "A house by the sea where all five senses get to rest",
    welcome: "Welcome — we hope the trip was easy. Slow down between the smell of coffee and the sound of the waves. If you need anything, just ask.",
    signoff: "Have a slow day by the sea.",
  },
  zh: {
    tagline: "海边的小屋，让五感都慢下来",
    welcome: "一路辛苦了。在咖啡香和海浪声之间，慢慢地、放松地住下吧。有任何需要随时问我们。",
    signoff: "在海边慢慢度过一天吧。",
  },
};
[
  { en: { title: "No smoking indoors", desc: "Smoking isn't allowed in the room or on the terrace. Please smoke outside the building." }, zh: { title: "室内全面禁烟", desc: "客房和露台均禁止吸烟，请到建筑外吸烟。" } },
  { en: { title: "Quiet after 10 pm", desc: "This is a residential neighborhood. From 10 pm, please keep music and voices low." }, zh: { title: "晚上10点后请保持安静", desc: "这里是住宅区。晚上10点后请调低音乐和说话声。" } },
  { en: { title: "Sorting trash", desc: "Please separate general waste, plastics, cans/bottles and food waste into the bins." }, zh: { title: "垃圾分类", desc: "请将一般垃圾、塑料、罐/瓶和厨余垃圾分开投放到分类箱。" } },
  { en: { title: "Mind the brick wall", desc: "The old brick wall isn't safe to climb or lean on. Please stand in front of it for photos." }, zh: { title: "注意砖墙", desc: "老砖墙不宜攀爬或倚靠，拍照时请站在墙前。" } },
].forEach((tr, i) => { SAMPLE.rules[i].tr = tr; });
[
  { en: { name: "Smeg coffee machine", steps: "Fill the water tank at the back.\nTurn it on and wait until the warm-up light stops blinking.\nPut coffee in the portafilter and lock it in firmly.\nPress the 1-cup or 2-cup button to brew.\nAfterwards, empty and rinse the portafilter." }, zh: { name: "Smeg 咖啡机", steps: "在机器后方的水箱加水。\n打开电源，等预热指示灯停止闪烁。\n将咖啡粉装入手柄并牢牢扣好。\n按单杯或双杯按钮开始萃取。\n用完后请倒掉咖啡渣并冲洗手柄。" } },
  { en: { name: "Water purifier", steps: "Purified and cold water flow while you hold the button.\nFor hot water, hold the lock button for 3 seconds to unlock it first.\nPlease lock the hot water again after use." }, zh: { name: "饮水机", steps: "按住按钮即可出常温水或冷水。\n热水需先长按锁定键3秒解锁。\n用完后请重新锁上热水。" } },
  { en: { name: "Turntable", steps: "Turn on the amp (speaker) first.\nPlace the LP and set the speed (33 / 45).\nUse the lift lever to lower the tonearm gently.\nWhen you're done, return the tonearm to its rest." }, zh: { name: "黑胶唱机", steps: "先打开功放（音箱）电源。\n放上唱片，调好转速（33 / 45）。\n用升降杆轻轻放下唱臂。\n听完后把唱臂放回原位。" } },
  { en: { name: "Projector / TV", steps: "Turn it on with the power button on the remote.\nChoose HDMI or an app under Input (Source).\nPlease log out of personal accounts like Netflix before check-out.\nTurn the power off after use." }, zh: { name: "投影仪 / 电视", steps: "用遥控器电源键开机。\n在输入（Source）中选择 HDMI 或应用。\n退房前请退出 Netflix 等个人账号。\n使用后请关闭电源。" } },
].forEach((tr, i) => { SAMPLE.appliances[i].tr = tr; });

/* 번역 꺼내기: 해당 언어 번역이 비어 있으면 한국어 원문 */
const tx = (item, field, lang) => (lang !== "ko" && (item.tr?.[lang]?.[field] || "").trim()) || item[field];
const txTop = (d, field, lang) => (lang !== "ko" && (d.i18n?.[lang]?.[field] || "").trim()) || d[field];
const hasTx = (item, field, lang) => lang === "ko" || !!(item.tr?.[lang]?.[field] || "").trim();

const igHandle = (s) => (s || "").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?#].*$/, "");
const igUrl = (s) => (igHandle(s) ? `https://www.instagram.com/${igHandle(s)}/` : "");

const DEFAULT_MODELS = { anthropic: "claude-opus-5-5", openai: "gpt-4.1-mini" };

/* ---------- 다국어 UI · 로컬 응답 템플릿 ---------- */
const LANGS = {
  ko: {
    label: "한국어", name: "Korean", checkIn: "체크인", checkOut: "체크아웃", wifi: "와이파이", password: "비밀번호", bluetooth: "블루투스",
    rules: "이용 수칙", howto: "기기 사용법", guide: "안내", concierge: "AI 컨시어지", placeholder: "무엇이든 물어보세요", send: "보내기",
    copy: "복사", copied: "복사됨", noPw: "호스트에게 문의", thinking: "답변을 준비하고 있어요…", contact: "호스트 연락처",
    greet: (n) => `안녕하세요! ${n} 컨시어지예요. 와이파이, 체크아웃, 기기 사용법처럼 궁금한 걸 편하게 물어보세요.`,
    chips: ["와이파이 비밀번호 알려줘", "체크아웃 몇 시야?", "커피머신 어떻게 써?", "밤에 음악 들어도 돼?"],
    note: "",
    a: {
      wifi: (s, p) => (p ? `와이파이는 **${s}**, 비밀번호는 **${p}** 예요.` : `와이파이 이름은 **${s}** 예요. 비밀번호는 호스트에게 확인해 주세요.`),
      bt: (b) => `블루투스 스피커는 **${b}** 를 찾아 연결하시면 돼요.`,
      checkout: (t) => `체크아웃은 **${t}** 까지예요. 나가실 때 창문과 전원만 한 번 확인해 주세요.`,
      checkin: (t) => `체크인은 **${t}** 부터 가능해요.`,
      contact: (c) => (c ? `호스트 연락처는 **${c}** 예요.` : "호스트 연락처는 예약하신 플랫폼 메시지로 확인해 주세요."),
      instagram: (h, url) => (h ? `인스타그램은 **@${h}** 예요. 머무는 동안 찍은 사진에 태그해 주시면 반가워요!\n${url}` : "인스타그램 계정은 아직 등록되어 있지 않아요."),
      rule: (r) => `**${r.title}** — ${r.desc}`,
      rulesAll: (list) => `이용 수칙이에요.\n${list}`,
      appliance: (name, steps) => `**${name}** 사용법이에요.\n${steps}`,
      howtoAll: (names) => `안내해 드릴 수 있는 기기는 ${names} 예요. 어떤 걸 알려 드릴까요?`,
      hello: (n) => `반가워요! ${n}에서 편히 쉬고 계신가요? 궁금한 걸 물어보세요.`,
      thanks: "천만에요. 좋은 시간 보내세요!",
      fallback: (c) => `그 내용은 안내문에 없어서 정확히 답하기 어려워요. 호스트에게 직접 문의해 주세요${c ? ` (${c})` : ""}. 와이파이 · 체크아웃 · 이용 수칙 · 기기 사용법은 바로 알려 드릴 수 있어요.`,
      refusal: "이 질문에는 답하기 어려워요. 호스트에게 직접 문의해 주세요.",
    },
  },
  en: {
    label: "EN", name: "English", checkIn: "Check-in", checkOut: "Check-out", wifi: "Wi-Fi", password: "Password", bluetooth: "Bluetooth",
    rules: "House rules", howto: "How-to", guide: "Guide", concierge: "AI Concierge", placeholder: "Ask me anything", send: "Send",
    copy: "Copy", copied: "Copied", noPw: "Ask the host", thinking: "Thinking…", contact: "Host contact",
    greet: (n) => `Hi! I'm the concierge for ${n}. Ask me about Wi-Fi, check-out, appliances — anything.`,
    chips: ["What's the Wi-Fi password?", "When is check-out?", "How do I use the coffee machine?", "Can I play music at night?"],
    note: "\n(Details are in the host's original language.)",
    a: {
      wifi: (s, p) => (p ? `The Wi-Fi is **${s}** and the password is **${p}**.` : `The Wi-Fi network is **${s}**. Please ask the host for the password.`),
      bt: (b) => `Look for **${b}** in your Bluetooth settings to connect to the speaker.`,
      checkout: (t) => `Check-out is by **${t}**. Please check the windows and switches before you leave.`,
      checkin: (t) => `Check-in starts at **${t}**.`,
      contact: (c) => (c ? `You can reach the host at **${c}**.` : "Please message the host through your booking platform."),
      instagram: (h, url) => (h ? `We're **@${h}** on Instagram — tag us in your photos!\n${url}` : "We don't have an Instagram account listed yet."),
      rule: (r) => `**${r.title}** — ${r.desc}`,
      rulesAll: (list) => `Here are the house rules:\n${list}`,
      appliance: (name, steps) => `How to use the **${name}**:\n${steps}`,
      howtoAll: (names) => `I can walk you through: ${names}. Which one?`,
      hello: (n) => `Hello! Enjoying your stay at ${n}? Ask me anything.`,
      thanks: "You're welcome — enjoy your stay!",
      fallback: (c) => `That isn't in the house guide, so I can't answer it for sure. Please contact the host${c ? ` (${c})` : ""}. I can help right away with Wi-Fi, check-out, house rules and appliances.`,
      refusal: "I can't help with that one — please contact the host directly.",
    },
  },
  zh: {
    label: "CN", name: "Simplified Chinese", checkIn: "入住", checkOut: "退房", wifi: "Wi-Fi", password: "密码", bluetooth: "蓝牙",
    rules: "入住须知", howto: "使用方法", guide: "指南", concierge: "AI 礼宾", placeholder: "有什么想问的？", send: "发送",
    copy: "复制", copied: "已复制", noPw: "请咨询房东", thinking: "正在准备回答…", contact: "房东联系方式",
    greet: (n) => `您好！我是${n}的礼宾助手。Wi-Fi、退房时间、电器使用方法，都可以问我。`,
    chips: ["Wi-Fi 密码是多少？", "几点退房？", "咖啡机怎么用？", "晚上可以放音乐吗？"],
    note: "\n（详细内容为房东原文）",
    a: {
      wifi: (s, p) => (p ? `Wi-Fi 名称是 **${s}**，密码是 **${p}**。` : `Wi-Fi 名称是 **${s}**，密码请向房东确认。`),
      bt: (b) => `在蓝牙设置中选择 **${b}** 即可连接音箱。`,
      checkout: (t) => `退房时间为 **${t}** 之前。离开前请检查门窗和电源。`,
      checkin: (t) => `入住时间为 **${t}** 起。`,
      contact: (c) => (c ? `房东联系方式：**${c}**` : "请通过预订平台给房东发消息。"),
      instagram: (h, url) => (h ? `我们的 Instagram 是 **@${h}**，欢迎在照片中标记我们！\n${url}` : "暂时还没有登记 Instagram 账号。"),
      rule: (r) => `**${r.title}** — ${r.desc}`,
      rulesAll: (list) => `入住须知：\n${list}`,
      appliance: (name, steps) => `**${name}** 使用方法：\n${steps}`,
      howtoAll: (names) => `我可以介绍：${names}。想了解哪一个？`,
      hello: (n) => `您好！欢迎入住${n}，有问题随时问我。`,
      thanks: "不客气，祝您住得愉快！",
      fallback: (c) => `指南里没有这部分内容，无法准确回答。请直接联系房东${c ? `（${c}）` : ""}。Wi-Fi、退房、入住须知和电器使用方法我可以马上告诉您。`,
      refusal: "这个问题我无法回答，请直接联系房东。",
    },
  },
};

const BUILTIN_INTENTS = [
  { id: "wifi", kw: ["와이파이", "wifi", "wi-fi", "인터넷", "비번", "비밀번호", "internet", "password", "ワイファイ", "ネット", "パスワード", "无线", "网络", "密码", "上网"] },
  { id: "bt", kw: ["블루투스", "스피커", "bluetooth", "speaker", "ブルートゥース", "スピーカー", "蓝牙", "音箱"] },
  { id: "checkout", kw: ["체크아웃", "퇴실", "나가", "checkout", "check-out", "check out", "leave", "チェックアウト", "退房", "离开"] },
  { id: "checkin", kw: ["체크인", "입실", "checkin", "check-in", "check in", "arrive", "チェックイン", "入住"] },
  { id: "contact", kw: ["연락", "호스트", "전화", "문의", "사장님", "host", "contact", "call", "phone", "help", "ホスト", "連絡", "電話", "联系", "房东", "电话"] },
  { id: "instagram", kw: ["인스타", "인스타그램", "sns", "instagram", "insta", "ig", "照片墙", "ins"] },
  { id: "rulesAll", kw: ["규칙", "수칙", "주의사항", "rule", "rules", "ルール", "注意", "规则", "须知"] },
  { id: "howtoAll", kw: ["기기", "가전", "사용법", "appliance", "how to use", "家電", "使い方", "电器", "怎么用"] },
  { id: "thanks", kw: ["고마", "감사", "thank", "thanks", "ありがとう", "谢谢"] },
  { id: "hello", kw: ["안녕", "hello", "hi", "hey", "こんにちは", "你好"] },
];

const splitKw = (s) => (s || "").split(",").map((k) => k.trim().toLowerCase()).filter(Boolean);
const stepsOf = (text) => (text || "").split("\n").map((l) => l.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean);

function scoreKw(q, kws) {
  let score = 0;
  for (const k of kws) {
    if (!k) continue;
    // 짧은 영문 키워드는 단어 경계로만 매칭 (hi → this 오탐 방지)
    if (/^[a-z]{1,3}$/.test(k)) {
      if (new RegExp(`\\b${k}\\b`).test(q)) score += k.length;
    } else if (q.includes(k)) score += k.length;
  }
  return score;
}

function localAnswer(question, d, lang) {
  const L = LANGS[lang];
  const A = L.a;
  const q = question.toLowerCase();
  const candidates = [];
  BUILTIN_INTENTS.forEach((it) => candidates.push({ type: it.id, score: scoreKw(q, it.kw) }));
  const names = (item, field) => ["ko", "en", "zh"].map((l) => tx(item, field, l).toLowerCase());
  d.rules.forEach((r) => candidates.push({ type: "rule", item: r, score: scoreKw(q, [...splitKw(r.keywords), ...names(r, "title")]) * 1.1 }));
  d.appliances.forEach((a) => candidates.push({ type: "appliance", item: a, score: scoreKw(q, [...splitKw(a.keywords), ...names(a, "name")]) * 1.2 }));
  candidates.sort((x, y) => y.score - x.score);
  const best = candidates[0];
  if (!best || best.score === 0) return A.fallback(d.hostContact);

  // 번역이 비어 한국어 원문이 섞일 때만 안내 문구를 붙임
  const noteIf = (ok) => (ok ? "" : L.note);
  const rTitle = (r) => tx(r, "title", lang);
  const rDesc = (r) => tx(r, "desc", lang);
  switch (best.type) {
    case "wifi": return A.wifi(d.wifiSsid, d.wifiPw);
    case "bt": return A.bt(d.bluetooth);
    case "checkout": return A.checkout(d.checkOut);
    case "checkin": return A.checkin(d.checkIn);
    case "contact": return A.contact(d.hostContact);
    case "thanks": return A.thanks;
    case "hello": return A.hello(d.name);
    case "instagram": return A.instagram(igHandle(d.instagram), igUrl(d.instagram));
    case "rulesAll":
      return A.rulesAll(d.rules.map((r) => `· ${rTitle(r)} — ${rDesc(r)}`).join("\n")) + noteIf(d.rules.every((r) => hasTx(r, "title", lang) && hasTx(r, "desc", lang)));
    case "howtoAll":
      return A.howtoAll(d.appliances.map((a) => tx(a, "name", lang)).join(", ")) + noteIf(d.appliances.every((a) => hasTx(a, "name", lang)));
    case "rule": {
      const r = best.item;
      return A.rule({ title: rTitle(r), desc: rDesc(r) }) + noteIf(hasTx(r, "title", lang) && hasTx(r, "desc", lang));
    }
    case "appliance": {
      const a = best.item;
      const steps = stepsOf(tx(a, "steps", lang)).map((s, i) => `${i + 1}. ${s}`).join("\n");
      return A.appliance(tx(a, "name", lang), steps) + noteIf(hasTx(a, "name", lang) && hasTx(a, "steps", lang));
    }
    default: return A.fallback(d.hostContact);
  }
}

/* ---------- 실제 LLM 호출 (선택) ---------- */
function buildSystemPrompt(d, lang) {
  const info = {
    name: d.name, nameEn: d.nameEn, welcome: d.welcome, checkIn: d.checkIn, checkOut: d.checkOut,
    wifi: { ssid: d.wifiSsid, password: d.wifiPw || "(not provided — ask the host)" },
    bluetoothSpeaker: d.bluetooth, instagram: igUrl(d.instagram) || "(none)", hostContact: d.hostContact || "(message the host via the booking platform)",
    houseRules: d.rules.map((r) => ({ title: r.title, detail: r.desc })),
    appliances: d.appliances.map((a) => ({ name: a.name, steps: stepsOf(a.steps) })),
  };
  return [
    `You are the in-house concierge for "${d.name}", a boutique stay. Guests chat with you on their phone.`,
    `Always reply in ${LANGS[lang].name}, translating the house information as needed.`,
    "Keep replies short and warm: 1–4 sentences, or numbered steps for appliances.",
    "Answer only from the house information below. If the answer is not there, say so plainly and suggest contacting the host. Never invent passwords, times, prices or rules.",
    "",
    "HOUSE INFORMATION (JSON):",
    JSON.stringify(info, null, 2),
  ].join("\n");
}

const FALLBACK_MODELS = ["claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5", "claude-fable-5-2", "claude-fable-5-1"];

async function callAnthropic({ apiKey, model, system, history, lang }) {
  const { default: Anthropic } = await import("https://esm.sh/@anthropic-ai/sdk");
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const params = { model, max_tokens: 16000, system, messages: history };
  if (/^claude-(opus|sonnet|haiku|fable|mythos)-5/.test(model)) params.output_config = { effort: "low" };
  try {
    const res = FALLBACK_MODELS.includes(model)
      ? await client.beta.messages.create({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
      : await client.messages.create(params);
    if (res.stop_reason === "refusal") return LANGS[lang].a.refusal;
    return res.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new Error("Anthropic API 키가 올바르지 않아요.");
    if (e instanceof Anthropic.RateLimitError) throw new Error("요청이 너무 많아요. 잠시 후 다시 시도해 주세요.");
    if (e instanceof Anthropic.APIError) throw new Error(`Anthropic 오류 ${e.status ?? ""}: ${e.message}`);
    throw e;
  }
}

async function callOpenAI({ apiKey, model, system, history }) {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages: [{ role: "system", content: system }, ...history] }),
  });
  if (!r.ok) throw new Error(`OpenAI 오류 ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  return (j.choices?.[0]?.message?.content || "").trim();
}

/* ---------- QR 코드 (SVG) ---------- */
let qrLibPromise = null;
function loadQrLib() {
  if (!qrLibPromise) {
    qrLibPromise = import("https://esm.sh/qrcode-generator@1.4.4").then((m) => {
      const qrcode = m.default || m;
      if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
      return qrcode;
    });
  }
  return qrLibPromise;
}

function pseudoMatrix(text, n = 25) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const m = Array.from({ length: n }, () => Array.from({ length: n }, () => rnd() > 0.52));
  const finder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
      const R = r0 + r, C = c0 + c;
      if (R < 0 || C < 0 || R >= n || C >= n) continue;
      const edge = r === 0 || r === 6 || c === 0 || c === 6;
      const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      m[R][C] = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (edge || core);
    }
  };
  finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  return m;
}

function QRCode({ text, size = 96 }) {
  const [state, setState] = useState({ matrix: pseudoMatrix(text), real: false });
  useEffect(() => {
    let alive = true;
    setState({ matrix: pseudoMatrix(text), real: false });
    loadQrLib()
      .then((qrcode) => {
        const qr = qrcode(0, "M");
        qr.addData(text);
        qr.make();
        const n = qr.getModuleCount();
        const matrix = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
        if (alive) setState({ matrix, real: true });
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [text]);

  const n = state.matrix.length;
  let d = "";
  state.matrix.forEach((row, r) => row.forEach((on, c) => { if (on) d += `M${c + 2} ${r + 2}h1v1h-1z`; }));
  return (
    <svg viewBox={`0 0 ${n + 4} ${n + 4}`} width={size} height={size} shapeRendering="crispEdges" className="gs-qr" role="img" aria-label="QR code">
      <rect width={n + 4} height={n + 4} fill="#fff" />
      <path d={d} fill="#111" />
      {!state.real && <title>오프라인 미리보기 — 인터넷 연결 시 실제 QR로 바뀝니다</title>}
    </svg>
  );
}

const escWifi = (s) => (s || "").replace(/([\\;,:"])/g, "\\$1");
const qrText = (d) =>
  d.qrMode === "url" && d.guideUrl
    ? d.guideUrl
    : `WIFI:T:${d.wifiPw ? "WPA" : "nopass"};S:${escWifi(d.wifiSsid)};${d.wifiPw ? `P:${escWifi(d.wifiPw)};` : ""};`;

/* ---------- 채팅 텍스트 (**굵게** 지원) ---------- */
function RichText({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : <React.Fragment key={i}>{part}</React.Fragment>
  );
}

/* ---------- 폰트 로딩 ---------- */
function useFonts() {
  useEffect(() => {
    const hrefs = [
      "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css",
      "https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&family=Gowun+Batang:wght@400;700&display=swap",
    ];
    hrefs.forEach((href) => {
      if (document.querySelector(`link[href="${href}"]`)) return;
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = href;
      document.head.appendChild(l);
    });
  }, []);
}

/* =====================================================================
   메인 컴포넌트
   ===================================================================== */
export default function GuidebookStudio() {
  useFonts();

  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) return { ...SAMPLE, ...saved, ai: { ...SAMPLE.ai, ...(saved.ai || {}), apiKey: "" } };
    } catch (e) { /* 저장본이 깨졌으면 샘플로 시작 */ }
    return SAMPLE;
  });
  const [tab, setTab] = useState("leaflet");
  const [lang, setLang] = useState("ko");
  const [mobileTab, setMobileTab] = useState("guide");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openAppliance, setOpenAppliance] = useState(null);
  const [scale, setScale] = useState(1);
  const [overflow, setOverflow] = useState([false, false, false]);
  const [editLang, setEditLang] = useState("ko"); // 폼에서 지금 입력하는 콘텐츠 언어
  const [translating, setTranslating] = useState(false);
  const [trMsg, setTrMsg] = useState("");

  const previewRef = useRef(null);
  const chatEndRef = useRef(null);
  const panelRefs = [useRef(null), useRef(null), useRef(null)];

  const theme = THEMES[data.theme] || THEMES.butter;
  const L = LANGS[lang];
  const themeVars = { "--bg": theme.bg, "--ink": theme.ink, "--paper": theme.paper, "--accent": theme.accent, "--line": theme.line };

  // 저장 (API 키는 저장하지 않음)
  useEffect(() => {
    const { ai, ...rest } = data;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...rest, ai: { ...ai, apiKey: "" } }));
  }, [data]);

  // 리플렛 미리보기 축소 비율
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(Math.min(1, (entry.contentRect.width - 8) / 1123)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 패널 넘침 감지
  useLayoutEffect(() => {
    const f = panelRefs.map((r) => (r.current ? r.current.scrollHeight > r.current.clientHeight + 1 : false));
    setOverflow((o) => (o.join() === f.join() ? o : f));
  });

  // 언어 바꾸면 인사말부터 다시
  useEffect(() => {
    setMessages([{ role: "assistant", text: LANGS[lang].greet(data.name), local: true }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ block: "end" }); }, [messages, busy]);

  /* --- 폼 헬퍼 --- */
  const set = (key) => (e) => setData((d) => ({ ...d, [key]: e.target.value }));
  const setAi = (key) => (e) => setData((d) => ({ ...d, ai: { ...d.ai, [key]: e.target.value } }));
  const updateItem = (list, id, key, value) => setData((d) => ({ ...d, [list]: d[list].map((it) => (it.id === id ? { ...it, [key]: value } : it)) }));
  const removeItem = (list, id) => setData((d) => ({ ...d, [list]: d[list].filter((it) => it.id !== id) }));
  const moveItem = (list, id, dir) => setData((d) => {
    const arr = [...d[list]];
    const i = arr.findIndex((it) => it.id === id);
    const j = i + dir;
    if (j < 0 || j >= arr.length) return d;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    return { ...d, [list]: arr };
  });
  // 번역 가능한 필드: editLang 이 ko 면 원문, 아니면 번역본을 읽고 씀
  const getTop = (field) => (editLang === "ko" ? data[field] : data.i18n?.[editLang]?.[field] || "");
  const setTop = (field) => (e) => {
    const value = e.target.value;
    setData((d) => (editLang === "ko"
      ? { ...d, [field]: value }
      : { ...d, i18n: { ...d.i18n, [editLang]: { ...(d.i18n?.[editLang] || {}), [field]: value } } }));
  };
  const getItem = (item, field) => (editLang === "ko" ? item[field] : item.tr?.[editLang]?.[field] || "");
  const setItemField = (list, id, field, value) => {
    if (editLang === "ko") return updateItem(list, id, field, value);
    setData((d) => ({
      ...d,
      [list]: d[list].map((it) => (it.id === id ? { ...it, tr: { ...it.tr, [editLang]: { ...(it.tr?.[editLang] || {}), [field]: value } } } : it)),
    }));
  };
  const origPh = (text) => (editLang === "ko" ? undefined : `원문: ${(text || "").split("\n")[0]}`);
  const langBadge = editLang === "ko" ? "" : editLang === "en" ? " · EN" : " · 中文";

  const canAI = data.ai.provider !== "local" && !!data.ai.apiKey;
  const autoTranslate = async () => {
    setTranslating(true);
    setTrMsg("");
    try {
      const src = {
        tagline: data.tagline, welcome: data.welcome, signoff: data.signoff,
        rules: data.rules.map((r) => ({ id: r.id, title: r.title, desc: r.desc })),
        appliances: data.appliances.map((a) => ({ id: a.id, name: a.name, steps: a.steps })),
      };
      const prompt = [
        'Translate this Korean guest guide for a boutique stay into natural, warm English ("en") and Simplified Chinese ("zh").',
        'Keep the "\\n" line breaks inside steps, keep every id unchanged, and keep brand names as they are.',
        'Reply with JSON only (no code fence) in the shape {"en": <same shape as input>, "zh": <same shape as input>}.',
        "",
        JSON.stringify(src),
      ].join("\n");
      const args = {
        apiKey: data.ai.apiKey, model: data.ai.model || DEFAULT_MODELS[data.ai.provider], lang: "ko",
        system: "You are a professional hospitality translator.", history: [{ role: "user", content: prompt }],
      };
      const text = data.ai.provider === "anthropic" ? await callAnthropic(args) : await callOpenAI(args);
      const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
      const pick = (arr, id) => (arr || []).find((x) => x.id === id);
      setData((d) => ({
        ...d,
        i18n: {
          en: { tagline: json.en?.tagline || "", welcome: json.en?.welcome || "", signoff: json.en?.signoff || "" },
          zh: { tagline: json.zh?.tagline || "", welcome: json.zh?.welcome || "", signoff: json.zh?.signoff || "" },
        },
        rules: d.rules.map((r) => {
          const e = pick(json.en?.rules, r.id), z = pick(json.zh?.rules, r.id);
          return { ...r, tr: { ...r.tr, ...(e && { en: { title: e.title, desc: e.desc } }), ...(z && { zh: { title: z.title, desc: z.desc } }) } };
        }),
        appliances: d.appliances.map((a) => {
          const e = pick(json.en?.appliances, a.id), z = pick(json.zh?.appliances, a.id);
          return { ...a, tr: { ...a.tr, ...(e && { en: { name: e.name, steps: e.steps } }), ...(z && { zh: { name: z.name, steps: z.steps } }) } };
        }),
      }));
      setTrMsg("영어·중국어 번역을 채웠어요. EN / 中文 탭에서 확인하고 다듬어 주세요.");
    } catch (e) {
      setTrMsg(`번역하지 못했어요: ${e.message}`);
    } finally {
      setTranslating(false);
    }
  };

  const addRule = () => setData((d) => ({ ...d, rules: [...d.rules, { id: uid(), icon: "sparkle", title: "새 수칙", desc: "", keywords: "" }] }));
  const addAppliance = () => setData((d) => ({ ...d, appliances: [...d.appliances, { id: uid(), icon: "sparkle", name: "새 기기", steps: "", keywords: "" }] }));
  const resetSample = () => {
    if (window.confirm("입력한 내용을 지우고 안목5감도 샘플로 되돌릴까요?")) setData({ ...SAMPLE, ai: { ...data.ai } });
  };
  const printLeaflet = () => { setTab("leaflet"); setTimeout(() => window.print(), 80); };

  const copyWifi = async () => {
    try {
      await navigator.clipboard.writeText(data.wifiPw || data.wifiSsid);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch (e) { /* 클립보드 권한 없음 */ }
  };

  /* --- 채팅 --- */
  const send = async (raw) => {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    setInput("");
    const next = [...messages, { role: "user", text }];
    setMessages(next);
    setBusy(true);
    const { provider, apiKey, model } = data.ai;
    try {
      let reply;
      if (provider === "local" || !apiKey) {
        await new Promise((r) => setTimeout(r, 380));
        reply = localAnswer(text, data, lang);
        if (provider !== "local" && !apiKey) reply += lang === "ko" ? "\n\n(API 키가 없어 로컬 응답으로 답했어요.)" : "\n\n(No API key — answered locally.)";
      } else {
        const history = next.filter((m) => !m.local).map((m) => ({ role: m.role, content: m.text }));
        const args = { apiKey, model: model || DEFAULT_MODELS[provider], system: buildSystemPrompt(data, lang), history, lang };
        reply = provider === "anthropic" ? await callAnthropic(args) : await callOpenAI(args);
        if (!reply) reply = localAnswer(text, data, lang);
      }
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", text: `⚠ ${e.message}\n\n${localAnswer(text, data, lang)}`, error: true }]);
    } finally {
      setBusy(false);
    }
  };

  const qr = qrText(data);

  return (
    <div className="gs-app" style={themeVars}>
      <style>{CSS}</style>

      {/* ================= 좌측: 입력 폼 ================= */}
      <aside className="gs-form gs-no-print">
        <header className="gs-form-head">
          <div>
            <div className="gs-eyebrow">Boutique Stay OS</div>
            <h2>가이드북 스튜디오</h2>
          </div>
          <button className="gs-btn ghost" onClick={resetSample}>샘플로 초기화</button>
        </header>

        <Section title="테마">
          <div className="gs-themes">
            {Object.entries(THEMES).map(([key, t]) => (
              <button key={key} className={`gs-theme ${data.theme === key ? "on" : ""}`} onClick={() => setData((d) => ({ ...d, theme: key }))}>
                <span className="sw" style={{ background: t.bg, color: t.ink }}>Aa<i style={{ background: t.accent }} /></span>
                <b>{t.label}</b>
                <small>{t.note}</small>
              </button>
            ))}
          </div>
        </Section>

        <Section title="콘텐츠 언어">
          <div className="gs-seg">
            {[["ko", "한국어 원문"], ["en", "English"], ["zh", "中文"]].map(([k, v]) => (
              <button key={k} className={editLang === k ? "on" : ""} onClick={() => setEditLang(k)}>{v}</button>
            ))}
          </div>
          <p className="gs-hint">
            {editLang === "ko"
              ? "한국어 원문을 입력하는 중이에요. 인쇄용 리플렛은 한국어로 나와요."
              : `${editLang === "en" ? "영어" : "중국어"} 번역을 입력하는 중이에요. 소개·환영 메시지·이용 수칙·기기 사용법 칸이 이 언어로 바뀌어요. 비워 둔 칸은 게스트 화면에 한국어 원문으로 나와요.`}
          </p>
          <div className="gs-tr-row">
            <button className="gs-btn small" onClick={autoTranslate} disabled={!canAI || translating}>
              {translating ? "번역하는 중…" : "AI로 영어·중국어 자동 채우기"}
            </button>
            {!canAI && <small>맨 아래 'AI 컨시어지 연결'에 API 키를 넣으면 쓸 수 있어요.</small>}
          </div>
          {trMsg && <p className="gs-hint">{trMsg}</p>}
        </Section>

        <Section title="기본 정보">
          <Field label="숙소명"><input value={data.name} onChange={set("name")} /></Field>
          <Field label="영문명 / 부제"><input value={data.nameEn} onChange={set("nameEn")} /></Field>
          <Field label={`한 줄 소개${langBadge}`}><input value={getTop("tagline")} onChange={setTop("tagline")} placeholder={origPh(data.tagline)} /></Field>
          <Field label={`환영 메시지${langBadge}`}><textarea rows={3} value={getTop("welcome")} onChange={setTop("welcome")} placeholder={origPh(data.welcome)} /></Field>
          <div className="gs-row">
            <Field label="체크인"><input value={data.checkIn} onChange={set("checkIn")} /></Field>
            <Field label="체크아웃"><input value={data.checkOut} onChange={set("checkOut")} /></Field>
          </div>
          <Field label="호스트 연락처"><input value={data.hostContact} onChange={set("hostContact")} placeholder="예: 010-0000-0000 / 카카오톡 ID" /></Field>
          <Field label={`마무리 문구${langBadge}`}><input value={getTop("signoff")} onChange={setTop("signoff")} placeholder={origPh(data.signoff)} /></Field>
          <Field label="인스타그램"><input value={data.instagram} onChange={set("instagram")} placeholder="@계정 또는 instagram.com 링크" /></Field>
          {data.instagram && <p className="gs-hint">연결 주소: <a href={igUrl(data.instagram)} target="_blank" rel="noreferrer">{igUrl(data.instagram)}</a></p>}
        </Section>

        <Section title="연결 · QR">
          <div className="gs-row">
            <Field label="와이파이 이름"><input value={data.wifiSsid} onChange={set("wifiSsid")} /></Field>
            <Field label="와이파이 비밀번호"><input value={data.wifiPw} onChange={set("wifiPw")} placeholder="비워두면 '호스트에게 문의'" /></Field>
          </div>
          <Field label="블루투스 스피커"><input value={data.bluetooth} onChange={set("bluetooth")} /></Field>
          <Field label="QR 코드 내용">
            <select value={data.qrMode} onChange={set("qrMode")}>
              <option value="wifi">와이파이 자동 연결</option>
              <option value="url">모바일 가이드 링크</option>
            </select>
          </Field>
          {data.qrMode === "url" && <Field label="모바일 가이드 URL"><input value={data.guideUrl} onChange={set("guideUrl")} placeholder="https://" /></Field>}
          {data.qrMode === "wifi" && !data.wifiPw && <p className="gs-hint">비밀번호를 비워 두면 QR은 '비밀번호 없는 와이파이'로 만들어져요. 실제 비밀번호를 넣어야 찍자마자 연결돼요.</p>}
        </Section>

        <Section title={`이용 수칙${langBadge}`} action={<button className="gs-btn small" onClick={addRule}>+ 추가</button>}>
          {data.rules.map((r, i) => (
            <div className="gs-item" key={r.id}>
              <div className="gs-item-head">
                <IconPicker value={r.icon} onChange={(v) => updateItem("rules", r.id, "icon", v)} />
                <input className="gs-item-title" value={getItem(r, "title")} onChange={(e) => setItemField("rules", r.id, "title", e.target.value)} placeholder={origPh(r.title)} />
                <ItemTools onUp={() => moveItem("rules", r.id, -1)} onDown={() => moveItem("rules", r.id, 1)} onRemove={() => removeItem("rules", r.id)} first={i === 0} last={i === data.rules.length - 1} />
              </div>
              <textarea rows={2} value={getItem(r, "desc")} onChange={(e) => setItemField("rules", r.id, "desc", e.target.value)} placeholder={origPh(r.desc) || "설명"} />
              <details className="gs-kw"><summary>컨시어지 키워드</summary>
                <input value={r.keywords} onChange={(e) => updateItem("rules", r.id, "keywords", e.target.value)} placeholder="쉼표로 구분 (한/영/중)" />
              </details>
            </div>
          ))}
        </Section>

        <Section title={`기기 사용법${langBadge}`} action={<button className="gs-btn small" onClick={addAppliance}>+ 추가</button>}>
          {data.appliances.map((a, i) => (
            <div className="gs-item" key={a.id}>
              <div className="gs-item-head">
                <IconPicker value={a.icon} onChange={(v) => updateItem("appliances", a.id, "icon", v)} />
                <input className="gs-item-title" value={getItem(a, "name")} onChange={(e) => setItemField("appliances", a.id, "name", e.target.value)} placeholder={origPh(a.name)} />
                <ItemTools onUp={() => moveItem("appliances", a.id, -1)} onDown={() => moveItem("appliances", a.id, 1)} onRemove={() => removeItem("appliances", a.id)} first={i === 0} last={i === data.appliances.length - 1} />
              </div>
              <textarea rows={4} value={getItem(a, "steps")} onChange={(e) => setItemField("appliances", a.id, "steps", e.target.value)} placeholder={origPh(a.steps) || "한 줄에 한 단계씩"} />
              <details className="gs-kw"><summary>컨시어지 키워드</summary>
                <input value={a.keywords} onChange={(e) => updateItem("appliances", a.id, "keywords", e.target.value)} placeholder="쉼표로 구분 (한/영/중)" />
              </details>
            </div>
          ))}
        </Section>

        <Section title="AI 컨시어지 연결">
          <Field label="응답 방식">
            <select value={data.ai.provider} onChange={setAi("provider")}>
              <option value="local">로컬 응답 (API 키 없이 키워드 매칭)</option>
              <option value="anthropic">Anthropic Claude</option>
              <option value="openai">OpenAI</option>
            </select>
          </Field>
          {data.ai.provider !== "local" && (
            <>
              <Field label="API 키"><input type="password" value={data.ai.apiKey} onChange={setAi("apiKey")} placeholder="sk-…" autoComplete="off" /></Field>
              <Field label="모델"><input value={data.ai.model} onChange={setAi("model")} placeholder={DEFAULT_MODELS[data.ai.provider]} /></Field>
              <p className="gs-hint">키는 이 브라우저 메모리에만 있고 저장되지 않아요. 브라우저에서 바로 호출하는 방식이라 테스트용으로만 쓰고, 게스트에게 공개할 땐 서버를 거쳐 호출하세요.</p>
            </>
          )}
        </Section>
      </aside>

      {/* ================= 우측: 미리보기 ================= */}
      <main className="gs-preview">
        <div className="gs-toolbar gs-no-print">
          <div className="gs-tabs">
            <button className={tab === "leaflet" ? "on" : ""} onClick={() => setTab("leaflet")}>인쇄용 3단 리플렛</button>
            <button className={tab === "mobile" ? "on" : ""} onClick={() => setTab("mobile")}>모바일 게스트 뷰 · AI 컨시어지</button>
          </div>
          <button className="gs-btn primary" onClick={printLeaflet}>인쇄 / PDF 저장</button>
        </div>

        {/* --- 탭1: 리플렛 (인쇄 시 항상 출력) --- */}
        <div ref={previewRef} className={`gs-leaflet-area ${tab === "leaflet" ? "" : "gs-screen-hidden"}`}>
          {overflow.some(Boolean) && (
            <div className="gs-warn gs-no-print">
              {overflow.map((o, i) => (o ? `패널 ${i + 1}` : null)).filter(Boolean).join(", ")} 내용이 넘쳐요. 문장을 줄이거나 항목을 덜어 주세요.
            </div>
          )}
          <div className="gs-leaflet-outer" style={{ width: 1123 * scale, height: 794 * scale }}>
            <div className="gs-leaflet" style={{ transform: `scale(${scale})` }}>
              {/* 패널 1 */}
              <section className={`gs-panel p1 ${overflow[0] ? "over" : ""}`} ref={panelRefs[0]}>
                <div className="gs-kicker">Welcome to</div>
                <h1 className="gs-title">{data.name}</h1>
                <div className="gs-sub">{data.nameEn}</div>
                <HeroDoodle />
                <p className="gs-tagline">{data.tagline}</p>
                <p className="gs-welcome">{data.welcome}</p>
                <div className="gs-times">
                  <div><span>CHECK-IN</span><b>{data.checkIn}</b></div>
                  <div><span>CHECK-OUT</span><b>{data.checkOut}</b></div>
                </div>
                <div className="gs-connect">
                  <div className="gs-conn-row"><Icon name="wifi" size={20} /><div><span>Wi-Fi</span><b>{data.wifiSsid}</b><em>{data.wifiPw ? `PW ${data.wifiPw}` : "PW 호스트에게 문의"}</em></div></div>
                  <div className="gs-conn-row"><Icon name="bluetooth" size={20} /><div><span>Bluetooth</span><b>{data.bluetooth}</b></div></div>
                </div>
                <div className="gs-qr-row">
                  <QRCode text={qr} size={78} />
                  <div className="gs-qr-cap">
                    <b>{data.qrMode === "url" && data.guideUrl ? "모바일 가이드 & AI 컨시어지" : "찍으면 와이파이 연결"}</b>
                    <span>{data.qrMode === "url" && data.guideUrl ? "궁금한 건 폰으로 물어보세요 →" : "카메라를 QR에 대 보세요 →"}</span>
                  </div>
                </div>
              </section>

              {/* 패널 2 */}
              <section className={`gs-panel p2 ${overflow[1] ? "over" : ""}`} ref={panelRefs[1]}>
                <div className="gs-panel-head">
                  <div className="gs-kicker">House Rules</div>
                  <h3>함께 지켜 주세요</h3>
                </div>
                <ul className="gs-rules">
                  {data.rules.map((r) => (
                    <li key={r.id}>
                      <span className="gs-rule-ico"><Icon name={r.icon} size={30} /></span>
                      <div><b>{r.title}</b><p>{r.desc}</p></div>
                    </li>
                  ))}
                </ul>
                <div className="gs-panel-foot">
                  <span className="gs-hand">{data.signoff}</span>
                  {igHandle(data.instagram) && <span className="gs-ig"><Icon name="instagram" size={16} />@{igHandle(data.instagram)}</span>}
                  {data.hostContact && <small>Host · {data.hostContact}</small>}
                </div>
              </section>

              {/* 패널 3 */}
              <section className={`gs-panel p3 ${overflow[2] ? "over" : ""}`} ref={panelRefs[2]}>
                <div className="gs-panel-head">
                  <div className="gs-kicker">How-To</div>
                  <h3>이렇게 쓰면 돼요</h3>
                </div>
                <div className="gs-howto">
                  {data.appliances.map((a) => (
                    <div className="gs-app-card" key={a.id}>
                      <div className="gs-app-name"><Icon name={a.icon} size={22} /><b>{a.name}</b></div>
                      <ol>{stepsOf(a.steps).map((s, i) => <li key={i}>{s}</li>)}</ol>
                    </div>
                  ))}
                </div>
              </section>
              <i className="gs-fold f1" /><i className="gs-fold f2" />
            </div>
          </div>
          <p className="gs-print-hint gs-no-print">A4 가로 · 여백 없음 · 배경 그래픽 켜기로 인쇄하면 3단으로 접을 수 있어요.</p>
        </div>

        {/* --- 탭2: 모바일 게스트 뷰 --- */}
        {tab === "mobile" && (
          <div className="gs-mobile-area gs-no-print">
            <div className="gs-phone">
              <div className="gs-phone-top">
                <div>
                  <div className="gs-m-kicker">{data.nameEn}</div>
                  <div className="gs-m-title">{data.name}</div>
                </div>
                <select className="gs-lang" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
                  {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>

              <div className="gs-phone-body">
                {mobileTab === "guide" ? (
                  <div className="gs-m-guide">
                    <div className="gs-m-hero"><HeroDoodle /></div>
                    <p className="gs-m-tagline">{txTop(data, "tagline", lang)}</p>
                    <p className="gs-m-welcome">{txTop(data, "welcome", lang)}</p>
                    <div className="gs-m-times">
                      <div><span>{L.checkIn}</span><b>{data.checkIn}</b></div>
                      <div><span>{L.checkOut}</span><b>{data.checkOut}</b></div>
                    </div>
                    <div className="gs-m-card">
                      <Icon name="wifi" size={22} />
                      <div className="grow"><span>{L.wifi}</span><b>{data.wifiSsid}</b><em>{L.password} · {data.wifiPw || L.noPw}</em></div>
                      <button className="gs-chip" onClick={copyWifi}>{copied ? L.copied : L.copy}</button>
                    </div>
                    <div className="gs-m-card">
                      <Icon name="bluetooth" size={22} />
                      <div className="grow"><span>{L.bluetooth}</span><b>{data.bluetooth}</b></div>
                    </div>
                    <h4>{L.rules}</h4>
                    {data.rules.map((r) => (
                      <div className="gs-m-rule" key={r.id}><Icon name={r.icon} size={22} /><div><b>{tx(r, "title", lang)}</b><p>{tx(r, "desc", lang)}</p></div></div>
                    ))}
                    <h4>{L.howto}</h4>
                    {data.appliances.map((a) => (
                      <div className={`gs-m-acc ${openAppliance === a.id ? "open" : ""}`} key={a.id}>
                        <button onClick={() => setOpenAppliance(openAppliance === a.id ? null : a.id)}>
                          <Icon name={a.icon} size={20} /><b>{tx(a, "name", lang)}</b><span>{openAppliance === a.id ? "−" : "+"}</span>
                        </button>
                        {openAppliance === a.id && <ol>{stepsOf(tx(a, "steps", lang)).map((s, i) => <li key={i}>{s}</li>)}</ol>}
                      </div>
                    ))}
                    {igUrl(data.instagram) && (
                      <a className="gs-m-ig" href={igUrl(data.instagram)} target="_blank" rel="noreferrer">
                        <Icon name="instagram" size={22} />
                        <div className="grow"><span>Instagram</span><b>@{igHandle(data.instagram)}</b></div>
                        <span>↗</span>
                      </a>
                    )}
                    <p className="gs-m-signoff">{txTop(data, "signoff", lang)}</p>
                    <button className="gs-m-ask" onClick={() => setMobileTab("chat")}>{L.concierge} →</button>
                  </div>
                ) : (
                  <div className="gs-chat">
                    <div className="gs-chat-log">
                      {messages.map((m, i) => (
                        <div key={i} className={`gs-bubble ${m.role} ${m.error ? "err" : ""}`}><RichText text={m.text} /></div>
                      ))}
                      {busy && <div className="gs-bubble assistant typing">{L.thinking}</div>}
                      <div ref={chatEndRef} />
                    </div>
                    <div className="gs-chips">
                      {L.chips.map((c) => <button key={c} className="gs-chip" onClick={() => send(c)} disabled={busy}>{c}</button>)}
                    </div>
                    <form className="gs-chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
                      <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={L.placeholder} />
                      <button type="submit" disabled={busy || !input.trim()}>{L.send}</button>
                    </form>
                  </div>
                )}
              </div>

              <nav className="gs-phone-nav">
                <button className={mobileTab === "guide" ? "on" : ""} onClick={() => setMobileTab("guide")}><Icon name="house" size={20} />{L.guide}</button>
                <button className={mobileTab === "chat" ? "on" : ""} onClick={() => setMobileTab("chat")}><Icon name="sparkle" size={20} />{L.concierge}</button>
              </nav>
            </div>
            <p className="gs-mobile-note">
              {data.ai.provider === "local" ? "지금은 로컬 응답 모드예요. 입력한 안내문에서 키워드를 찾아 답해요." : `${data.ai.provider === "anthropic" ? "Claude" : "OpenAI"} 실호출 모드${data.ai.apiKey ? "" : " (API 키를 넣으면 실제로 호출해요)"}`}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

/* ---------- 폼 부품 ---------- */
function Section({ title, action, children }) {
  return (
    <section className="gs-section">
      <div className="gs-section-head"><h3>{title}</h3>{action}</div>
      {children}
    </section>
  );
}

function Field({ label, children }) {
  return <label className="gs-field"><span>{label}</span>{children}</label>;
}

function IconPicker({ value, onChange }) {
  return (
    <label className="gs-iconpick" title="아이콘 선택">
      <Icon name={value} size={22} />
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(ICON_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </label>
  );
}

function ItemTools({ onUp, onDown, onRemove, first, last }) {
  return (
    <div className="gs-item-tools">
      <button onClick={onUp} disabled={first} aria-label="위로">↑</button>
      <button onClick={onDown} disabled={last} aria-label="아래로">↓</button>
      <button onClick={onRemove} aria-label="삭제">✕</button>
    </div>
  );
}

/* ---------- 스타일 ---------- */
const CSS = `
.gs-app{--ui:#1d1d1b;--ui-soft:#6b6a65;--ui-line:#e4e1d8;display:grid;grid-template-columns:420px 1fr;height:100vh;font-family:Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;color:var(--ui);background:#efede7}
.gs-app *{box-sizing:border-box}
.gs-app button{font:inherit;cursor:pointer}
.gs-app input,.gs-app textarea,.gs-app select{font:inherit;color:var(--ui)}

/* 폼 */
.gs-form{overflow-y:auto;background:#faf9f6;border-right:1px solid var(--ui-line);padding:20px 20px 60px}
.gs-form-head{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px}
.gs-form-head h2{margin:2px 0 0;font-size:20px;letter-spacing:-.02em}
.gs-eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--ui-soft)}
.gs-section{padding:16px 0;border-top:1px solid var(--ui-line)}
.gs-section:first-of-type{border-top:0}
.gs-section-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
.gs-section-head h3{margin:0;font-size:13px;font-weight:700;letter-spacing:.02em}
.gs-field{display:block;margin-bottom:10px;flex:1;min-width:0}
.gs-field>span{display:block;font-size:12px;color:var(--ui-soft);margin-bottom:4px}
.gs-form input,.gs-form textarea,.gs-form select{width:100%;padding:8px 10px;border:1px solid var(--ui-line);border-radius:8px;background:#fff;font-size:13.5px;line-height:1.45}
.gs-form textarea{resize:vertical}
.gs-form input:focus,.gs-form textarea:focus,.gs-form select:focus{outline:2px solid #1d1d1b22;border-color:#1d1d1b55}
.gs-row{display:flex;gap:10px}
.gs-hint{font-size:12px;color:var(--ui-soft);line-height:1.5;margin:2px 0 0;background:#f2efe6;padding:8px 10px;border-radius:8px}
.gs-themes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.gs-theme{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:8px;border:1px solid var(--ui-line);border-radius:10px;background:#fff;text-align:left}
.gs-theme.on{border-color:#1d1d1b;box-shadow:0 0 0 1px #1d1d1b}
.gs-theme .sw{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:44px;border-radius:6px;font-family:"Gowun Batang",serif;font-weight:700;font-size:18px}
.gs-theme .sw i{position:absolute;right:6px;bottom:6px;width:10px;height:10px;border-radius:50%}
.gs-theme b{font-size:12px}
.gs-theme small{font-size:11px;color:var(--ui-soft)}
.gs-item{border:1px solid var(--ui-line);border-radius:10px;padding:10px;margin-bottom:8px;background:#fff}
.gs-item-head{display:flex;gap:6px;align-items:center;margin-bottom:6px}
.gs-form .gs-item-title{font-weight:600}
.gs-iconpick{position:relative;flex:0 0 38px;height:38px;border:1px solid var(--ui-line);border-radius:8px;display:flex;align-items:center;justify-content:center;background:#faf9f6}
.gs-form .gs-iconpick select{position:absolute;inset:0;opacity:0;cursor:pointer;padding:0}
.gs-item-tools{display:flex;gap:2px}
.gs-item-tools button{width:26px;height:30px;border:0;background:transparent;border-radius:6px;color:var(--ui-soft)}
.gs-item-tools button:hover:not(:disabled){background:#f0ede5;color:var(--ui)}
.gs-item-tools button:disabled{opacity:.3;cursor:default}
.gs-kw{margin-top:6px}
.gs-kw summary{font-size:12px;color:var(--ui-soft);cursor:pointer}
.gs-kw input{margin-top:6px;font-size:12px!important}
.gs-btn{border:1px solid var(--ui-line);background:#fff;border-radius:999px;padding:8px 14px;font-size:13px}
.gs-btn.small{padding:4px 10px;font-size:12px}
.gs-btn.ghost{background:transparent}
.gs-btn.primary{background:#1d1d1b;color:#fff;border-color:#1d1d1b}

/* 미리보기 */
.gs-preview{overflow:auto;padding:20px 28px 40px;min-width:0}
.gs-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;flex-wrap:wrap}
.gs-tabs{display:flex;background:#e3e0d7;border-radius:999px;padding:3px}
.gs-tabs button{border:0;background:transparent;padding:7px 14px;border-radius:999px;font-size:13px;color:var(--ui-soft)}
.gs-tabs button.on{background:#fff;color:var(--ui);box-shadow:0 1px 2px #0001}
.gs-warn{background:#fff4e0;border:1px solid #f0c27a;color:#7a4a00;font-size:13px;padding:8px 12px;border-radius:8px;margin-bottom:12px}
.gs-print-hint{font-size:12px;color:var(--ui-soft);margin-top:12px}
.gs-leaflet-outer{position:relative}

/* ===== 리플렛 ===== */
.gs-leaflet{position:absolute;left:0;top:0;transform-origin:0 0;width:297mm;height:210mm;display:grid;grid-template-columns:repeat(3,1fr);background:var(--bg);color:var(--ink);box-shadow:0 12px 40px #0002;font-family:Pretendard,"Apple SD Gothic Neo",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;overflow:hidden}
.gs-panel{position:relative;height:210mm;padding:12mm 10mm 10mm;overflow:hidden;display:flex;flex-direction:column}
.gs-panel.over{box-shadow:inset 0 -6px 0 #e5533d88}
.gs-fold{position:absolute;top:0;bottom:0;width:0;border-left:1px dashed var(--line)}
.gs-fold.f1{left:99mm}.gs-fold.f2{left:198mm}
.gs-kicker{font-family:"Gaegu",cursive;font-size:15pt;line-height:1;color:var(--accent);font-weight:700}
.gs-title{font-family:"Gowun Batang",serif;font-size:30pt;line-height:1.05;margin:3mm 0 1mm;letter-spacing:-.02em;font-weight:700}
.gs-sub{font-size:7.5pt;letter-spacing:.32em;font-weight:600;opacity:.75}
.gs-hero{width:100%;height:auto;margin:4mm 0 2mm;color:var(--ink)}
.gs-tagline{font-family:"Gowun Batang",serif;font-size:10.5pt;margin:0 0 2.5mm;font-weight:700}
.gs-welcome{font-size:8.6pt;line-height:1.65;margin:0 0 4mm;opacity:.88;word-break:keep-all}
.gs-times{display:grid;grid-template-columns:1fr 1fr;border:1.6px solid var(--ink);border-radius:3mm;margin-bottom:3.5mm;overflow:hidden}
.gs-times div{padding:2.2mm 3mm}
.gs-times div+div{border-left:1.6px solid var(--ink)}
.gs-times span,.gs-conn-row span{display:block;font-size:6.5pt;letter-spacing:.18em;font-weight:700;opacity:.7}
.gs-times b{font-family:"Gowun Batang",serif;font-size:17pt;line-height:1.15}
.gs-connect{display:grid;gap:2mm;margin-bottom:3.5mm}
.gs-conn-row{display:flex;gap:2.5mm;align-items:flex-start}
.gs-conn-row svg{flex:0 0 auto;margin-top:1mm}
.gs-conn-row b{font-size:10pt;margin-right:2mm}
.gs-conn-row em{font-style:normal;font-size:8.4pt;opacity:.8}
.gs-qr-row{margin-top:auto;display:flex;gap:3.5mm;align-items:center;background:var(--paper);border-radius:3mm;padding:2.5mm}
.gs-qr{flex:0 0 auto;border-radius:1.5mm}
.gs-qr-cap b{display:block;font-size:9pt;margin-bottom:1mm}
.gs-qr-cap span{font-family:"Gaegu",cursive;font-size:11pt}
.gs-panel-head{margin-bottom:5mm}
.gs-panel-head h3{font-family:"Gowun Batang",serif;font-size:17pt;margin:2mm 0 0;font-weight:700;letter-spacing:-.01em}
.gs-rules{list-style:none;margin:0;padding:0;display:grid;gap:3.2mm}
.gs-rules li{display:flex;gap:3mm;align-items:flex-start;padding-bottom:3.2mm;border-bottom:1px solid var(--line)}
.gs-rules li:last-child{border-bottom:0}
.gs-rule-ico{flex:0 0 12mm;height:12mm;border-radius:50%;background:var(--paper);display:flex;align-items:center;justify-content:center}
.gs-rules b{font-size:10.5pt;display:block;margin:1mm 0 .8mm}
.gs-rules p{font-size:8.3pt;line-height:1.55;margin:0;opacity:.85;word-break:keep-all}
.gs-panel-foot{margin-top:auto;padding-top:4mm}
.gs-hand{display:block;font-family:"Gaegu",cursive;font-size:15pt;color:var(--accent);transform:rotate(-2deg);transform-origin:left}
.gs-panel-foot small{display:block;font-size:7.5pt;opacity:.7;margin-top:1.5mm}
.gs-howto{display:grid;gap:3mm}
.gs-app-card{background:var(--paper);border-radius:3mm;padding:3mm 3.5mm}
.gs-app-name{display:flex;align-items:center;gap:2mm;margin-bottom:1.5mm}
.gs-app-name b{font-size:10pt}
.gs-app-card ol{margin:0;padding:0;list-style:none;counter-reset:s}
.gs-app-card li{counter-increment:s;position:relative;padding-left:5.5mm;font-size:8pt;line-height:1.5;margin:.7mm 0;word-break:keep-all}
.gs-app-card li::before{content:counter(s);position:absolute;left:0;top:.35mm;width:4mm;height:4mm;border-radius:50%;background:var(--ink);color:var(--bg);font-size:6.3pt;font-weight:700;display:flex;align-items:center;justify-content:center}

/* ===== 모바일 ===== */
.gs-mobile-area{display:flex;flex-direction:column;align-items:center;padding-top:4px}
.gs-mobile-note{font-size:12px;color:var(--ui-soft);margin-top:12px}
.gs-phone{width:370px;height:760px;border:10px solid #1b1b1a;border-radius:44px;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px #0003}
.gs-phone-top{display:flex;justify-content:space-between;align-items:flex-start;padding:26px 18px 12px}
.gs-m-kicker{font-size:10px;letter-spacing:.26em;font-weight:700;opacity:.7}
.gs-m-title{font-family:"Gowun Batang",serif;font-size:24px;font-weight:700;letter-spacing:-.02em}
.gs-lang{border:1.5px solid var(--ink);background:transparent;color:var(--ink);border-radius:999px;padding:5px 8px;font-size:12px;font-weight:600}
.gs-phone-body{flex:1;overflow-y:auto;min-height:0}
.gs-m-guide{padding:0 16px 20px}
.gs-m-hero svg{width:100%;height:auto;color:var(--ink)}
.gs-m-times{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
.gs-m-times div,.gs-m-card,.gs-m-rule,.gs-m-acc{background:var(--paper);border-radius:14px}
.gs-m-times div{padding:10px 12px}
.gs-m-times span,.gs-m-card span{display:block;font-size:11px;opacity:.7}
.gs-m-times b{font-family:"Gowun Batang",serif;font-size:22px}
.gs-m-card{display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:8px}
.gs-m-card .grow{flex:1;min-width:0}
.gs-m-card b{display:block;font-size:15px}
.gs-m-card em{font-style:normal;font-size:12px;opacity:.8}
.gs-m-guide h4{font-family:"Gaegu",cursive;font-size:20px;color:var(--accent);margin:18px 0 8px}
.gs-m-rule{display:flex;gap:10px;padding:12px;margin-bottom:8px}
.gs-m-rule svg{flex:0 0 auto}
.gs-m-rule b{font-size:14px}
.gs-m-rule p{margin:3px 0 0;font-size:12.5px;line-height:1.5;opacity:.85}
.gs-m-acc{margin-bottom:8px;overflow:hidden}
.gs-m-acc button{width:100%;display:flex;align-items:center;gap:10px;padding:12px;background:none;border:0;color:var(--ink);text-align:left}
.gs-m-acc button b{flex:1;font-size:14px}
.gs-m-acc button span{font-size:18px}
.gs-m-acc ol{margin:0;padding:0 14px 12px 34px;font-size:13px;line-height:1.6}
.gs-m-tagline{font-family:"Gowun Batang",serif;font-weight:700;font-size:16px;margin:6px 0 4px}
.gs-m-welcome{font-size:13px;line-height:1.65;opacity:.85;margin:0 0 8px;word-break:keep-all}
.gs-m-ig{display:flex;align-items:center;gap:10px;padding:12px;margin-top:18px;border:1.5px solid var(--ink);border-radius:14px;color:var(--ink);text-decoration:none}
.gs-m-ig .grow{flex:1}
.gs-m-ig span{display:block;font-size:11px;opacity:.7}
.gs-m-ig b{font-size:15px}
.gs-m-signoff{font-family:"Gaegu",cursive;font-size:19px;color:var(--accent);text-align:center;margin:18px 0 0}
.gs-ig{display:flex;align-items:center;gap:1.5mm;font-size:8.5pt;font-weight:600;margin-top:2.5mm}
.gs-seg{display:flex;background:#ebe8df;border-radius:999px;padding:3px;margin-bottom:8px}
.gs-seg button{flex:1;border:0;background:transparent;padding:6px 0;border-radius:999px;font-size:12.5px;color:var(--ui-soft)}
.gs-seg button.on{background:#fff;color:var(--ui);box-shadow:0 1px 2px #0001;font-weight:600}
.gs-tr-row{display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap}
.gs-tr-row small{font-size:11.5px;color:var(--ui-soft)}
.gs-btn:disabled{opacity:.45;cursor:default}
.gs-m-ask{width:100%;margin-top:14px;padding:14px;border:0;border-radius:14px;background:var(--ink);color:var(--bg);font-weight:700;font-size:14px}
.gs-chat{display:flex;flex-direction:column;height:100%}
.gs-chat-log{flex:1;overflow-y:auto;padding:6px 14px 10px;display:flex;flex-direction:column;gap:8px}
.gs-bubble{max-width:84%;padding:10px 12px;border-radius:16px;font-size:13.5px;line-height:1.55;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere}
.gs-bubble.assistant{background:var(--paper);align-self:flex-start;border-bottom-left-radius:4px}
.gs-bubble.user{background:var(--ink);color:var(--bg);align-self:flex-end;border-bottom-right-radius:4px}
.gs-bubble.err{border:1px solid #e5533d}
.gs-bubble.typing{opacity:.6;font-style:italic}
.gs-chips{display:flex;gap:6px;overflow-x:auto;padding:4px 14px 8px;flex:0 0 auto;scrollbar-width:none}
.gs-chips::-webkit-scrollbar{display:none}
.gs-chip{flex:0 0 auto;border:1.5px solid var(--ink);background:transparent;color:var(--ink);border-radius:999px;padding:5px 10px;font-size:12px;white-space:nowrap}
.gs-chip:disabled{opacity:.4}
.gs-chat-input{display:flex;gap:6px;padding:8px 12px 10px;flex:0 0 auto}
.gs-chat-input input{flex:1;min-width:0;border:1.5px solid var(--ink);border-radius:999px;padding:10px 14px;background:var(--paper);color:var(--ink);font-size:13.5px;outline:none}
.gs-chat-input button{border:0;border-radius:999px;padding:0 14px;background:var(--accent);color:#fff;font-weight:700;font-size:13px}
.gs-chat-input button:disabled{opacity:.4}
.gs-phone-nav{display:grid;grid-template-columns:1fr 1fr;border-top:1.5px solid var(--line);flex:0 0 auto}
.gs-phone-nav button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0 12px;background:none;border:0;color:var(--ink);opacity:.45;font-size:11px;font-weight:600}
.gs-phone-nav button.on{opacity:1}

@media screen{.gs-screen-hidden{display:none}}
@media (max-width:1000px){.gs-app{grid-template-columns:1fr;height:auto}.gs-form{border-right:0;border-bottom:1px solid var(--ui-line)}.gs-preview{overflow:visible}}

/* ===== 인쇄: 리플렛만 ===== */
@media print{
  @page{size:A4 landscape;margin:0}
  html,body{margin:0!important;padding:0!important;background:#fff!important}
  .gs-no-print{display:none!important}
  .gs-app{display:block!important;height:auto!important;background:none!important}
  .gs-preview{padding:0!important;overflow:visible!important}
  .gs-leaflet-area{display:block!important}
  .gs-leaflet-outer{width:auto!important;height:auto!important}
  .gs-leaflet{position:static!important;transform:none!important;box-shadow:none!important}
  .gs-panel.over{box-shadow:none}
  .gs-fold{display:none}
}
`;
