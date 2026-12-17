import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from "react";

/* =====================================================================
   Boutique Stay OS · Guidebook Studio (2단계)
   - 좌: 숙소 정보 / 매뉴얼 입력 폼 (한국어 원문 + EN / 中文 번역)
   - 우: [인쇄용 리플렛] 앞면·뒷면 3단 접지 6패널 / [모바일 게스트 뷰 & AI 컨시어지 테스트]
   - 인쇄: 앞면 1쪽 + 뒷면 1쪽 = 2쪽 PDF (A4 가로, 재단 여백 선택)
   ===================================================================== */

const STORAGE_KEY = "boutique-stay-os.guide.v8";
const SAVED_KEY = "boutique-stay-os.saved.v1"; // 저장된 숙소 목록
const KAKAO_JS_KEY = ""; // 카카오 디벨로퍼스 JavaScript 키를 넣으면 실제 로그인을 붙일 수 있어요
const MM = 3.7795; // 1mm = 3.7795px (96dpi)

const THEMES = {
  butter: { label: "Butter Yellow", note: "위트 있는 일러스트 감성", bg: "#F5DF7A", ink: "#1E1E1E", paper: "#FBEDAA", accent: "#E5533D", line: "rgba(30,30,30,.2)" },
  mint: { label: "Soft Mint", note: "연한 민트 · 산뜻", bg: "#D6EEE3", ink: "#1F2D28", paper: "#EDF8F2", accent: "#E0674F", line: "rgba(31,45,40,.18)" },
};

/* A3 반접지 책자: A3 가로 한 장(420×297mm)을 반으로 접으면 A4(210×297mm) 4면.
   겉면 = [4p 뒷표지 | 1p 앞표지], 속면 = [2p 이용수칙 | 3p 가전 가이드] */
const PAGE_W = 210;
const PAGE_H = 297;
/* A4 3단 롤 접지: 안으로 접혀 들어가는 날개 패널은 2~3mm 좁아야 종이가 울지 않아요. */
const TRI_W = { outside: [97, 100, 100], inside: [100, 100, 97] };
const FORMATS = {
  tri: { label: "A4 3단 접지", sub: "6패널 · 콤팩트 요약용", good: "한 장에 핵심만, 집 프린터로도 출력 쉬움", bad: "단 폭이 99mm라 글과 그림이 작아요" },
  book: { label: "A3 양면 반접지", sub: "A4 4면 책자 · 상세 가이드용", good: "여백이 넓고 그림·설명을 크게 실을 수 있음", bad: "A3 양면 인쇄가 필요해 인쇄소 이용 권장" },
};
const ART_MODES = {
  line: { label: "깔끔한 라인 일러스트", sub: "같은 굵기의 단순한 선 그림" },
  none: { label: "일러스트 없음", sub: "타이포·번호·구분선 중심 미니멀" },
};

/* ---------- 작은 라인 아이콘 (폼·모바일·비품용) ---------- */
const ICON_PATHS = {
  umbrella: (<><path d="M6 24a18 18 0 0 1 36 0z" /><path d="M24 24v13a4 4 0 0 1-8 0" /><path d="M24 6v2" /></>),
  basket: (<><path d="M7 20h34l-4 19H11z" /><path d="M15 20l6-11M33 20l-6-11" /><path d="M17 27v6M24 27v6M31 27v6" /></>),
  lock: (<><rect x="11" y="21" width="26" height="19" rx="3" /><path d="M17 21v-5a7 7 0 0 1 14 0v5" /><path d="M24 29v4" /></>),
  thermo: (<><path d="M20 29V10a4 4 0 0 1 8 0v19a7 7 0 1 1-8 0z" /><path d="M24 16v15" /><path d="M33 13h6M33 19h4M33 25h6" /></>),
  stairs: (<><path d="M7 40h9v-8h8v-8h8v-8h9" /><path d="M7 40h34" /></>),
  phone: (<><path d="M14 7h7l3 9-4.5 3a22 22 0 0 0 9.5 9.5l3-4.5 9 3v7a4 4 0 0 1-4 4C21 38 10 27 10 11a4 4 0 0 1 4-4z" /></>),
  copy: (<><rect x="15" y="15" width="22" height="24" rx="3" /><path d="M11 33V12a3 3 0 0 1 3-3h17" /></>),
  noSmoke: (<><circle cx="24" cy="24" r="19" /><path d="M10.6 10.6l26.8 26.8" /><rect x="11" y="22" width="21" height="5" rx="1" /></>),
  moon: (<><path d="M29 9a15 15 0 1 0 10 25A12.5 12.5 0 0 1 29 9z" /><path d="M33 12h6l-6 7h6" /></>),
  trash: (<><path d="M12 16h24l-2.2 24H14.2z" /><path d="M8.5 16h31" /><path d="M19 16v-4h10v4" /></>),
  brick: (<><rect x="6" y="11" width="36" height="26" rx="1.5" /><path d="M6 19.7h36M6 28.3h36M18 11v8.7M30 11v8.7M12 19.7v8.6M24 19.7v8.6M36 19.7v8.6" /></>),
  door: (<><path d="M12 42V8h24v34" /><path d="M7 42h34" /><circle cx="30" cy="26" r="1.6" fill="currentColor" /></>),
  house: (<><path d="M8 22L24 9l16 13" /><path d="M12 19v20h24V19" /><path d="M21 39V28h6v11" /></>),
  key: (<><circle cx="15" cy="24" r="7" /><path d="M22 24h18M34 24v6M39.5 24v5" /></>),
  coffee: (<><path d="M10 18h22v10a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" /><path d="M32 21h3a4 4 0 0 1 0 8h-3" /><path d="M16 7.5c0 3 2 3.5 2 6.5M22.5 7.5c0 3 2 3.5 2 6.5" /></>),
  water: (<><path d="M24 6c6 9 12 15 12 22a12 12 0 0 1-24 0c0-7 6-13 12-22z" /></>),
  record: (<><circle cx="22" cy="27" r="15" /><circle cx="22" cy="27" r="3.5" /><path d="M39 6v15l-7 7" /></>),
  projector: (<><rect x="5" y="16" width="31" height="16" rx="3" /><circle cx="15.5" cy="24" r="5" /><path d="M36 20l8-5v18l-8-5" /></>),
  wifi: (<><path d="M6 19a26 26 0 0 1 36 0" /><path d="M12 25.5a17 17 0 0 1 24 0" /><path d="M18 32a8.5 8.5 0 0 1 12 0" /><circle cx="24" cy="38" r="1.6" fill="currentColor" /></>),
  bluetooth: (<><path d="M14 15l19 18-9 8V7l9 8-19 18" /></>),
  plug: (<><path d="M18 6v10M30 6v10" /><path d="M13 16h22v7a11 11 0 0 1-22 0z" /><path d="M24 34v9" /></>),
  medkit: (<><rect x="7" y="15" width="34" height="25" rx="3" /><path d="M18 15v-5h12v5" /><path d="M24 21v13M17.5 27.5h13" /></>),
  towel: (<><path d="M10 8h28v32H10z" /><path d="M10 30h28M16 8v22" /></>),
  car: (<><path d="M8 30l4-10h24l4 10v8H8z" /><circle cx="15" cy="38" r="3" /><circle cx="33" cy="38" r="3" /></>),
  wave: (<><path d="M4 21c5-5 9-5 13 0s8 5 13 0 9-5 14 0" /><path d="M4 31c5-5 9-5 13 0s8 5 13 0 9-5 14 0" /></>),
  pin: (<><path d="M24 43s-13-13-13-23a13 13 0 0 1 26 0c0 10-13 23-13 23z" /><circle cx="24" cy="20" r="4.5" /></>),
  chat: (<><path d="M8 10h32v22H22l-9 8v-8H8z" /><path d="M16 21h.1M24 21h.1M32 21h.1" strokeWidth="4" /></>),
  instagram: (<><rect x="8" y="8" width="32" height="32" rx="9" /><circle cx="24" cy="24" r="7.5" /><circle cx="33.5" cy="14.5" r="1.6" fill="currentColor" /></>),
  sparkle: (<><path d="M24 6v12M24 30v12M6 24h12M30 24h12" /><path d="M14 14l4 4M30 30l4 4M34 14l-4 4M18 30l-4 4" /></>),
};

function Icon({ name, size = 28, stroke = 2.2 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name] || ICON_PATHS.sparkle}
    </svg>
  );
}

/* =====================================================================
   라인 일러스트 (원본 드로잉)
   - 선 굵기 1.8로 통일한 단순한 라인 (벡터 그대로 인쇄됨)
   ===================================================================== */
function wob(cx, cy, r) {
  const k = 0.5523;
  const f = (n) => Math.round(n * 10) / 10;
  return `M${f(cx + r)} ${f(cy)}C${f(cx + r)} ${f(cy + k * r)} ${f(cx + k * r)} ${f(cy + r)} ${f(cx)} ${f(cy + r)}`
    + `C${f(cx - k * r)} ${f(cy + r)} ${f(cx - r)} ${f(cy + k * r)} ${f(cx - r)} ${f(cy)}`
    + `C${f(cx - r)} ${f(cy - k * r)} ${f(cx - k * r)} ${f(cy - r)} ${f(cx)} ${f(cy - r)}`
    + `C${f(cx + k * r)} ${f(cy - r)} ${f(cx + r)} ${f(cy - k * r)} ${f(cx + r)} ${f(cy)}Z`;
}

/* 모든 선은 strokeWidth 1.8 · 둥근 끝 · 둥근 꺾임으로 통일 */
function Ink({ d, fill = "none", dash, soft = false }) {
  return <path d={d} fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={soft ? 0.5 : 1} />;
}
const Dot = ({ x, y, r = 1.4 }) => <circle cx={x} cy={y} r={r} fill="currentColor" stroke="none" />;
const Hand = ({ x, y, size = 9, children, anchor }) => (
  <text x={x} y={y} fontSize={size} fontFamily="Gaegu, cursive" fontWeight="700" fill="currentColor" stroke="none" textAnchor={anchor}>{children}</text>
);
const fx = (n) => Math.round(n * 10) / 10;
/* 곱슬머리: 머리 위에 작은 고리를 나란히 */
function curls(x, top, r) {
  let d = "";
  [-2, -1, 0, 1, 2].forEach((i) => {
    const cx = x + i * r * 0.36;
    const cy = top + (Math.abs(i) === 2 ? r * 0.42 : Math.abs(i) === 1 ? r * 0.1 : 0) + 1.5;
    d += `M${fx(cx - 2.3)} ${fx(cy)}a2.3 2.3 0 1 1 4.6 0a2.3 2.3 0 1 1 -4.6 0`;
  });
  return d;
}
/* 동글동글 캐릭터 얼굴: 감은 눈 · 작은 입 · 빗금 볼터치 (흑백) */
function Face({ x, y, r = 11, eyes = "happy", hair = true, phones = false }) {
  const e = r * 0.4;
  const ey = y - r * 0.05;
  const eyeD = {
    happy: `M${fx(x - e - 2.4)} ${fx(ey)}q2.4 -2.8 4.8 0M${fx(x + e - 2.4)} ${fx(ey)}q2.4 -2.8 4.8 0`,
    sleep: `M${fx(x - e - 2.4)} ${fx(ey - 1)}q2.4 2.6 4.8 0M${fx(x + e - 2.4)} ${fx(ey - 1)}q2.4 2.6 4.8 0`,
    squint: `M${fx(x - e - 2.2)} ${fx(ey - 2.2)}l4 2.2-4 2.2M${fx(x + e + 2.2)} ${fx(ey - 2.2)}l-4 2.2 4 2.2`,
  }[eyes];
  const mouth = eyes === "worried" ? `M${fx(x - 2.6)} ${fx(y + r * 0.48)}q2.6 -2.2 5.2 0`
    : eyes === "sleep" ? `M${fx(x - 1.4)} ${fx(y + r * 0.42)}a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0`
    : `M${fx(x - 2.8)} ${fx(y + r * 0.36)}q2.8 3 5.6 0`;
  const bx = r * 0.78;
  const by = y + r * 0.3;
  const blush = `M${fx(x - bx - 1)} ${fx(by + 1.2)}l1.8 -2.6M${fx(x - bx + 1.6)} ${fx(by + 1.2)}l1.8 -2.6M${fx(x + bx - 2.6)} ${fx(by + 1.2)}l1.8 -2.6M${fx(x + bx)} ${fx(by + 1.2)}l1.8 -2.6`;
  return (<>
    <Ink d={wob(x, y, r)} fill="var(--paper, #fff)" />
    {hair && <Ink d={curls(x, y - r, r)} fill="var(--paper, #fff)" />}
    {eyeD ? <Ink d={eyeD} /> : <><Dot x={x - e} y={ey} r={1.3} /><Dot x={x + e} y={ey} r={1.3} /></>}
    <Ink d={mouth} />
    <Ink d={blush} soft />
    {phones && <>
      <Ink d={`M${fx(x - r - 1.5)} ${fx(y + 1)}c0 ${fx(-r * 1.7)} ${fx(2 * r + 3)} ${fx(-r * 1.7)} ${fx(2 * r + 3)} 0`} />
      <Ink d={`M${fx(x - r - 4)} ${fx(y - 3)}h5v8h-5zM${fx(x + r - 1)} ${fx(y - 3)}h5v8h-5z`} fill="var(--paper, #fff)" />
    </>}
  </>);
}
/* 단순한 몸통 (원피스 모양) */
const Body = ({ x, y, h = 20 }) => <Ink d={`M${fx(x - 6)} ${y}c-3 ${fx(h * 0.4)} -4 ${fx(h * 0.75)} -4 ${h}h20c0 ${fx(-h * 0.25)} -1 ${fx(-h * 0.6)} -4 ${-h}`} fill="var(--paper, #fff)" />;
/* 작은 벌레 */
const Bug = ({ x, y }) => <Ink d={`M${x} ${y}m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M${x - 1} ${y - 2}c-3 -4 -6 -1 -3 1M${x + 1} ${y - 2}c3 -4 6 -1 3 1`} />;
/* 찡긋 별 */
const Sparkle = ({ x, y, r = 3 }) => <Ink d={`M${x} ${y - r}v${2 * r}M${x - r} ${y}h${2 * r}`} />;

const ART = {
  /* ---- 이용 수칙 (130 × 90) ---- */
  doorLock: {
    label: "현관문 잠금 (# 누르기)", vb: "0 0 130 90",
    draw: (t) => (<>
      <Face x={30} y={32} r={12} />
      <Body x={30} y={44} h={24} />
      <Ink d="M39 52c8-1 18-4 26-10" />
      <Ink d="M64 6h40v78H64z" fill="var(--paper, #fff)" />
      <Ink d="M58 84h56" />
      <Ink d="M71 50h13" />
      <Ink d="M88 22h10v20H88z" />
      <Ink d="M91 27h.1M95 27h.1M91 32h.1M95 32h.1M91 37h.1M95 37h.1" />
      <Ink d="M74 40c3 2 3 6 1 9l-1.6-2.4m1.6 2.4l-2.8 0.4" soft />
      {t && <Hand x={102} y={18} size={11}>#</Hand>}
      {t && <Hand x={4} y={12} size={8.5}>살짝 누르고 꾹!</Hand>}
    </>),
  },
  noSmoke: {
    label: "금연하는 캐릭터", vb: "0 0 130 90",
    draw: (t) => (<>
      {t && <Hand x={4} y={13} size={9}>No, thanks!</Hand>}
      <Face x={34} y={36} r={13} eyes="worried" />
      <Ink d="M52 20c1.5 3 3 4.5 2 6.5s-3.5 1-3.4-1.2c.1-1.8 1-3 1.4-5.3z" />
      <Body x={34} y={49} h={28} />
      <Ink d="M42 58c6-2 10-7 12-13M51 44l3-3 3 3" />
      <Ink d={wob(94, 46, 20)} />
      <Ink d="M80 52l24-9 1.6 4-24 9z" />
      <Ink d="M106 41c2-4-1-6 1-10s-1-6 1-9" soft />
      <Ink d="M80 32l28 28" />
    </>),
  },
  closeDoor: {
    label: "벌레 막으려 문 닫는 모습", vb: "0 0 130 90",
    draw: (t) => (<>
      {t && <Hand x={66} y={10} size={8.5}>방충망 꼭!</Hand>}
      <Face x={28} y={34} r={12} />
      <Body x={28} y={46} h={26} />
      <Ink d="M36 54c6 0 12-1 22-3" />
      <Ink d="M58 14h30v70H58z" fill="var(--paper, #fff)" />
      <Ink d="M64 24h18v18H64zM70 24v18M76 24v18M64 30h18M64 36h18" soft />
      <Dot x={62} y={52} r={1.6} />
      <Ink d="M52 84h46" />
      <Bug x={102} y={30} /><Bug x={114} y={46} /><Bug x={104} y={62} />
      {t && <Hand x={98} y={80} size={7}>bzz~</Hand>}
    </>),
  },
  noCooking: {
    label: "냄새 강한 요리 삼가기", vb: "0 0 130 90",
    draw: (t) => (<>
      {t && <Hand x={4} y={12} size={8.5}>킁킁… 냄새는 쉿~</Hand>}
      <Ink d="M30 44c-3-5 3-7 0-12s3-7 0-12M44 42c-3-5 3-7 0-12s3-7 0-12M58 44c-3-5 3-7 0-12s3-7 0-12" soft />
      <Ink d="M10 58c22-1 46-1 70 0" />
      <Ink d="M12 58c0 10 13 16 33 16s33-6 33-16" fill="var(--paper, #fff)" />
      <Ink d="M78 61c8-1 14-3 20-5" />
      <Ink d="M26 55c7-8 21-8 28 0-7 6-21 6-28 0z" />
      <Ink d="M54 55l7-5v10z" />
      <Dot x={32} y={54} r={1.1} />
      <Face x={108} y={40} r={12} eyes="squint" hair={false} />
      <Ink d="M108 41c-3 3-3 6 0 7" soft />
      <Ink d="M98 52c2 8 1 16-1 24h22c-2-8-3-16-1-24" fill="var(--paper, #fff)" />
    </>),
  },
  trashBags: {
    label: "빈 봉투 X · 가득 찬 봉투 O", vb: "0 0 130 90",
    draw: (t) => (<>
      <Ink d="M20 34c-4 8-8 22-6 34 2 8 30 8 32 0 2-12-2-26-6-34z" fill="var(--paper, #fff)" />
      <Ink d="M20 34c2-5 4-8 3-12M40 34c-2-5-4-8-3-12M26 30l4-6 4 6" />
      <Ink d="M24 50q2.4 2.6 4.8 0M32 50q2.4 2.6 4.8 0M27 60q3-2.4 6 0" />
      <Ink d="M22 54c-1 3 0 5 1 6" soft />
      <Ink d="M70 26c-12 6-18 22-14 38 4 14 44 14 48 0 4-16-2-32-14-38z" fill="var(--paper, #fff)" />
      <Ink d="M72 26c-2-6 2-10 0-14M88 26c2-6-2-10 0-14M74 20l6-8 6 8" />
      <Ink d="M72 44q2.6 -3 5.2 0M83 44q2.6 -3 5.2 0M75 53q5 5 10 0" />
      <Ink d="M68 50l1.8-2.6M71 50l1.8-2.6M88 50l1.8-2.6M91 50l1.8-2.6" soft />
      {t && <Hand x={30} y={84} size={9} anchor="middle">텅~ (X)</Hand>}
      {t && <Hand x={80} y={84} size={9} anchor="middle">가득! (O)</Hand>}
      {t && <Hand x={110} y={30} size={8}>1층</Hand>}
      {t && <Hand x={106} y={40} size={8}>노란 문 밖</Hand>}
    </>),
  },
  energy: {
    label: "외출 땐 냉난방 끄기", vb: "0 0 130 90",
    draw: (t) => (<>
      <Ink d="M10 10h62v20H10z" fill="var(--paper, #fff)" />
      <Ink d="M16 24h50" soft />
      <Ink d="M20 36c2 4-2 6 0 10M36 36c2 4-2 6 0 10M52 36c2 4-2 6 0 10" soft />
      {t && <Hand x={56} y={22} size={8.5}>OFF</Hand>}
      <Face x={42} y={64} r={11} />
      <Ink d="M30 72c8 4 16 4 24 0" />
      <Ink d="M96 50V18a6 6 0 0 1 12 0v32a10 10 0 1 1 -12 0z" fill="var(--paper, #fff)" />
      <Ink d="M102 30v26" />
      {t && <Hand x={86} y={84} size={9}>22~24℃</Hand>}
      {t && <Hand x={4} y={86} size={8}>외출 모드!</Hand>}
    </>),
  },
  brickWall: {
    label: "다락방 계단 · 벽돌담 주의", vb: "0 0 130 90",
    draw: (t) => (<>
      <Ink d="M4 12h70" />
      <Ink d="M8 86h12V74h12V62h12V50h12V38h12" />
      <Face x={50} y={22} r={9} eyes="squint" />
      <Ink d="M44 31c-1 6-1 10 0 14h12c1-4 1-8 0-14" fill="var(--paper, #fff)" />
      <Sparkle x={62} y={14} r={3} /><Sparkle x={40} y={15} r={2.4} />
      {t && <Hand x={60} y={8} size={8}>콩!</Hand>}
      <Ink d="M86 40h38v44H86z" fill="var(--paper, #fff)" />
      <Ink d="M86 51h38M86 62h38M86 73h38M98 40v11M112 40v11M92 51v11M106 51v11M120 51v11M98 62v11M112 62v11M92 73v11M106 73v11" soft />
      <Ink d="M98 22l10 10M108 22l-10 10" />
      {t && <Hand x={84} y={18} size={8}>기대기 X</Hand>}
    </>),
  },
  quietNight: {
    label: "밤 10시 정숙 (자는 모습)", vb: "0 0 130 90",
    draw: (t) => (<>
      <Ink d="M30 10c-11 2-17 13-13 24 4 10 16 14 26 9-9-1-16-8-16-18 0-6 1-11 3-15z" />
      <Sparkle x={52} y={12} r={3} /><Sparkle x={14} y={56} r={2.5} />
      <Face x={54} y={56} r={10} eyes="sleep" />
      <Ink d="M38 70h72v-8c-14-4-30-4-46 0" fill="var(--paper, #fff)" />
      <Ink d="M38 52v32M110 60v24M38 76h72" />
      {t && <><Hand x={72} y={40} size={8}>z</Hand><Hand x={80} y={32} size={10}>z</Hand><Hand x={90} y={22} size={13}>Z</Hand></>}
    </>),
  },
  linen: {
    label: "침구·수건 오염 주의", vb: "0 0 130 90",
    draw: (t) => (<>
      <Ink d="M14 30c0-8 4-10 12-10h52c8 0 12 2 12 10v18c0 8-4 10-12 10H26c-8 0-12-2-12-10z" fill="var(--paper, #fff)" />
      <Ink d="M44 38q2.4 2.6 4.8 0M58 38q2.4 2.6 4.8 0M50 46q3 -2.4 6 0" />
      <Ink d="M40 44l1.6-2.4M43 44l1.6-2.4M64 44l1.6-2.4M67 44l1.6-2.4" soft />
      <Ink d="M104 30c-5 8-7 12-7 16a7 7 0 0 0 14 0c0-4-2-8-7-16z" />
      {t && <Hand x={92} y={72} size={9}>이염 주의!</Hand>}
      <Ink d="M20 74h64M28 80h48" soft />
    </>),
  },

  /* ---- 분리수거 (60 × 50) ---- */
  binGeneral: {
    label: "일반 쓰레기통 (식탁 아래)", vb: "0 0 60 50",
    draw: () => (<>
      <Ink d="M4 8h52M10 8v40M50 8v40" soft />
      <Ink d="M16 22h22v24H16z" fill="var(--paper, #fff)" />
      <Ink d="M14 22h26" />
      <Ink d="M44 30c-4 3-5 10-3 15 2 3 12 3 13 0 2-5 0-12-4-15zM46 30l2-4 2 4" fill="var(--paper, #fff)" />
      <Ink d="M45 37q1.2 1.4 2.4 0M50 37q1.2 1.4 2.4 0M47 41q1.5 1.4 3 0" />
    </>),
  },
  binFood: {
    label: "음식물 통 (싱크대 아래)", vb: "0 0 60 50",
    draw: () => (<>
      <Ink d="M14 20h30l-3 26H17z" fill="var(--paper, #fff)" />
      <Ink d="M12 20c4-5 30-5 34 0z" fill="var(--paper, #fff)" />
      <Ink d="M27 14h4" />
      <Ink d="M24 30l3 1.6-3 1.6M35 30l-3 1.6 3 1.6M27 38q2.5 -2 5 0" />
      <Ink d="M46 30c3 0 5 2 5 5" soft />
    </>),
  },
  binRecycle: {
    label: "재활용 수납장 (인덕션 아래)", vb: "0 0 60 50",
    draw: () => (<>
      <Ink d="M6 20h48v26H6zM30 20v26" fill="var(--paper, #fff)" />
      <Ink d="M14 36h.1M46 36h.1" />
      <Ink d="M16 4v6l-2 3v7h6v-7l-2-3V4z" />
      <Ink d="M36 10h8v10h-8z" />
      <Ink d="M36 12h8" soft />
    </>),
  },

  /* ---- 가전 (100 × 66) ---- */
  smegDrip: {
    label: "스메그 드립 커피머신", vb: "0 0 100 66",
    draw: (t) => (<>
      <Ink d="M8 14c0-6 36-6 36 0v42c0 4-36 4-36 0z" fill="var(--paper, #fff)" />
      <Ink d="M8 22h36" soft />
      <Ink d="M12 28h28v8H12z" />
      <Ink d={wob(16, 32, 1.6)} /><Ink d={wob(36, 32, 1.6)} />
      <Ink d="M22 30h8v4h-8z" soft />
      <Ink d="M16 42h20l-2 12H18z" />
      <Ink d="M58 8h18l-9 13z" />
      <Ink d="M60 34c2-2 6-2 8 0M62 32v-2" />
      <Ink d="M62 38c4 0 8 2 12 6" />
      <Ink d="M80 46c-2-3 0-6 3-6s5 3 3 6-6 3-6 0zM83 40v6" />
      <Ink d="M88 46c-2-3 0-6 3-6s5 3 3 6-6 3-6 0zM91 40v6" />
      {t && <Hand x={79} y={18} size={7}>종이필터</Hand>}
      {t && <Hand x={56} y={60} size={7}>1스푼 = 1잔</Hand>}
      {t && <Hand x={78} y={36} size={7}>x2 진하게</Hand>}
    </>),
  },
  cowayFaucet: {
    label: "코웨이 노블 정수기", vb: "0 0 100 66",
    draw: (t) => (<>
      <Ink d="M14 6h22c3 0 4 1 4 4v50H10V10c0-3 1-4 4-4z" fill="var(--paper, #fff)" />
      <Ink d="M16 14h18M16 19h18" soft />
      <Ink d="M40 22h10v5h-4" />
      <Ink d="M46 30v4" dash="1.5 2" />
      <Ink d="M42 38h10l-1 12h-8z" />
      <Ink d="M56 18c3 3 3 9 0 12M61 15c5 5 5 13 0 18" soft />
      <Face x={82} y={38} r={9} />
      {t && <Hand x={62} y={12} size={7}>1분 뒤 쏙~</Hand>}
      {t && <Hand x={68} y={57} size={7}>밀지 마요!</Hand>}
      {t && <Hand x={2} y={65} size={6}>45·70·85℃ · 냉수 120ml</Hand>}
    </>),
  },
  turntable: {
    label: "턴테이블 & 스피커", vb: "0 0 100 66",
    draw: (t) => (<>
      <Ink d="M10 34l6-28h50l4 28" fill="var(--paper, #fff)" />
      <Ink d="M6 34h66v18H6z" fill="var(--paper, #fff)" />
      <Ink d="M20 34a17 4.5 0 1 0 34 0a17 4.5 0 1 0 -34 0" />
      <Dot x={37} y={34} r={1.2} />
      <Ink d="M64 30l-8 6" />
      <Ink d={wob(15, 44, 2.2)} /><Ink d={wob(24, 44, 2.2)} />
      <Face x={86} y={30} r={9} phones />
      <Ink d="M74 12v-6l6-1v6M74 12a2 2 0 1 1 -2 -1.5M80 11a2 2 0 1 1 -2 -1.5" soft />
      {t && <Hand x={6} y={62} size={6.5}>start · stop</Hand>}
      {t && <Hand x={50} y={62} size={6.5}>가장자리만!</Hand>}
    </>),
  },
  projector: {
    label: "빔프로젝터 (팝콘 캐릭터)", vb: "0 0 100 66",
    draw: (t) => (<>
      <Ink d="M8 58h18M17 58v-7" />
      <Ink d="M9 36a8 9 0 1 0 16 0a8 9 0 1 0 -16 0" fill="var(--paper, #fff)" />
      <Ink d="M14 36a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
      <Ink d="M24 30l24-20M25 40l23-12" dash="2.5 3" />
      <Ink d="M48 4h44v28H48z" />
      <Ink d="M64 26V12l12 14V12" />
      <Ink d="M64 46h18l-2.5 18h-13z" fill="var(--paper, #fff)" />
      <Ink d="M64 46c-2-5 2-8 5-6 1-4 7-4 8 0 3-2 7 1 5 6" fill="var(--paper, #fff)" />
      <Ink d="M68 53q1.3 1.5 2.6 0M75 53q1.3 1.5 2.6 0M70 58q2 1.6 4 0" />
      {t && <Hand x={30} y={64} size={7}>다락방 천장!</Hand>}
    </>),
  },
  stanbyme: {
    label: "스탠바이미 & 아이폰 미러링", vb: "0 0 100 66",
    draw: (t) => (<>
      <Ink d="M12 6h42v28H12z" fill="var(--paper, #fff)" />
      <Ink d="M27 26V14l12 12V14" />
      <Ink d="M33 34v22M22 58h22M24 58a2 2 0 1 0 0.1 0M42 58a2 2 0 1 0 0.1 0" />
      <Ink d="M70 22h16v30H70zM76 48h4" fill="var(--paper, #fff)" />
      <Ink d="M58 24c-3 3-3 8 0 11M63 21c-5 5-5 12 0 17" soft />
      <Ink d="M74 34q1.2 1.4 2.4 0M80 34q1.2 1.4 2.4 0M76 39q2 1.6 4 0" />
      {t && <Hand x={60} y={64} size={7}>4자리 암호</Hand>}
    </>),
  },
  induction: {
    label: "인덕션", vb: "0 0 100 66",
    draw: (t) => (<>
      <Ink d="M8 24h70v16H8z" fill="var(--paper, #fff)" />
      <Ink d="M14 30a12 3 0 1 0 24 0a12 3 0 1 0 -24 0M46 30a12 3 0 1 0 24 0a12 3 0 1 0 -24 0" soft />
      <Ink d="M52 36h.1M58 36h.1M64 36h.1" />
      <Ink d="M80 46c-2-6 0-10 4-10l2 6" />
      {t && <Hand x={74} y={58} size={8}>톡톡!</Hand>}
      {t && <Hand x={8} y={58} size={7.5}>잠금 해제 → 두 번 터치</Hand>}
    </>),
  },

  /* ---- 표지 ---- */
  hero: {
    label: "표지", vb: "0 0 300 230",
    draw: (t) => (<>
      <Ink d={wob(250, 40, 14)} />
      <Ink d="M250 16v-6M250 70v-6M226 40h-6M280 40h-6M233 23l-4-4M267 57l4 4M267 23l4-4M233 57l-4 4" />
      <Ink d="M34 44c4-4 8-4 11 0 2.4-4 6.6-4 10 0M70 28c3-3 6-3 8 0 2-3 5-3 7 0" />
      <Ink d="M80 100c18-22 34-36 52-50 18 14 34 28 52 50" />
      <Ink d="M92 176V96h80v80z" fill="var(--paper, #fff)" />
      <Ink d="M92 112h80M92 128h80M92 144h80M92 160h80M108 96v16M140 96v16M124 112v16M156 112v16M108 128v16M140 128v16M124 144v16M156 144v16M108 160v16M140 160v16" soft />
      <Ink d={wob(132, 78, 9)} fill="var(--paper, #fff)" />
      <Ink d="M132 69v18M123 78h18" />
      <Ink d="M100 112h18v18h-18zM109 112v18M100 121h18" fill="var(--bg, #fff)" />
      <Ink d="M146 112h18v18h-18zM155 112v18M146 121h18" fill="var(--bg, #fff)" />
      <Ink d="M120 176v-24c0-8 5-12 12-12s12 4 12 12v24" fill="var(--bg, #fff)" />
      <Dot x={139} y={162} r={1.6} />
      <Ink d="M158 64V44h12v32" fill="var(--paper, #fff)" />
      <Face x={204} y={128} r={13} />
      <Body x={204} y={141} h={34} />
      <Ink d="M212 150c6-4 10-12 12-20M222 128l3-4 3 3" />
      <Ink d="M58 176v-20M48 156c13-1 27-1 40 0M85 156v20" />
      <Ink d="M56 140h16v8c0 5-3 8-8 8s-8-3-8-8z" fill="var(--paper, #fff)" />
      <Ink d="M72 142c5 0 5 7 0 7" />
      <Ink d="M60 145q1.2 1.4 2.4 0M66 145q1.2 1.4 2.4 0M62 150q1.6 1.4 3.2 0" />
      <Ink d="M60 134c-3-4 3-6 0-10M68 134c-3-4 3-6 0-10" soft />
      <Ink d="M246 176c0-10 4-16 10-18M262 176c0-8-2-14-8-18M254 176v-22" />
      <Ink d="M18 176c60-2 200-2 268 0" />
      <Ink d="M30 190c3-4 5-4 7 0M96 196c3-4 5-4 7 0M180 192c3-4 5-4 7 0M250 198c3-4 5-4 7 0" soft />
      {t && <Hand x={204} y={98} size={10} anchor="middle">어서 와요!</Hand>}
    </>),
  },

  /* ---- 주변 약도 ---- */
  localMap: {
    label: "주변 약도", vb: "0 0 300 140",
    draw: () => (<>
      <Ink d="M0 56c30 6 52 2 80 10s44 22 76 24 58-6 84 4 40 22 60 26" />
      <Ink d="M10 30c10-6 20-6 30 0M60 22c10-6 20-6 30 0M130 34c10-6 20-6 30 0M200 40c10-6 20-6 30 0M250 60c10-6 20-6 30 0" soft />
      <Ink d="M98 120c20-2 60-6 100 0" dash="3 4" />
    </>),
  },
};

const ART_LABELS = Object.fromEntries(Object.entries(ART).filter(([k]) => !["hero", "localMap", "binGeneral", "binFood", "binRecycle"].includes(k)).map(([k, v]) => [k, v.label]));
const ICON_LABELS = {
  noSmoke: "금연", moon: "정숙 / 밤", trash: "분리수거", brick: "벽돌담", door: "문", house: "집", key: "열쇠", coffee: "커피",
  water: "정수기 / 물", record: "턴테이블", projector: "빔프로젝터", wifi: "와이파이", bluetooth: "블루투스", plug: "충전기",
  medkit: "비상약", towel: "수건", umbrella: "우산", basket: "세탁바구니", lock: "잠금", thermo: "냉난방", stairs: "계단", car: "주차", wave: "바다", pin: "장소", instagram: "인스타그램", sparkle: "기타",
};

/* 직접 올린 그림: 렌더할 때마다 GuidebookStudio가 채워 줘요 ({이름: dataURL}) */
let ART_IMG = {};

function Art({ name, text = true, className, style }) {
  if (ART_IMG[name]) return <img src={ART_IMG[name]} alt="" className={`gs-artsvg gs-artimg ${className || ""}`} style={style} />;
  const a = ART[name];
  if (!a) return null;
  return (
    <svg viewBox={a.vb} preserveAspectRatio="xMidYMid meet" className={`gs-artsvg ${className || ""}`} style={style} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {a.draw(text)}
    </svg>
  );
}

/* 수칙·기기 그림: 손그림이 있으면 손그림, 없으면 라인 아이콘 */
function Visual({ name, text, className }) {
  return ART[name] || ART_IMG[name] ? <Art name={name} text={text} className={className} /> : <span className={`gs-visual-icon ${className || ""}`}><Icon name={name} size={34} stroke={1.8} /></span>;
}

/* ---------- 샘플 데이터: 안목5감도 ---------- */
const uid = () => Math.random().toString(36).slice(2, 9);

const SAMPLE = {
  theme: "butter",
  name: "안목5감도",
  nameEn: "ANMOK 5 GAMDO",
  tagline: "제주 애월 수산리, 다섯 가지 감각이 쉬어 가는 집",
  welcome: "안목5감도에 오신 걸 환영해요. 커피 한 잔, 좋아하는 LP 한 장과 함께 천천히 쉬어 가세요. 궁금한 건 언제든 편하게 물어봐 주세요.",
  story: "안목5감도는 제주 애월읍 수산리, 고즈넉한 마을의 독채예요. 아침엔 엄마와 딸이 차려 주는 조식을, 낮엔 작은 정원을, 밤엔 턴테이블의 재즈를 즐겨 보세요. 서두를 것 없는 하루를 위해 작은 것까지 골라 두었어요.",
  checkIn: "15:00",
  checkOut: "11:00",
  wifiSsid: "U+Net8118",
  wifiPw: "ABD#3EA4H0",
  bluetooth: "Rose-24",
  instagram: "anmok5gamdo",
  hostContact: "010-3233-**** (Kate)",
  guideUrl: "",
  signoff: "Enjoy your stay!",
  bleed: 3,
  format: "tri",
  artMode: "line",
  i18n: {
    en: {
      tagline: "Susan-ri, Aewol, Jeju — a house where all five senses get to rest",
      welcome: "Welcome to Anmok5gamdo. Take it slow with a cup of coffee and your favorite LP. If you need anything, just ask.",
      story: "Anmok5gamdo is a private house in the quiet village of Susan-ri, Aewol, Jeju. Wake up to a homemade breakfast by a mother-daughter team, relax in the little garden, and end the day with jazz on the turntable.",
      signoff: "Enjoy your stay!",
    },
    zh: {
      tagline: "济州涯月水山里，让五感都慢下来的小屋",
      welcome: "欢迎来到安木5感度。泡一杯咖啡，放一张喜欢的黑胶，慢慢休息吧。有任何需要随时问我们。",
      story: "安木5感度是济州涯月邑水山里安静村庄里的独栋民宿。早上享用母女亲手准备的早餐，白天在小花园休息，晚上听唱机里的爵士乐。为了不必匆忙的一天，连小细节都为您准备好了。",
      signoff: "祝您入住愉快！",
    },
  },
  amenities: [
    { id: "a1", icon: "plug", name: "충전기 & 220V 변환 어댑터", location: "거실 서랍장 맨 오른쪽 윗칸",
      keywords: "충전,충전기,케이블,c타입,어댑터,변환,변환기,플러그,220v,돼지코,멀티,charger,charging,cable,usb,adapter,plug,converter,220v,充电,充电器,数据线,转换插头,插头,转换器",
      tr: { en: { name: "Chargers & 220V plug adapter", location: "Living room dresser, top-right drawer" }, zh: { name: "充电器 & 220V 转换插头", location: "客厅抽屉柜最右侧上层" } } },
    { id: "a2", icon: "medkit", name: "비상약통", location: "거실 서랍장 바로 위 선반, 오른쪽 맨 위에서 두 번째 칸",
      keywords: "약,비상약,구급,밴드,두통,소화제,medicine,first aid,bandage,painkiller,药,急救,创可贴,头疼",
      tr: { en: { name: "First-aid kit", location: "Shelf right above the living room dresser — right side, 2nd compartment from the top" }, zh: { name: "急救药箱", location: "客厅抽屉柜正上方的搁架，右侧从上往下第二格" } } },
    { id: "a3", icon: "umbrella", name: "우산", location: "현관 신발장 2번째 칸",
      keywords: "우산,비,장마,umbrella,rain,雨伞,伞,下雨",
      tr: { en: { name: "Umbrellas", location: "Entrance shoe cabinet, 2nd shelf" }, zh: { name: "雨伞", location: "玄关鞋柜第二层" } } },
    { id: "a4", icon: "basket", name: "세탁바구니", location: "거실 화장실 문 앞(세탁실) 둥근 바구니",
      keywords: "세탁,빨래,수건,세탁바구니,laundry,towel,towels,basket,洗衣,脏衣篮,毛巾",
      tr: { en: { name: "Laundry basket", location: "Round basket by the living room bathroom door (laundry area)" }, zh: { name: "脏衣篮", location: "客厅卫生间门口（洗衣间）的圆形篮子" } } },
  ],
  faq: [
    { id: "f1", q: "전기차 충전소가 숙소 근처에 있나요?", a: "네, 숙소에서 도보 7분 거리인 애월읍 하소로 161에 있어요.",
      keywords: "전기차,충전소,전기차 충전,ev,electric car,electric vehicle,charging station,ev charger,电动车,充电桩,充电站",
      tr: { en: { q: "Is there an EV charging station near the house?", a: "Yes — there's one at 161 Haso-ro, Aewol-eup, a 7-minute walk from the house." },
            zh: { q: "民宿附近有电动车充电桩吗？", a: "有的，距离民宿步行7分钟，地址是涯月邑 하소로 161。" } } },
  ],
  spots: [],
  rules: [
    { id: "r2", icon: "doorLock", title: "현관문 잠금", desc: "외출·체크아웃 땐 꼭 잠가 주세요. 문을 닫고 도어핸들을 아래로 돌려 살짝 누른 뒤, 터치패드의 #을 눌러요.",
      keywords: "현관,현관문,문,잠금,잠그,도어락,도어,외출,lock,door,doorlock,lock the door,门,门锁,锁门,大门",
      tr: { en: { title: "Lock the front door", desc: "Always lock it when you go out or check out. Close the door, turn the handle down while pressing gently, then tap # on the touchpad." }, zh: { title: "大门上锁", desc: "外出或退房时请务必上锁。关上门后，将门把手往下转并轻轻按压，再按触控面板上的 #。" } } },
    { id: "r1", icon: "noSmoke", title: "금연 · 화기 금지", desc: "실내·외 모든 구역이 금연이에요. 불꽃놀이, 캔들 등 불을 쓰는 것도 안 돼요.",
      keywords: "담배,흡연,금연,화기,불,촛불,캔들,불꽃놀이,폭죽,smoke,smoking,cigarette,vape,fire,candle,flame,firework,fireworks,吸烟,抽烟,烟,明火,蜡烛,烟花",
      tr: { en: { title: "No smoking · no open flames", desc: "The whole property, inside and out, is smoke-free. Candles, fireworks and any open flame are not allowed." }, zh: { title: "禁烟 · 禁止明火", desc: "室内外所有区域禁止吸烟，也禁止烟花、蜡烛等一切明火。" } } },
    { id: "r6", icon: "noCooking", title: "냄새 강한 조리는 삼가 주세요", desc: "청국장·찌개·매운탕·생선/고기 구이·튀김은 삼가 주세요. 파스타·피자·라면은 괜찮아요. 식사 후엔 꼭 환기해 주세요.",
      keywords: "요리,조리,음식,고기,생선,굽기,구이,튀김,청국장,찌개,매운탕,라면,환기,냄새,연기,cook,cooking,bbq,grill,fry,fish,meat,smell,ramen,做饭,烤肉,烤鱼,油炸,做菜,油烟,泡面",
      tr: { en: { title: "No strong-smelling cooking", desc: "Please skip cheonggukjang, stews, spicy fish soup, grilled fish or meat and fried food. Pasta, pizza and ramen are fine. Open the windows after eating." }, zh: { title: "请勿烹饪气味重的食物", desc: "请勿做清麴酱、炖汤、辣鱼汤、烤鱼烤肉、油炸食品。意面、披萨、泡面可以。用餐后请开窗通风。" } } },
    { id: "r3", icon: "trashBags", title: "분리수거는 꼭!", desc: "제주는 분리배출이 법으로 의무예요. 일반·음식물·재활용을 나눠 주세요. 위치는 '분리수거 안내'를 봐 주세요.",
      keywords: "분리배출 의무,sorting,mandatory",
      tr: { en: { title: "Please sort your waste", desc: "Waste sorting is mandatory in Jeju by law. Separate general waste, food waste and recyclables — see the waste guide for where they go." }, zh: { title: "请务必垃圾分类", desc: "济州法律规定强制垃圾分类。请分开一般垃圾、厨余垃圾和可回收物，位置见垃圾分类指南。" } } },
    { id: "r7", icon: "energy", title: "냉난방 · 제습기", desc: "외출 땐 보일러는 '외출 모드', 에어컨은 꺼 주세요. 겨울 적정 온도는 22~24℃예요. 제습기 예약은 2시간 이내로 맞춰 주세요.",
      keywords: "에어컨,냉방,난방,보일러,온도,외출모드,제습기,제습,에너지,aircon,air conditioner,ac,heater,heating,boiler,temperature,dehumidifier,空调,暖气,锅炉,温度,除湿机,除湿",
      tr: { en: { title: "Heating, AC & dehumidifier", desc: "When you go out, set the boiler to 'away mode' and switch off the AC. Ideal winter temperature is 22–24°C. Keep the dehumidifier timer under 2 hours." }, zh: { title: "冷暖气 · 除湿机", desc: "外出时请将锅炉设为“外出模式”并关闭空调。冬季适宜室温为 22~24℃。除湿机定时请不要超过 2 小时。" } } },
    { id: "r4", icon: "brickWall", title: "다락방 계단 · 벽돌담 주의", desc: "다락방 계단에서 아이가 뛰거나 장난치지 않게 살펴 주세요. 어른은 머리 조심! 벽돌담엔 기대지 마세요.",
      keywords: "다락,다락방,계단,머리,아이,유아,벽돌,담장,벽돌담,기대,안전,위험,사진,attic,loft,stairs,steps,head,kids,child,wall,brick,lean,safety,阁楼,楼梯,台阶,小孩,碰头,砖,墙,倚靠,危险",
      tr: { en: { title: "Attic stairs · brick wall", desc: "Keep children from running or playing on the attic stairs, and adults, mind your head! Please don't lean on the brick wall." }, zh: { title: "阁楼楼梯 · 砖墙注意", desc: "请看好小孩，不要在阁楼楼梯上奔跑打闹；大人请小心碰头！请勿倚靠砖墙。" } } },
    { id: "r5", icon: "quietNight", title: "밤 10시 이후 정숙", desc: "주민들이 사는 조용한 마을이에요. 밤 10시부터 아침 8시까지 테라스·정원에서 큰 소리나 음악은 삼가 주세요.",
      keywords: "소음,정숙,조용,시끄,파티,음악,밤,테라스,정원,noise,quiet,party,loud,music,night,terrace,garden,安静,噪音,音乐,派对,晚上,露台,花园",
      tr: { en: { title: "Quiet hours 10 pm – 8 am", desc: "This is a quiet village where neighbors live. From 10 pm to 8 am, please keep noise and music down, including on the terrace and in the garden." }, zh: { title: "晚上10点后请保持安静", desc: "这是居民生活的安静村庄。晚上10点至早上8点，请勿在露台和花园大声喧哗或播放音乐。" } } },
    { id: "r9", icon: "linen", print: false, title: "침구 · 수건 오염 주의", desc: "헤어 염색, 젖은 옷은 이염될 수 있어요. 지워지지 않는 오염은 세탁 비용이 청구될 수 있어요. 쓴 수건은 세탁바구니에 넣어 주세요.",
      keywords: "침구,이불,베개,시트,소파,수건,염색,이염,얼룩,오염,bedding,sheet,pillow,sofa,towel,stain,dye,床单,被子,枕头,毛巾,染色,污渍",
      tr: { en: { title: "Please keep linens clean", desc: "Hair dye and wet clothes can stain. Stains that won't come out may be charged for cleaning. Put used towels in the laundry basket." }, zh: { title: "请注意床品 · 毛巾污渍", desc: "染发、湿衣服可能会染色。无法清除的污渍可能会收取清洗费。用过的毛巾请放入脏衣篮。" } } },
    { id: "r10", icon: "sparkle", print: false, title: "파손 · 분실", desc: "물건이 파손되면 바로 알려 주세요. 다음 손님을 위해 조치가 필요해요. 파손·도난 시 보상 책임이 생길 수 있어요.",
      keywords: "파손,고장,깨,부서,분실,도난,보상,break,broken,damage,lost,stolen,compensation,损坏,坏了,打碎,丢失,赔偿",
      tr: { en: { title: "Breakage & loss", desc: "If anything breaks, please tell us right away so we can fix it for the next guests. Damage or theft may require compensation." }, zh: { title: "损坏 · 丢失", desc: "物品损坏请立即告知，以便为下一位客人处理。损坏或失窃可能需要赔偿。" } } },
    { id: "r11", icon: "closeDoor", print: false, title: "벌레 · 방충망", desc: "세스코 관리를 받지만 자연과 가까워 작은 벌레가 들어올 수 있어요. 환기할 땐 방충망과 현관문을 꼭 닫아 주세요.",
      keywords: "벌레,곤충,모기,날파리,방충망,세스코,bug,bugs,insect,mosquito,screen,cesco,虫,虫子,蚊子,纱窗",
      tr: { en: { title: "Bugs & window screens", desc: "We have regular CESCO pest control, but being in the countryside small bugs can get in. Keep the screens and front door closed when airing out." }, zh: { title: "虫子 · 纱窗", desc: "我们定期做 CESCO 防虫，但靠近大自然，偶尔会有小虫进来。通风时请关好纱窗和大门。" } } },
    { id: "r12", icon: "house", print: false, title: "인원 · 방문객 · 반려동물", desc: "예약한 인원을 지켜 주세요. 사전 승인 없는 방문객·추가 숙박과 반려동물 동반은 안 돼요. 실내에선 신발을 벗어 주세요.",
      keywords: "인원,정원,방문객,손님,친구,추가,반려동물,강아지,고양이,신발,guest,visitor,visitors,pet,pets,dog,cat,shoes,人数,访客,朋友,宠物,狗,猫,鞋",
      tr: { en: { title: "Guests, visitors & pets", desc: "Please stick to the number of guests booked. No outside visitors or extra overnight guests without approval, and no pets. Shoes off indoors, please." }, zh: { title: "人数 · 访客 · 宠物", desc: "请遵守预订人数。未经许可不得带访客或加住，也不能携带宠物。室内请脱鞋。" } } },
    { id: "r13", icon: "coffee", print: false, title: "주방 정리", desc: "사용한 주방용품과 식기는 간단히 세척해서 싱크대에 정리해 주세요.",
      keywords: "설거지,식기,그릇,주방,싱크대,dishes,dish,kitchen,sink,wash,洗碗,碗,厨房,水槽",
      tr: { en: { title: "Kitchen", desc: "Please give used cookware and dishes a quick wash and leave them by the sink." }, zh: { title: "厨房整理", desc: "用过的厨具和餐具请简单清洗后放在水槽。" } } },
  ],
  waste: [
    { id: "w1", icon: "binGeneral", title: "일반 쓰레기", location: "식탁 아래 쓰레기통", desc: "제공된 유료 종량제 봉투만 써 주세요. 봉투가 가득 차면 1층 노란 문 밖에 내놓아 주세요. 몇 개만 든 봉투는 내놓지 마세요.",
      keywords: "일반쓰레기,일반 쓰레기,종량제,봉투,노란 문,general,general waste,trash bag,paid bag,yellow door,一般垃圾,垃圾袋,黄色门",
      tr: { en: { title: "General waste", location: "Bin under the dining table", desc: "Use only the paid bags provided. When a bag is completely full, put it outside the yellow door on the 1st floor. Please don't put out bags with only a little in them." }, zh: { title: "一般垃圾", location: "餐桌下方的垃圾桶", desc: "请只使用提供的付费专用垃圾袋。装满后放到一楼黄色门外，不要把只装了一点的袋子拿出去。" } } },
    { id: "w2", icon: "binFood", title: "음식물 쓰레기", location: "싱크대 아래 흰색 통", desc: "음식물은 모두 흰색 통에 넣고 뚜껑을 꼭 닫아 주세요.",
      keywords: "음식물,음쓰,음식물쓰레기,food waste,food,scraps,leftovers,厨余,厨余垃圾,剩菜",
      tr: { en: { title: "Food waste", location: "White bucket under the sink", desc: "Put all food scraps in the white bucket and close the lid tightly." }, zh: { title: "厨余垃圾", location: "水槽下方的白色桶", desc: "请将所有食物残渣放入白色桶内，并盖紧盖子。" } } },
    { id: "w3", icon: "binRecycle", title: "재활용", location: "인덕션 아래 수납장", desc: "종이·플라스틱·캔·유리병을 칸에 맞춰 나눠 넣어 주세요.",
      keywords: "재활용,플라스틱,캔,유리,병,종이,페트,recycle,recycling,recyclables,plastic,can,cans,glass,bottle,paper,可回收,塑料,易拉罐,玻璃瓶,纸",
      tr: { en: { title: "Recyclables", location: "Cabinet under the induction stove", desc: "Sort paper, plastic, cans and glass bottles into the matching compartments." }, zh: { title: "可回收物", location: "电磁炉下方的柜子", desc: "请将纸、塑料、金属罐、玻璃瓶分类放入柜子中相应的格子。" } } },
  ],
  appliances: [
    { id: "p1", icon: "smegDrip", name: "스메그 드립 커피머신",
      steps: "스텐 피처로 물을 받아 물탱크에 부어요. (70% = 머그 2잔)\n종이필터 한 장 + 분쇄 원두를 넣어요. (1스푼 = 1잔)\n콩 버튼 1번은 연하게, 2번은 진하게.\n왼쪽 ON/OFF 버튼으로 시작, 3~4분 뒤 '삐' 소리면 완성!",
      caution: "",
      keywords: "커피,드립,스메그,원두,필터,피처,아로마,coffee,drip,smeg,filter,beans,pitcher,aroma,咖啡,咖啡机,滤纸",
      tr: {
        en: { name: "Smeg drip coffee maker", steps: "Open the lid and fill the water tank using the steel pitcher. (70% of the pitcher = 2 mugs)\nPut in one paper filter and add ground coffee. (1 scoop = 1 cup)\nBean-shaped aroma button: once for mild, twice (2 beans) for strong.\nPress the ON/OFF button on the left to start. It beeps after 3–4 minutes — enjoy!", caution: "" },
        zh: { name: "Smeg 滴滤咖啡机", steps: "打开盖子，用不锈钢壶接水倒入水箱。（壶装 70% = 2 马克杯）\n放入一张滤纸，加入咖啡粉。（1 勺 = 1 杯）\n咖啡豆形香浓按钮：按 1 次淡，按 2 次（2 颗豆）浓。\n按左侧电源（ON/OFF）开始萃取，3~4 分钟后“哔”一声就好了！", caution: "" },
      } },
    { id: "p2", icon: "cowayFaucet", name: "코웨이 노블 정수기",
      steps: "컵을 가까이 대면 파우셋이 앞으로 나와요.\n온수: 온수 → 물방울 버튼, 잠시 예열 (45·70·85℃)\n냉수: 120ml 버튼을 누르면 반 컵이 나와요.\n1분 뒤 파우셋이 자동으로 들어가요.",
      caution: "파우셋을 손으로 밀어 넣지 마세요.",
      keywords: "정수기,코웨이,마실 물,식수,온수,냉수,뜨거운 물,파우셋,water,hot water,cold water,drinking,purifier,coway,faucet,净水器,饮水机,热水,冷水,喝水",
      tr: {
        en: { name: "Coway Noble water purifier", steps: "Bring a cup close and the motion sensor pops the faucet out.\nHot water: press Hot (온수) then the water-drop button, and wait a moment while it heats. (45 · 70 · 85°C)\nCold water: the button is set to 120 ml — about half a cup.\nThe faucet goes back in by itself 1 minute after you finish.", caution: "Please don't push the faucet in by hand." },
        zh: { name: "Coway Noble 净水器", steps: "把杯子靠近，感应器会让出水口向前伸出。\n热水：按温水（온수）键再按水滴键，稍等加热。（45 · 70 · 85℃）\n冷水：按键设定为 120ml，约半杯。\n接完水 1 分钟后出水口会自动收回。", caution: "请勿用手推回出水口。" },
      } },
    { id: "p3", icon: "turntable", name: "턴테이블 & 클립쉬 스피커",
      steps: "커버를 열고, LP는 가장자리만 잡아 고무판 위에 올려요.\nstart를 누르면 톤암이 내려가고 클립쉬 스피커에서 음악이 나와요.\nstop을 누르면 톤암이 제자리로 돌아가요.\n다 들은 LP는 원래 커버에 넣어 주세요.",
      caution: "톤암과 바늘은 만지지 마세요. (고장 원인)",
      keywords: "턴테이블,엘피,레코드,lp판,lp,클립쉬,스피커,음악,재즈,vinyl,record,turntable,klipsch,speaker,jazz,唱片,黑胶,唱机,音箱",
      tr: {
        en: { name: "Turntable & Klipsch speakers", steps: "Gently open the acrylic dust cover.\nHold the LP by its edges and place it on the rubber mat in the middle.\nPress start at the bottom — the tonearm moves onto the record and music plays from the connected Klipsch speakers.\nPress stop and the tonearm returns. Put the LP back in its original sleeve when you're done.", caution: "Please don't touch the tonearm or needle — it can break." },
        zh: { name: "黑胶唱机 & Klipsch 音箱", steps: "轻轻打开亚克力防尘盖。\n只捏唱片边缘，放在中间的橡胶垫上。\n按下方 start，唱臂会自动落下，已连接的 Klipsch 音箱就会播放音乐。\n按 stop 唱臂会自动归位。听完请把唱片放回原来的封套。", caution: "请勿触碰唱臂和唱针，容易损坏。" },
      } },
    { id: "p4", icon: "projector", name: "빔프로젝터 (더 프리스타일)",
      steps: "거실 창틀 맨 왼쪽에 두고 렌즈캡을 연 뒤 리모컨 전원 ON.\n180° 거치대로 벽·천장을 맞추고 Netflix 선택. (다락방 천장 추천!)",
      caution: "개인 계정은 퇴실 전에 로그아웃해 주세요.",
      keywords: "프리스타일,빔,프로젝터,빔프로젝터,천장,렌즈,렌즈캡,영화,넷플릭스,projector,freestyle,ceiling,lens,movie,netflix,投影仪,投影,天花板,电影",
      tr: {
        en: { name: "Projector (The Freestyle)", steps: "Place it on the far-left window frame in the living room, open the lens cap and press power on the remote. (It's usually fully charged.)\nTilt the 180° cradle anywhere from wall to ceiling and pick Netflix. The white attic ceiling is our favorite!", caution: "If you signed in to Watcha, Apple TV or other personal accounts, please log out before check-out." },
        zh: { name: "投影仪（The Freestyle）", steps: "放在客厅窗框最左侧，打开镜头盖，按遥控器电源。（通常已充满电）\n用 180° 旋转支架对准墙面或天花板，选择 Netflix。推荐阁楼的白色天花板！", caution: "如果登录了 Watcha、Apple TV 等个人账号，退房前请退出。" },
      } },
    { id: "p6", icon: "stanbyme", print: false, name: "스탠바이미 & 아이폰 미러링",
      steps: "넷플릭스가 연결돼 있어요. 리모컨으로 켜고 골라 보세요.\n아이폰 미러링: 제어센터 → 화면 미러링 → LG webOS ART10AKPL 선택.\n화면에 뜬 4자리 암호를 아이폰에 입력하면 연결돼요.",
      caution: "개인 계정으로 로그인했다면 퇴실 전에 로그아웃해 주세요.",
      keywords: "스탠바이미,티비,tv,미러링,화면 미러링,에어플레이,아이폰,암호,넷플릭스,stanbyme,stanby me,mirroring,mirror,screen mirroring,airplay,iphone,code,电视,镜像,投屏,屏幕镜像,苹果手机",
      tr: {
        en: { name: "StanbyME & iPhone mirroring", steps: "Netflix is already connected — turn it on with the remote and enjoy.\niPhone mirroring: Control Center → Screen Mirroring → LG webOS ART10AKPL.\nEnter the 4-digit code shown on screen into your iPhone.", caution: "If you signed in to personal accounts, please log out before check-out." },
        zh: { name: "StanbyME & iPhone 投屏", steps: "已连接 Netflix，用遥控器打开即可观看。\niPhone 投屏：控制中心 → 屏幕镜像 → 选择 LG webOS ART10AKPL。\n在 iPhone 上输入屏幕显示的 4 位密码即可连接。", caution: "如果登录了个人账号，退房前请退出。" },
      } },
    { id: "p5", icon: "induction", print: false, name: "인덕션",
      steps: "잠금 버튼을 눌러 잠금을 해제해요.\n전원 버튼을 빠르게 두 번 터치하면 켜져요.",
      caution: "",
      keywords: "인덕션,전기레인지,레인지,가스,불,조리,냄비,induction,stove,cooktop,hob,电磁炉,炉子,灶",
      tr: {
        en: { name: "Induction stove", steps: "Press the lock button to unlock it.\nTouch the power button twice quickly to turn it on.", caution: "" },
        zh: { name: "电磁炉", steps: "先按锁定键解锁。\n快速连按两次电源键即可开启。", caution: "" },
      } },
  ],
  brand: {
    nameEn: "Anmok Stay", nameKo: "안목5감도", place: "Aewol, Jeju",
    sloganKo: "아침이 기다려지는 집", sloganEn: "Breakfast worth waking up for",
    oneLine: "엄마와 딸이 차려 주는 조식으로 하루를 여는, 애월 수산리의 재즈 흐르는 독채",
    target: "30~50대 가족 · 외국인 손님 약 70%",
    diff: "호주 요리학교 출신 딸과 꽃집을 하던 엄마의 홈메이드 조식 (함박 스테이크·샐러드·수프·커피)\n작은 정원과 프라이빗 조식 공간\n영감을 주는 복층",
    words: "따뜻함, 정성, 느긋함",
    meaning: "오감으로 만족하는 편안한 숙소",
    colors: { main: "#5A3E2B", base: "#F4EDE1", sub: "#8A9A7B", point: "#E8B44C" },
    logo: "plate", logoImg: "", logoOnGuide: false, reviewUrl: "",
    sticker: { size: 50, shape: "circle", cut: true, types: ["logo", "review", "breakfast", "thanks", "insta"], out: "home", look: "classic" },
  },
  diag: {
    def: [1, 2, 1, 1, 1],
    brand: [0, 1, 0, 0, 1],
  },
  ai: { provider: "local", apiKey: "", model: "" },
};

/* 에디토리얼(아이패드·모바일) 뷰 문구 */
const ED = {
  ko: {
    tabs: ["Welcome & Essentials", "House Rules", "Appliances How-To", "AI Concierge"],
    tabSub: ["환영 · 필수 정보", "이용 수칙", "가전 사용법", "무엇이든 물어보세요"],
    checkoutBadge: "체크아웃", copyPw: "비밀번호 복사", copied: "복사됨",
    essentials: "자주 찾는 물건", essentialsSub: "필요한 건 여기 있어요", stay: "머무는 시간",
    rulesLead: "모두가 편히 쉬어 갈 수 있도록, 몇 가지만 부탁드려요.", host: "호스트 연락처", hostNote: "급한 일은 언제든 전화나 문자 주세요.",
    howLead: "집안 곳곳에 붙어 있던 설명서를 한곳에 모았어요.", waste: "분리수거 안내", wasteSub: "제주는 분리배출이 법으로 의무예요.", caution: "Caution", ask: "질문을 입력하세요",
    chips: ["와이파이 비번 알려줘", "현관문 어떻게 잠가요?", "쓰레기는 어떻게 버려요?", "커피머신 어떻게 써요?", "턴테이블 사용법", "아이폰 화면 미러링 방법"],
  },
  en: {
    tabs: ["Welcome & Essentials", "House Rules", "Appliances How-To", "AI Concierge"],
    tabSub: ["Welcome · the basics", "A few requests", "How things work", "Ask anything"],
    checkoutBadge: "Check-out", copyPw: "Copy password", copied: "Copied",
    essentials: "Essentials", essentialsSub: "Where to find things", stay: "Your stay",
    rulesLead: "A few small requests so everyone can rest easy.", host: "Host", hostNote: "Call or text any time if something comes up.",
    howLead: "All the little manuals from around the house, in one place.", waste: "Waste & recycling", wasteSub: "Waste sorting is mandatory in Jeju by law.", caution: "Caution", ask: "Type your question",
    chips: ["What's the Wi-Fi password?", "How do I lock the front door?", "How do I sort the trash?", "How do I use the coffee maker?", "How does the turntable work?", "How do I mirror my iPhone?"],
  },
  zh: {
    tabs: ["Welcome & Essentials", "House Rules", "Appliances How-To", "AI Concierge"],
    tabSub: ["欢迎 · 基本信息", "入住须知", "家电使用", "随时提问"],
    checkoutBadge: "退房", copyPw: "复制密码", copied: "已复制",
    essentials: "常用物品", essentialsSub: "需要的东西都在这里", stay: "入住时间",
    rulesLead: "为了让大家都能好好休息，拜托几件小事。", host: "房东联系方式", hostNote: "有急事请随时来电或发短信。",
    howLead: "把家里各处的说明书集中到了这里。", waste: "垃圾分类", wasteSub: "济州法律规定强制垃圾分类。", caution: "Caution", ask: "请输入问题",
    chips: ["Wi-Fi 密码是多少？", "大门怎么上锁？", "垃圾怎么分类？", "咖啡机怎么用？", "唱机怎么用？", "iPhone 怎么投屏？"],
  },
};
const DEVICES = { desktop: { label: "Desktop", w: 1280 }, ipad: { label: "iPad", w: 820 }, mobile: { label: "Mobile", w: 390 } };

/* 번역 대상 */
const TR_TOP = ["tagline", "welcome", "story", "signoff"];
const TR_LISTS = { faq: ["q", "a"], amenities: ["name", "location"], spots: ["name", "desc"], rules: ["title", "desc"], waste: ["title", "location", "desc"], appliances: ["name", "steps", "caution"] };

const tx = (item, field, lang) => (lang !== "ko" && (item.tr?.[lang]?.[field] || "").trim()) || item[field];
const txTop = (d, field, lang) => (lang !== "ko" && (d.i18n?.[lang]?.[field] || "").trim()) || d[field];
const hasTx = (item, field, lang) => lang === "ko" || !item[field] || !!(item.tr?.[lang]?.[field] || "").trim();

const igHandle = (s) => (s || "").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?#].*$/, "");
const igUrl = (s) => (igHandle(s) ? `https://www.instagram.com/${igHandle(s)}/` : "");

const DEFAULT_MODELS = { anthropic: "claude-opus-5-5", openai: "gpt-4.1-mini" };

/* ---------- 다국어 UI · 로컬 응답 ---------- */
/* 받침 유무로 은/는 고르기 */
const eunNeun = (w) => {
  const c = (w || "").trim().replace(/[^가-힣A-Za-z0-9]+$/, "").slice(-1).charCodeAt(0);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? "은" : "는";
};
const LANGS = {
  ko: {
    label: "한국어", name: "Korean", checkIn: "체크인", checkOut: "체크아웃", wifi: "와이파이", password: "비밀번호", bluetooth: "블루투스",
    rules: "이용 수칙", howto: "기기 사용법", amenities: "비품 위치", local: "주변 추천", guide: "안내", concierge: "AI 컨시어지",
    placeholder: "무엇이든 물어보세요", send: "보내기", copy: "복사", copied: "복사됨", noPw: "호스트에게 문의", thinking: "답변을 준비하고 있어요…",
    askHost: "호스트에게 문의",
    greet: (n) => `안녕하세요! ${n} 컨시어지예요. 와이파이, 기기 사용법, 비품 위치, 주변 추천까지 편하게 물어보세요.`,
    chips: ["와이파이 비번 알려줘", "커피머신 어떻게 써요?", "아이폰 화면 미러링 방법", "밤에 테라스 이용 가능한가요?"],
    copiedToast: "비밀번호가 복사되었습니다", howtoGuide: "가전제품 사용 가이드",
    note: "",
    a: {
      wifi: (s, p) => (p ? `와이파이는 **${s}**, 비밀번호는 **${p}** 예요.` : `와이파이 이름은 **${s}** 예요. 비밀번호는 호스트에게 확인해 주세요.`),
      bt: (b) => `블루투스 스피커는 **${b}** 를 찾아 연결하시면 돼요.`,
      checkout: (t) => `체크아웃은 **${t}** 까지예요. 나가실 때 창문과 전원만 한 번 확인해 주세요.`,
      checkin: (t) => `체크인은 **${t}** 부터 가능해요.`,
      contact: (c) => (c ? `호스트 연락처는 **${c}** 예요.` : "호스트 연락처는 예약하신 플랫폼 메시지로 확인해 주세요."),
      instagram: (h, url) => (h ? `인스타그램은 **@${h}** 예요. 머무는 동안 찍은 사진에 태그해 주시면 반가워요!\n${url}` : "인스타그램 계정은 아직 등록되어 있지 않아요."),
      amenity: (n, loc) => (loc ? `**${n}**${eunNeun(n)} **${loc}** 에 있어요.` : `**${n}** 위치는 호스트에게 확인해 주세요.`),
      amenitiesAll: (list) => `비품 위치예요.\n${list}`,
      local: (list) => `근처에서 이런 곳을 추천해요.\n${list}`,
      rule: (r) => `**${r.title}** — ${r.desc}`,
      rulesAll: (list) => `이용 수칙이에요.\n${list}`,
      wasteAll: (list) => `제주는 분리배출이 의무예요. 이렇게 나눠 주세요.\n${list}`,
      appliance: (name, steps) => `**${name}** 사용법이에요.\n${steps}`,
      howtoAll: (names) => `안내해 드릴 수 있는 기기는 ${names} 예요. 어떤 걸 알려 드릴까요?`,
      hello: (n) => `반가워요! ${n}에서 편히 쉬고 계신가요? 궁금한 걸 물어보세요.`,
      thanks: "천만에요. 좋은 시간 보내세요!",
      fallback: (c) => `그 내용은 안내문에 없어서 정확히 답하기 어려워요. 호스트에게 직접 문의해 주세요${c ? ` (${c})` : ""}. 와이파이 · 체크아웃 · 이용 수칙 · 기기 사용법 · 비품 위치는 바로 알려 드릴 수 있어요.`,
      refusal: "이 질문에는 답하기 어려워요. 호스트에게 직접 문의해 주세요.",
    },
  },
  en: {
    label: "EN", name: "English", checkIn: "Check-in", checkOut: "Check-out", wifi: "Wi-Fi", password: "Password", bluetooth: "Bluetooth",
    rules: "House rules", howto: "How-to", amenities: "Where things are", local: "Around here", guide: "Guide", concierge: "AI Concierge",
    placeholder: "Ask me anything", send: "Send", copy: "Copy", copied: "Copied", noPw: "Ask the host", thinking: "Thinking…",
    askHost: "Ask the host",
    greet: (n) => `Hi! I'm the concierge for ${n}. Ask me about Wi-Fi, appliances, where things are, or what's nearby.`,
    chips: ["What's the Wi-Fi password?", "How do I use the coffee maker?", "How do I mirror my iPhone?", "Can we use the terrace at night?"],
    copiedToast: "Password copied", howtoGuide: "Appliance guide",
    note: "\n(Some details are in the host's original language.)",
    a: {
      wifi: (s, p) => (p ? `The Wi-Fi is **${s}** and the password is **${p}**.` : `The Wi-Fi network is **${s}**. Please ask the host for the password.`),
      bt: (b) => `Look for **${b}** in your Bluetooth settings to connect to the speaker.`,
      checkout: (t) => `Check-out is by **${t}**. Please check the windows and switches before you leave.`,
      checkin: (t) => `Check-in starts at **${t}**.`,
      contact: (c) => (c ? `You can reach the host at **${c}**.` : "Please message the host through your booking platform."),
      instagram: (h, url) => (h ? `We're **@${h}** on Instagram — tag us in your photos!\n${url}` : "We don't have an Instagram account listed yet."),
      amenity: (n, loc) => (loc ? `The **${n}** are in: **${loc}**.` : `Please ask the host where the **${n}** are.`),
      amenitiesAll: (list) => `Here's where things are:\n${list}`,
      local: (list) => `A few favorites nearby:\n${list}`,
      rule: (r) => `**${r.title}** — ${r.desc}`,
      rulesAll: (list) => `Here are the house rules:\n${list}`,
      wasteAll: (list) => `Waste sorting is mandatory in Jeju. Here's how:\n${list}`,
      appliance: (name, steps) => `How to use the **${name}**:\n${steps}`,
      howtoAll: (names) => `I can walk you through: ${names}. Which one?`,
      hello: (n) => `Hello! Enjoying your stay at ${n}? Ask me anything.`,
      thanks: "You're welcome — enjoy your stay!",
      fallback: (c) => `That isn't in the house guide, so I can't answer it for sure. Please contact the host${c ? ` (${c})` : ""}. I can help right away with Wi-Fi, check-out, house rules, appliances and where things are.`,
      refusal: "I can't help with that one — please contact the host directly.",
    },
  },
  zh: {
    label: "CN", name: "Simplified Chinese", checkIn: "入住", checkOut: "退房", wifi: "Wi-Fi", password: "密码", bluetooth: "蓝牙",
    rules: "入住须知", howto: "使用方法", amenities: "物品位置", local: "周边推荐", guide: "指南", concierge: "AI 礼宾",
    placeholder: "有什么想问的？", send: "发送", copy: "复制", copied: "已复制", noPw: "请咨询房东", thinking: "正在准备回答…",
    askHost: "请咨询房东",
    greet: (n) => `您好！我是${n}的礼宾助手。Wi-Fi、电器使用方法、物品位置、周边推荐，都可以问我。`,
    chips: ["Wi-Fi 密码是多少？", "咖啡机怎么用？", "iPhone 怎么投屏？", "晚上可以用露台吗？"],
    copiedToast: "密码已复制", howtoGuide: "家电使用指南",
    note: "\n（部分内容为房东原文）",
    a: {
      wifi: (s, p) => (p ? `Wi-Fi 名称是 **${s}**，密码是 **${p}**。` : `Wi-Fi 名称是 **${s}**，密码请向房东确认。`),
      bt: (b) => `在蓝牙设置中选择 **${b}** 即可连接音箱。`,
      checkout: (t) => `退房时间为 **${t}** 之前。离开前请检查门窗和电源。`,
      checkin: (t) => `入住时间为 **${t}** 起。`,
      contact: (c) => (c ? `房东联系方式：**${c}**` : "请通过预订平台给房东发消息。"),
      instagram: (h, url) => (h ? `我们的 Instagram 是 **@${h}**，欢迎在照片中标记我们！\n${url}` : "暂时还没有登记 Instagram 账号。"),
      amenity: (n, loc) => (loc ? `**${n}** 在 **${loc}**。` : `**${n}** 的位置请向房东确认。`),
      amenitiesAll: (list) => `物品位置：\n${list}`,
      local: (list) => `附近推荐：\n${list}`,
      rule: (r) => `**${r.title}** — ${r.desc}`,
      rulesAll: (list) => `入住须知：\n${list}`,
      wasteAll: (list) => `济州法律规定强制垃圾分类，请这样分：\n${list}`,
      appliance: (name, steps) => `**${name}** 使用方法：\n${steps}`,
      howtoAll: (names) => `我可以介绍：${names}。想了解哪一个？`,
      hello: (n) => `您好！欢迎入住${n}，有问题随时问我。`,
      thanks: "不客气，祝您住得愉快！",
      fallback: (c) => `指南里没有这部分内容，无法准确回答。请直接联系房东${c ? `（${c}）` : ""}。Wi-Fi、退房、入住须知、电器使用方法和物品位置我可以马上告诉您。`,
      refusal: "这个问题我无法回答，请直接联系房东。",
    },
  },
};

const BUILTIN_INTENTS = [
  { id: "wifi", kw: ["와이파이", "wifi", "wi-fi", "인터넷", "비번", "비밀번호", "internet", "password", "无线", "网络", "密码", "上网"] },
  { id: "bt", kw: ["블루투스", "스피커", "bluetooth", "speaker", "蓝牙", "音箱"] },
  { id: "checkout", kw: ["체크아웃", "퇴실", "checkout", "check-out", "check out", "退房"] },
  { id: "checkin", kw: ["체크인", "입실", "checkin", "check-in", "check in", "arrive", "入住"] },
  { id: "contact", kw: ["연락", "호스트", "전화", "문의", "사장님", "host", "contact", "call", "phone", "联系", "房东", "电话"] },
  { id: "instagram", kw: ["인스타", "인스타그램", "sns", "instagram", "insta", "ig", "照片墙", "ins"] },
  { id: "local", kw: ["근처", "주변", "추천", "가볼", "산책", "맛집", "카페", "놀거리", "nearby", "around", "recommend", "walk", "cafe", "café", "visit", "附近", "周边", "推荐", "散步", "咖啡馆", "好去处"] },
  { id: "amenitiesAll", kw: ["비품", "어디", "위치", "where", "location", "在哪", "位置"] },
  { id: "wasteAll", kw: ["분리수거", "쓰레기", "분리배출", "trash", "garbage", "waste", "recycling", "垃圾", "分类", "回收"] },
  { id: "rulesAll", kw: ["규칙", "수칙", "주의사항", "rule", "rules", "规则", "须知"] },
  { id: "howtoAll", kw: ["기기", "가전", "사용법", "appliance", "how to use", "电器", "怎么用"] },
  { id: "thanks", kw: ["고마", "감사", "thank", "thanks", "谢谢"] },
  { id: "hello", kw: ["안녕", "hello", "hi", "hey", "你好"] },
];

const splitKw = (s) => (s || "").split(",").map((k) => k.trim().toLowerCase()).filter(Boolean);
const stepsOf = (text) => (text || "").split("\n").map((l) => l.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean);

function scoreKw(q, kws) {
  let score = 0;
  for (const k of kws) {
    if (!k) continue;
    if (/^[a-z]{1,3}$/.test(k)) { // 짧은 영문 키워드는 단어 단위로만 (hi → this 오탐 방지)
      if (new RegExp(`\\b${k}\\b`).test(q)) score += k.length;
    } else if (q.includes(k)) score += k.length;
  }
  return score;
}

/* 질문 문장에서 뽑는 보조 키워드 (조사 떼고, 흔한 말은 빼고) */
const FAQ_STOP = ["숙소", "근처", "근방", "주변", "어디", "어디에", "있나", "있어", "혹시", "가능", "어떻게", "여기", "이곳", "있는지", "알려", "주세요"];
const faqTokens = (text) => (text || "").toLowerCase().split(/[\s?!.,·]+/)
  .map((w) => w.replace(/(에서|으로|이나|이랑|하고|나요|까요|어요|아요|이에요|예요|이|가|은|는|을|를|에|의|도|로|요)$/, ""))
  .filter((w) => w.length >= 2 && !FAQ_STOP.includes(w));

function localAnswer(question, d, lang) {
  const L = LANGS[lang];
  const A = L.a;
  const q = question.toLowerCase();
  const names = (item, field) => ["ko", "en", "zh"].map((l) => (tx(item, field, l) || "").toLowerCase());
  const cands = BUILTIN_INTENTS.map((it) => ({ type: it.id, score: scoreKw(q, it.kw) }));
  d.rules.forEach((r) => cands.push({ type: "rule", item: r, score: scoreKw(q, [...splitKw(r.keywords), ...names(r, "title")]) * 1.1 }));
  (d.waste || []).forEach((w) => cands.push({ type: "waste", item: w, score: scoreKw(q, [...splitKw(w.keywords), ...names(w, "title")]) * 1.25 }));
  d.appliances.forEach((a) => cands.push({ type: "appliance", item: a, score: scoreKw(q, [...splitKw(a.keywords), ...names(a, "name")]) * 1.2 }));
  (d.faq || []).forEach((f) => {
    const auto = scoreKw(q, ["ko", "en", "zh"].flatMap((l) => faqTokens(tx(f, "q", l))));
    cands.push({ type: "faq", item: f, score: scoreKw(q, [...splitKw(f.keywords), ...names(f, "q")]) * 1.4 + (auto >= 3 ? auto : 0) });
  });
  d.amenities.forEach((a) => cands.push({ type: "amenity", item: a, score: scoreKw(q, [...splitKw(a.keywords), ...names(a, "name")]) * 1.3 }));
  cands.sort((x, y) => y.score - x.score);
  const best = cands[0];
  if (!best || best.score === 0) return A.fallback(d.hostContact);

  const noteIf = (ok) => (ok ? "" : L.note);
  const allTx = (list, fields) => list.every((it) => fields.every((f) => hasTx(it, f, lang)));
  switch (best.type) {
    case "wifi": return A.wifi(d.wifiSsid, d.wifiPw);
    case "bt": return A.bt(d.bluetooth);
    case "checkout": return A.checkout(d.checkOut);
    case "checkin": return A.checkin(d.checkIn);
    case "contact": return A.contact(d.hostContact);
    case "thanks": return A.thanks;
    case "hello": return A.hello(d.name);
    case "instagram": return A.instagram(igHandle(d.instagram), igUrl(d.instagram));
    case "local":
      return A.local(d.spots.map((s, i) => `${i + 1}. ${tx(s, "name", lang)} — ${tx(s, "desc", lang)}`).join("\n")) + noteIf(allTx(d.spots, ["name", "desc"]));
    case "amenitiesAll":
      return A.amenitiesAll(d.amenities.map((a) => `· ${tx(a, "name", lang)} — ${tx(a, "location", lang) || L.askHost}`).join("\n")) + noteIf(allTx(d.amenities, ["name", "location"]));
    case "amenity": {
      const a = best.item;
      return A.amenity(tx(a, "name", lang), tx(a, "location", lang)) + noteIf(hasTx(a, "name", lang) && hasTx(a, "location", lang));
    }
    case "faq": {
      const f = best.item;
      return (tx(f, "a", lang) || A.fallback(d.hostContact)) + noteIf(hasTx(f, "a", lang));
    }
    case "rulesAll":
      return A.rulesAll(d.rules.map((r) => `· ${tx(r, "title", lang)} — ${tx(r, "desc", lang)}`).join("\n")) + noteIf(allTx(d.rules, ["title", "desc"]));
    case "wasteAll":
      return A.wasteAll((d.waste || []).map((w) => `· ${tx(w, "title", lang)} — ${tx(w, "location", lang)}: ${tx(w, "desc", lang)}`).join("\n"));
    case "waste": {
      const w = best.item;
      return A.rule({ title: tx(w, "title", lang), desc: `${tx(w, "location", lang)} · ${tx(w, "desc", lang)}` });
    }
    case "howtoAll":
      return A.howtoAll(d.appliances.map((a) => tx(a, "name", lang)).join(", ")) + noteIf(allTx(d.appliances, ["name"]));
    case "rule": {
      const r = best.item;
      return A.rule({ title: tx(r, "title", lang), desc: tx(r, "desc", lang) }) + noteIf(hasTx(r, "title", lang) && hasTx(r, "desc", lang));
    }
    case "appliance": {
      const a = best.item;
      const caution = (tx(a, "caution", lang) || "").trim();
      const steps = stepsOf(tx(a, "steps", lang)).map((s, i) => `${i + 1}. ${s}`).join("\n") + (caution ? `\n⚠ ${caution}` : "");
      return A.appliance(tx(a, "name", lang), steps) + noteIf(hasTx(a, "name", lang) && hasTx(a, "steps", lang));
    }
    default: return A.fallback(d.hostContact);
  }
}

/* ---------- 실제 LLM 호출 (선택) ---------- */
function buildSystemPrompt(d, lang) {
  const info = {
    name: d.name, nameEn: d.nameEn, welcome: d.welcome, story: d.story, checkIn: d.checkIn, checkOut: d.checkOut,
    wifi: { ssid: d.wifiSsid, password: d.wifiPw || "(not provided — ask the host)" },
    bluetoothSpeaker: d.bluetooth, instagram: igUrl(d.instagram) || "(none)",
    hostContact: d.hostContact || "(message the host via the booking platform)",
    faq: (d.faq || []).filter((f) => f.q && f.a).map((f) => ({ question: f.q, answer: f.a })),
    whereThingsAre: d.amenities.map((a) => ({ item: a.name, location: a.location || "(unknown — ask the host)" })),
    nearby: d.spots.map((s) => ({ name: s.name, note: s.desc })),
    houseRules: d.rules.map((r) => ({ title: r.title, detail: r.desc })),
    wasteSorting: (d.waste || []).map((w) => ({ type: w.title, where: w.location, how: w.desc })),
    appliances: d.appliances.map((a) => ({ name: a.name, steps: stepsOf(a.steps), caution: a.caution || "" })),
  };
  return [
    `You are the in-house concierge for "${d.name}", a boutique stay. Guests chat with you on their phone.`,
    `Always reply in ${LANGS[lang].name}, translating the house information as needed.`,
    "Keep replies short and warm: 1–4 sentences, or numbered steps for appliances.",
    "Answer only from the house information below. If the answer is not there, say so plainly and suggest contacting the host. Never invent passwords, times, locations, prices or rules.",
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

function QRCode({ text, size = "24mm" }) {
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
    <svg viewBox={`0 0 ${n + 4} ${n + 4}`} style={{ width: size, height: size }} shapeRendering="crispEdges" className="gs-qr" role="img" aria-label="QR code" data-real={state.real ? "1" : "0"}>
      <rect width={n + 4} height={n + 4} fill="#fff" />
      <path d={d} fill="#111" />
    </svg>
  );
}

const escWifi = (s) => (s || "").replace(/([\\;,:"])/g, "\\$1");
const wifiQr = (d) => `WIFI:T:${d.wifiPw ? "WPA" : "nopass"};S:${escWifi(d.wifiSsid)};${d.wifiPw ? `P:${escWifi(d.wifiPw)};` : ""};`;

function RichText({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : <React.Fragment key={i}>{part}</React.Fragment>
  );
}

function useFonts() {
  useEffect(() => {
    [
      "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css",
      "https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&family=Gowun+Batang:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap",
    ].forEach((href) => {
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
const PANEL_NAMES = {
  book: { outside: ["4p 뒷표지", "1p 앞표지"], inside: ["2p House Rules", "3p 가전 How-To"] },
  tri: { outside: ["앞면 2단 (로컬 & 스토리)", "앞면 3단 (AI 컨시어지 & 와이파이)", "앞면 1단 (표지)"], inside: ["뒷면 1단 (웰컴 & 비품)", "뒷면 2단 (이용 수칙)", "뒷면 3단 (가전 사용법)"] },
};
const PANEL_TAGS = {
  book: { outside: ["4p · 뒷표지", "1p · 앞표지"], inside: ["2p · 속면 왼쪽", "3p · 속면 오른쪽"] },
  tri: { outside: ["안쪽으로 접히는 날개", "뒷표지", "표지"], inside: ["펼친 면 왼쪽", "펼친 면 가운데", "펼친 면 오른쪽 (날개 안쪽)"] },
};

/* =====================================================================
   숙소 진단 (7개 항목) · 브랜드 키트 · 로고 스티커
   ===================================================================== */
const DIAG = [
  { id: "def", title: "브랜드 정의", sub: "누구를 위한, 어떤 곳인가", tool: { tab: "brand", label: "브랜드 키트에서 정리하기" }, q: [
    ["숙소를 한 문장으로 말할 수 있어요", "장소 + 손님이 얻는 경험 + 차별점 한 가지로 한 문장을 만들어 보세요. 6가지를 다 넣으면 아무것도 기억에 남지 않아요."],
    ["주로 오는 손님(타깃)을 알고 있어요", "예약 기록에서 손님 유형, 연령대, 국적 비율을 정리해 보세요. 광고와 안내 언어가 여기서 정해져요."],
    ["다른 숙소와 다른 점을 3가지 댈 수 있어요", "'감성 인테리어'처럼 흔한 말 대신, 우리만 할 수 있는 구체적인 사실을 적어 보세요."],
    ["숙소를 표현하는 '느낌' 단어 3개가 있어요", "정원·복층 같은 '무엇이 있는지'가 아니라 따뜻함·정성처럼 '어떤 느낌인지'로 정하세요."],
    ["이름에 담긴 이야기를 한 줄로 말할 수 있어요", "이름의 뜻을 한 줄로 정리해 소개글과 안내문 첫머리에 넣으세요."],
  ] },
  { id: "brand", title: "브랜드 표현", sub: "로고 · 색 · 이름이 일관된가", tool: { tab: "brand", label: "로고·색 만들기" }, q: [
    ["로고가 있고, 어디서나 같은 모양으로 써요", "로고 하나를 정해 인스타 프로필, 리스팅, 안내문에 똑같이 쓰세요."],
    ["대표 색 1~2개가 정해져 있어요", "메인 색과 바탕 색만 먼저 정해도 사진과 안내문 분위기가 맞춰져요."],
    ["인스타 · 리스팅 · 안내문의 분위기가 비슷해요", "세 곳을 나란히 놓고 색과 글씨체가 같은지 비교해 보세요."],
    ["손님 손에 닿는 것(포장·메뉴·어메니티)에 로고가 있어요", "조식 메뉴 카드, 포장 스티커처럼 사진에 찍히는 곳부터 로고를 넣으세요."],
    ["대표 이름이 하나로 정해져 있어요", "한글·영어 이름이 섞이면 검색이 나뉘어요. 대표 이름 하나와 보조 이름을 정하세요."],
  ] },
  { id: "listing", title: "첫인상 (리스팅)", sub: "사진 · 제목 · 소개글", tool: null, q: [
    ["대표 사진 한 장만 봐도 어떤 숙소인지 알 수 있어요", "가장 큰 차별점(예: 조식 테이블)을 첫 번째 사진으로 두세요."],
    ["리스팅 제목에 이 집만의 특징이 들어가 있어요", "지역 + 차별점 + 숙소 형태 순서로 제목을 바꿔 보세요."],
    ["소개글 첫 두 줄에 손님이 얻는 경험이 나와요", "시설 나열보다 '아침에 무엇을 하게 되는지'를 먼저 쓰세요."],
    ["사진이 밝고 선명하며 10장 이상이에요", "오전 자연광에서 다시 찍고, 공간마다 넓은 컷과 디테일 컷을 하나씩 두세요."],
    ["주요 손님 언어로 된 소개글이 있어요", "외국인 손님이 많다면 영어 소개글을 먼저 다듬으세요."],
  ] },
  { id: "price", title: "가격과 상품", sub: "타깃에 맞는 가격 · 우리만의 상품", tool: null, q: [
    ["비슷한 숙소와 비교해서 가격을 정했어요", "같은 지역·비슷한 규모 숙소 5곳의 주중·주말 가격을 표로 정리해 보세요."],
    ["주중 · 주말 · 성수기 가격이 나뉘어 있어요", "요일과 시즌별로 가격을 나누면 비수기 예약이 늘어요."],
    ["숙소만의 추가 상품이 있어요", "조식, 기념품, 장기 숙박 할인처럼 우리 강점을 상품으로 만들어 보세요."],
    ["왜 이 가격인지 소개에 드러나요", "가격에 포함된 것(조식, 프라이빗 공간 등)을 소개글에 분명히 쓰세요."],
  ] },
  { id: "guest", title: "손님 경험", sub: "체크인부터 퇴실까지", tool: { tab: "leaflet", label: "가이드북 만들기" }, q: [
    ["체크인 · 와이파이 · 기기 사용법을 묻지 않고 알 수 있어요", "가이드북과 모바일 안내로 자주 묻는 것을 미리 알려 주세요."],
    ["외국어 안내가 있어요", "영어·중국어 안내를 함께 두면 문의가 줄어요."],
    ["이 집만의 순간을 느낄 장치가 있어요", "웰컴 카드, 음악, 향처럼 기억에 남는 작은 장치를 하나 정하세요."],
    ["퇴실 안내가 명확해요", "퇴실 시간과 쓰레기·문 잠금 방법을 한 장에 정리해 두세요."],
  ] },
  { id: "ops", title: "응대와 운영", sub: "문의 · 반복 질문 · 일정", tool: { tab: "mobile", label: "AI 컨시어지 테스트" }, q: [
    ["문의에 보통 1시간 안에 답해요", "자주 오는 질문은 자동 응답으로 먼저 답하게 해 보세요."],
    ["자주 받는 질문의 답이 미리 안내돼 있어요", "와이파이·주차·쓰레기처럼 반복되는 질문을 목록으로 만들어 안내에 넣으세요."],
    ["미리 써 둔 답변 문구가 있어요", "예약 확정, 체크인 전날, 퇴실 후 메시지 3개부터 템플릿으로 만드세요."],
    ["청소 · 체크아웃 일정이 한눈에 관리돼요", "예약 달력과 청소 일정을 한 곳에서 보도록 정리하세요."],
  ] },
  { id: "review", title: "후기와 재방문", sub: "리뷰 · 답글 · 다시 오게 하는 장치", tool: { tab: "brand", label: "리뷰 요청 스티커 만들기" }, q: [
    ["최근 3개월 동안 리뷰가 꾸준히 달려요", "퇴실 다음 날 감사 메시지와 함께 리뷰를 부탁해 보세요."],
    ["리뷰에 답글을 달아요", "좋은 리뷰에도, 아쉬운 리뷰에도 이틀 안에 짧게 답해 주세요."],
    ["리뷰를 부탁하는 장치가 있어요 (스티커 · 메시지)", "리뷰 QR이 들어간 스티커를 조식 테이블이나 웰컴 카드에 붙여 보세요."],
    ["다시 온 손님이 있거나 재방문 혜택이 있어요", "재방문 할인 코드나 작은 선물을 정해 두세요."],
  ] },
];
const DIAG_OPTS = [["예", 2], ["일부", 1], ["아니오", 0]];

function diagScore(answers, sec) {
  const a = (answers || {})[sec.id] || [];
  const vals = sec.q.map((_, i) => a[i]).filter((v) => v === 0 || v === 1 || v === 2);
  if (!vals.length) return null;
  const sum = vals.reduce((x, y) => x + y, 0);
  return Math.round((sum / (2 * vals.length)) * 5 * 2) / 2;
}

function Radar({ scores, colors }) {
  const n = DIAG.length, cx = 160, cy = 150, R = 105;
  const pt = (i, r) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
  };
  const ring = (k) => DIAG.map((_, i) => pt(i, (R * k) / 5).map((v) => v.toFixed(1)).join(",")).join(" ");
  const poly = DIAG.map((sec, i) => pt(i, (R * (scores[sec.id] || 0)) / 5).map((v) => v.toFixed(1)).join(",")).join(" ");
  return (
    <svg viewBox="-40 0 400 300" className="dg-radar" role="img" aria-label="진단 점수 차트">
      {[1, 2, 3, 4, 5].map((k) => <polygon key={k} points={ring(k)} fill="none" stroke="#d9d4c8" strokeWidth={k === 5 ? 1.4 : 0.8} />)}
      {DIAG.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#e3dfd5" strokeWidth="0.8" />; })}
      <polygon points={poly} fill={colors.point} fillOpacity=".35" stroke={colors.main} strokeWidth="2" strokeLinejoin="round" />
      {DIAG.map((sec, i) => {
        const v = scores[sec.id];
        const [x, y] = pt(i, (R * (v || 0)) / 5);
        const [lx, ly] = pt(i, R + 22);
        return (
          <g key={sec.id}>
            {v != null && <circle cx={x} cy={y} r="3.2" fill={colors.main} />}
            <text x={lx} y={ly} textAnchor={Math.abs(lx - cx) < 8 ? "middle" : lx > cx ? "start" : "end"} dominantBaseline="middle" fontSize="11" fontWeight="700" fill={v == null ? "#aaa59a" : "#1d1d1b"}>
              {sec.title.replace(" (리스팅)", "")}{v != null ? ` ${v}` : ""}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function mixHex(a, b, t) {
  const pa = a.replace("#", ""), pb = b.replace("#", "");
  const c = [0, 2, 4].map((i) => Math.round(parseInt(pa.substr(i, 2), 16) * (1 - t) + parseInt(pb.substr(i, 2), 16) * t));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
}
const brandTheme = (b) => {
  const c = (b && b.colors) || {};
  return { label: "브랜드 색", note: "브랜드 키트에서 정한 색", bg: c.base || "#F4EDE1", ink: c.main || "#3a2a1e", paper: mixHex(c.base || "#F4EDE1", "#ffffff", 0.6), accent: mixHex(c.point || "#E8B44C", c.main || "#5A3E2B", 0.45), line: "rgba(60,40,30,.18)" };
};

let _uid = 0;
/* 로고: 둥근 배지 · 위 아래로 이름이 둘러져요 */
function BrandLogo({ b, kind, style }) {
  const id = React.useMemo(() => `bl${++_uid}`, []);
  if (kind === "custom" && b.logoImg) return <img src={b.logoImg} alt={`${b.nameEn} 로고`} className="bk-logo bk-logo-img" style={style} />;
  if (kind === "custom") kind = "plate";
  const c = b.colors;
  const name = (b.nameEn || "").toUpperCase();
  const place = (b.place || "").toUpperCase();
  const sw = { stroke: c.main, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" };
  return (
    <svg viewBox="0 0 200 200" style={style} className="bk-logo" role="img" aria-label={`${b.nameEn} 로고`}>
      <defs>
        <path id={`${id}t`} d="M30 100a70 70 0 0 1 140 0" />
        <path id={`${id}b`} d="M24 100a76 76 0 0 0 152 0" />
      </defs>
      <circle cx="100" cy="100" r="96" fill={c.base} stroke={c.main} strokeWidth="3" />
      <circle cx="100" cy="100" r="86" fill="none" stroke={c.main} strokeWidth="1" opacity=".5" />
      {kind !== "word" && <>
        <text fontFamily="'Cormorant Garamond', serif" fontWeight="700" fontSize="19" letterSpacing="3.5" fill={c.main}><textPath href={`#${id}t`} startOffset="50%" textAnchor="middle">{name}</textPath></text>
        <text fontFamily="Pretendard, sans-serif" fontWeight="600" fontSize="10" letterSpacing="3" fill={c.main}><textPath href={`#${id}b`} startOffset="50%" textAnchor="middle">{place}</textPath></text>
      </>}
      {kind === "plate" && <>
        <circle cx="100" cy="108" r="40" fill="#fff" {...{ stroke: c.main, strokeWidth: 3 }} />
        <circle cx="100" cy="108" r="30" {...sw} strokeWidth="1.4" opacity=".55" />
        <path d="M78 118a22 22 0 0 1 44 0z" fill={c.point} stroke={c.main} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M100 86v-7M84 93l-5-5M116 93l5-5" {...sw} strokeWidth="2.4" />
        <path d="M80 118h40" {...sw} strokeWidth="2.4" />
        <path d="M48 88v40M43 88v12a5 5 0 0 0 10 0V88" {...sw} strokeWidth="2.4" />
        <path d="M152 128V88c6 4 7 16 0 22" {...sw} strokeWidth="2.4" />
      </>}
      {kind === "house" && <>
        <path d="M62 150V104l38-30 38 30v46z" fill="#fff" {...{ stroke: c.main, strokeWidth: 3, strokeLinejoin: "round" }} />
        <path d="M54 110l46-38 46 38" {...sw} />
        <circle cx="100" cy="100" r="8" {...sw} strokeWidth="2.4" />
        <path d="M100 92v16M92 100h16" {...sw} strokeWidth="1.6" />
        <path d="M88 150v-20a12 12 0 0 1 24 0v20" fill={c.point} stroke={c.main} strokeWidth="2.4" />
        <path d="M62 124h18M120 124h18M62 137h18M120 137h18" {...sw} strokeWidth="1.2" opacity=".55" />
        <circle cx="142" cy="66" r="15" fill={c.main} />
        <circle cx="142" cy="66" r="5" fill={c.point} />
        <path d="M44 150h112" {...sw} />
        <path d="M50 150c0-10 4-16 9-18M60 150c0-8-2-13-6-16" stroke={c.sub} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </>}
      {kind === "word" && <>
        <text x="100" y="96" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontStyle="italic" fontWeight="700" fontSize="40" fill={c.main}>{(b.nameEn || "").split(" ")[0]}</text>
        <text x="100" y="124" textAnchor="middle" fontFamily="Pretendard, sans-serif" fontWeight="700" fontSize="13" letterSpacing="6" fill={c.main}>{(b.nameEn || "").split(" ").slice(1).join(" ").toUpperCase() || "STAY"}</text>
        <path d="M86 140h22v6a11 11 0 0 1-22 0zM108 142c6 0 6 7 0 7" fill={c.point} stroke={c.main} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M92 134c-2-3 2-4 0-7M100 134c-2-3 2-4 0-7" stroke={c.main} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <text x="100" y="58" textAnchor="middle" fontFamily="Pretendard, sans-serif" fontWeight="600" fontSize="9" letterSpacing="3" fill={c.main}>{place}</text>
      </>}
    </svg>
  );
}

const SHOP_BLEED = 2; // 인쇄소용 도련(mm): 칼선 밖으로 바탕색을 이만큼 더 깔아요

const STICKER_TYPES = {
  logo: "로고",
  review: "리뷰 요청",
  breakfast: "조식 · 굿모닝",
  thanks: "감사 인사",
  gift: "포장 · 기념품",
  slogan: "슬로건 (한글)",
  insta: "인스타 팔로우",
};

/* 스티커 스타일: 브랜드 색을 바탕으로 분위기만 바꿔요 */
const STICKER_LOOKS = {
  classic: { label: "기본", sub: "깔끔한 라인", colors: (c) => c },
  vintage: { label: "빈티지", sub: "크라프트 · 점선 링", colors: (c) => ({ ...c, base: mixHex(c.base, "#C9A878", 0.4), main: mixHex(c.main, "#2B1B10", 0.25) }) },
  modern: { label: "모던", sub: "단색 면 · 굵은 고딕", colors: (c) => ({ ...c, base: c.main, main: "#FFFFFF" }) },
};

const star4 = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`;

function StickerDeco({ look, shape, c }) {
  const round = shape === "circle";
  if (look === "vintage") return (
    <svg className="bk-deco" viewBox="0 0 100 100" aria-hidden="true">
      {round
        ? <circle cx="50" cy="50" r="42" fill="none" stroke={c.main} strokeWidth="1.3" strokeLinecap="round" strokeDasharray="0.01 2.6" />
        : <rect x="7.5" y="7.5" width="85" height="85" rx="6" fill="none" stroke={c.main} strokeWidth="1.3" strokeLinecap="round" strokeDasharray="0.01 2.6" />}
      {(round ? [[7.2, 50], [92.8, 50]] : [[7.5, 7.5], [92.5, 7.5], [7.5, 92.5], [92.5, 92.5]]).map(([x, y]) => <path key={`${x}${y}`} d={star4(x, y, 2.6)} fill={c.main} />)}
    </svg>
  );
  if (look === "modern") return <i className="bk-bar" style={{ background: c.point }} />;
  return null;
}

function Sticker({ b: b0, type, size, shape, cut, ig, shop, look = "classic" }) {
  const LK = STICKER_LOOKS[look] ? look : "classic";
  const b = { ...b0, colors: STICKER_LOOKS[LK].colors(b0.colors) };
  const c = b.colors;
  const box = { width: `${size}mm`, height: `${size}mm`, borderRadius: shape === "circle" ? "50%" : "5mm", background: c.base, color: c.main, borderColor: c.main };
  if (shop) { cut = false; box.boxShadow = `0 0 0 ${SHOP_BLEED}mm ${c.base}`; }
  const sc = `${shop ? "shop" : ""} sty-${LK} ${shape === "circle" ? "" : "sq"}`;
  const k = size / 50; // 글자 크기 기준 (50mm = 1)
  const fs = (pt) => ({ fontSize: `${(pt * k).toFixed(2)}pt` });
  let inner;
  if (type === "logo") return <div className={`bk-st logo ${cut ? "cut" : ""} ${sc}`} style={{ ...box, background: shop ? c.base : "transparent", borderColor: "transparent" }}><BrandLogo b={b} kind={b.logo} style={{ width: "100%", height: "100%" }} /></div>;
  if (type === "review") inner = (<>
    <b style={fs(11)}>Enjoyed your stay?</b>
    {b.reviewUrl ? <QRCode text={b.reviewUrl} size={`${(size * 0.34).toFixed(1)}mm`} /> : <span className="bk-heart" style={fs(20)}>♥</span>}
    <em style={fs(8.5)}>Leave us a review</em>
    <small style={fs(6)}>{b.nameEn}</small>
  </>);
  if (type === "breakfast") inner = (<>
    <i className="bk-sun" style={{ width: `${size * 0.26}mm`, height: `${size * 0.13}mm`, background: c.point, borderColor: c.main }} />
    <b style={fs(13)}>Good morning!</b>
    <em style={fs(7.5)}>Homemade breakfast<br />by Mom &amp; Daughter</em>
    <small style={fs(6)}>{b.nameEn}</small>
  </>);
  if (type === "thanks") inner = (<>
    <b className="serif" style={fs(17)}>Thank you</b>
    <em style={fs(7.5)}>for staying with us</em>
    <span className="bk-dot" style={{ background: c.point }} />
    <small style={fs(6.5)}>{b.nameEn} · {b.place}</small>
  </>);
  if (type === "gift") inner = (<>
    <small style={fs(6.5)}>MADE WITH LOVE AT</small>
    <b className="serif" style={fs(15)}>{b.nameEn}</b>
    <em style={fs(7)}>{b.sloganEn}</em>
  </>);
  if (type === "insta") inner = (<>
    <b style={fs(11)}>Follow us</b>
    {igUrl(ig) ? <QRCode text={igUrl(ig)} size={`${(size * 0.34).toFixed(1)}mm`} /> : <span className="bk-ig" style={{ width: `${size * 0.3}mm`, height: `${size * 0.3}mm` }}><Icon name="instagram" size={48} stroke={2.4} /></span>}
    <em style={fs(igHandle(ig).length > 14 ? 6.5 : 8)}>{igHandle(ig) ? `@${igHandle(ig)}` : "@instagram"}</em>
    <small style={fs(6)}>{b.nameEn}</small>
  </>);
  if (type === "slogan") inner = (<>
    <b className="ko" style={fs(12)}>{b.sloganKo}</b>
    <span className="bk-dot" style={{ background: c.point }} />
    <small style={fs(6.5)}>{b.nameKo}</small>
  </>);
  return <div className={`bk-st ${cut ? "cut" : ""} ${sc}`} style={box}><StickerDeco look={LK} shape={shape} c={c} />{inner}</div>;
}

/* 올린 그림을 최대 1000px로 줄여 dataURL로 (저장 공간 절약, PNG 투명 배경 유지) */
const fileToArt = (file) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onerror = reject;
  r.onload = () => {
    if (file.type === "image/svg+xml") return resolve(r.result); // SVG는 벡터 그대로 (인쇄 선명)
    const im = new Image();
    im.onerror = () => reject(new Error("이미지를 읽지 못했어요"));
    im.onload = () => {
      const k = Math.min(1, 1000 / Math.max(im.width || 1000, im.height || 1000));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round((im.width || 1000) * k));
      c.height = Math.max(1, Math.round((im.height || 1000) * k));
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      resolve(file.type === "image/jpeg" ? c.toDataURL("image/jpeg", 0.86) : c.toDataURL("image/png"));
    };
    im.src = r.result;
  };
  r.readAsDataURL(file);
});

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
  const [printMode, setPrintMode] = useState("leaflet");
  const [diagOpen, setDiagOpen] = useState("def");
  const [artMsg, setArtMsg] = useState("");
  const [side, setSide] = useState("outside");
  const [lang, setLang] = useState("ko");
  const [mobileTab, setMobileTab] = useState("guide");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openAppliance, setOpenAppliance] = useState(null);
  const [scale, setScale] = useState(1);
  const [overflow, setOverflow] = useState({});
  const [editLang, setEditLang] = useState("ko");
  const [translating, setTranslating] = useState(false);
  const [trMsg, setTrMsg] = useState("");
  const [saveModal, setSaveModal] = useState(null); // "save" | "load" | null
  const [device, setDevice] = useState("ipad");
  const [edTab, setEdTab] = useState(0);
  const [edEdit, setEdEdit] = useState(false); // 에디토리얼 탭에서 호스트 편집 폼 열기
  const [saveName, setSaveName] = useState("");
  const [savedList, setSavedList] = useState(() => { try { return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"); } catch (e) { return []; } });
  const [saveMsg, setSaveMsg] = useState("");

  const previewRef = useRef(null);
  const chatEndRef = useRef(null);
  const panelRefs = useRef({});

  const allThemes = { ...THEMES, brand: brandTheme(data.brand) };
  const theme = allThemes[data.theme] || THEMES.butter;
  const L = LANGS[lang];
  const themeVars = { "--bg": theme.bg, "--ink": theme.ink, "--paper": theme.paper, "--accent": theme.accent, "--line": theme.line };
  const bleed = Number(data.bleed) || 0;
  const fmt = FORMATS[data.format] ? data.format : "tri";
  const artMode = ART_MODES[data.artMode] ? data.artMode : "line";
  const trimW = fmt === "book" ? PAGE_W * 2 : 297;
  const trimH = fmt === "book" ? PAGE_H : 210;
  const sheetW = trimW + bleed * 2;
  const sheetH = trimH + bleed * 2;
  const pageSize = printMode === "sticker" ? "210mm 297mm" : bleed ? `${sheetW}mm ${sheetH}mm` : fmt === "book" ? "A3 landscape" : "A4 landscape";

  useEffect(() => {
    const { ai, ...rest } = data;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...rest, ai: { ...ai, apiKey: "" } }));
    } catch (e) {
      setArtMsg("브라우저 저장 공간이 가득 찼어요. 큰 그림을 줄이거나 몇 개를 원래대로 돌려 주세요.");
    }
  }, [data]);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(Math.min(1, (entry.contentRect.width - 4) / (sheetW * MM))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [sheetW, tab]);

  // 6개 패널 넘침 감지
  useLayoutEffect(() => {
    const next = {};
    Object.entries(panelRefs.current).forEach(([k, el]) => { if (el && el.scrollHeight > el.clientHeight + 1) next[k] = true; });
    setOverflow((o) => (JSON.stringify(o) === JSON.stringify(next) ? o : next));
  });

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
  const addItem = (list, item) => setData((d) => ({ ...d, [list]: [...d[list], { id: uid(), keywords: "", tr: {}, ...item }] }));

  const getTop = (field) => (editLang === "ko" ? data[field] : data.i18n?.[editLang]?.[field] || "");
  const setTop = (field) => (e) => {
    const value = e.target.value;
    setData((d) => (editLang === "ko"
      ? { ...d, [field]: value }
      : { ...d, i18n: { ...d.i18n, [editLang]: { ...(d.i18n?.[editLang] || {}), [field]: value } } }));
  };
  const getItem = (item, field) => (editLang === "ko" ? item[field] : item.tr?.[editLang]?.[field] || "");
  const setItemField = (list, id, field, value, translatable = true) => {
    if (editLang === "ko" || !translatable) return updateItem(list, id, field, value);
    setData((d) => ({
      ...d,
      [list]: d[list].map((it) => (it.id === id ? { ...it, tr: { ...it.tr, [editLang]: { ...(it.tr?.[editLang] || {}), [field]: value } } } : it)),
    }));
  };
  const origPh = (text, fallback) => (editLang === "ko" ? fallback : text ? `원문: ${text.split("\n")[0]}` : fallback);
  const langBadge = editLang === "ko" ? "" : editLang === "en" ? " · EN" : " · 中文";

  const resetSample = () => {
    if (window.confirm("입력한 내용을 지우고 안목5감도 샘플로 되돌릴까요?")) setData({ ...SAMPLE, ai: { ...data.ai } });
  };
  /* --- 저장된 숙소 (이 브라우저 localStorage) --- */
  const writeSaved = (list) => { setSavedList(list); localStorage.setItem(SAVED_KEY, JSON.stringify(list)); };
  const openSave = (mode) => { setSaveName(data.name || ""); setSaveMsg(""); setSaveModal(mode); };
  const saveStay = () => {
    const name = saveName.trim() || data.name || "이름 없는 숙소";
    const { ai, ...rest } = data;
    const snap = { ...rest, ai: { ...ai, apiKey: "" } };
    const now = new Date().toISOString();
    const hit = savedList.find((x) => x.name === name);
    const next = hit
      ? savedList.map((x) => (x.id === hit.id ? { ...x, data: snap, savedAt: now } : x))
      : [{ id: uid(), name, savedAt: now, data: snap }, ...savedList];
    writeSaved(next);
    setSaveMsg(hit ? `'${name}'을(를) 덮어써서 저장했어요.` : `'${name}'을(를) 저장했어요.`);
  };
  const loadStay = (item) => {
    setData({ ...SAMPLE, ...item.data, ai: { ...SAMPLE.ai, ...(item.data.ai || {}), apiKey: data.ai.apiKey } });
    setSaveModal(null);
  };
  const deleteStay = (item) => {
    if (!window.confirm(`'${item.name}' 저장본을 지울까요? 되돌릴 수 없어요.`)) return;
    writeSaved(savedList.filter((x) => x.id !== item.id));
  };
  const kakaoLogin = () => {
    setSaveMsg(KAKAO_JS_KEY
      ? "카카오 로그인 연결은 서버(리다이렉트 주소) 설정 후에 켜져요. 지금은 이 브라우저에 저장돼요."
      : "카카오 앱 키가 아직 연결되지 않았어요. 지금은 이 브라우저에만 저장돼요.");
  };

  const printPdf = () => { setPrintMode("leaflet"); setTab("leaflet"); setTimeout(() => window.print(), 120); };
  const printStickers = () => { setPrintMode("sticker"); setTimeout(() => { window.print(); setPrintMode("leaflet"); }, 150); };
  const brand = { ...SAMPLE.brand, ...(data.brand || {}), colors: { ...SAMPLE.brand.colors, ...((data.brand || {}).colors || {}) }, sticker: { ...SAMPLE.brand.sticker, ...((data.brand || {}).sticker || {}) } };
  const setBrand = (patch) => setData((d) => ({ ...d, brand: { ...brand, ...patch } }));
  const setBrandColor = (k, v) => setBrand({ colors: { ...brand.colors, [k]: v } });
  const setSticker = (patch) => setBrand({ sticker: { ...brand.sticker, ...patch } });
  const [logoMsg, setLogoMsg] = useState("");
  const uploadLogo = async (file) => {
    if (!file) return;
    try { const url = await fileToArt(file); setLogoMsg(""); setBrand({ logoImg: url, logo: "custom" }); }
    catch (e) { setLogoMsg(e.message || "이미지를 읽지 못했어요"); }
  };
  const guideLogo = (cls) => (brand.logoOnGuide ? <span className={cls}><BrandLogo b={brand} kind={brand.logo} style={{ width: "100%", height: "100%" }} /></span> : null);
  const diag = data.diag || {};
  const setAnswer = (sid, i, v) => setData((d) => {
    const cur = [...(((d.diag || {})[sid]) || [])];
    cur[i] = cur[i] === v ? undefined : v;
    return { ...d, diag: { ...(d.diag || {}), [sid]: cur } };
  });
  const diagScores = Object.fromEntries(DIAG.map((sec) => [sec.id, diagScore(diag, sec)]));

  const copyWifi = async () => {
    const text = data.wifiPw || data.wifiSsid;
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      // 클립보드 API를 못 쓰는 환경(http 등)에서는 예전 방식으로 복사
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  /* --- AI 자동 번역 --- */
  const canAI = data.ai.provider !== "local" && !!data.ai.apiKey;
  const autoTranslate = async () => {
    setTranslating(true);
    setTrMsg("");
    try {
      const src = Object.fromEntries(TR_TOP.map((f) => [f, data[f]]));
      Object.entries(TR_LISTS).forEach(([list, fields]) => {
        src[list] = data[list].map((it) => ({ id: it.id, ...Object.fromEntries(fields.map((f) => [f, it[f]])) }));
      });
      const prompt = [
        'Translate this Korean guest guide for a boutique stay into natural, warm English ("en") and Simplified Chinese ("zh").',
        'Keep the "\\n" line breaks, keep every id unchanged, keep brand and model names as they are, and leave empty strings empty.',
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
      setData((d) => {
        const next = { ...d, i18n: { ...d.i18n } };
        ["en", "zh"].forEach((l) => {
          next.i18n[l] = { ...(d.i18n?.[l] || {}), ...Object.fromEntries(TR_TOP.map((f) => [f, json[l]?.[f] || ""])) };
        });
        Object.entries(TR_LISTS).forEach(([list, fields]) => {
          next[list] = d[list].map((it) => {
            const tr = { ...it.tr };
            ["en", "zh"].forEach((l) => {
              const hit = (json[l]?.[list] || []).find((x) => x.id === it.id);
              if (hit) tr[l] = Object.fromEntries(fields.map((f) => [f, hit[f] || ""]));
            });
            return { ...it, tr };
          });
        });
        return next;
      });
      setTrMsg("영어·중국어 번역을 채웠어요. EN / 中文 탭에서 확인하고 다듬어 주세요.");
    } catch (e) {
      setTrMsg(`번역하지 못했어요: ${e.message}`);
    } finally {
      setTranslating(false);
    }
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

  /* --- 리스트 편집기 --- */
  const renderList = (list, { fields, visuals, addLabel, newItem }) => (
    <>
      {data[list].map((it, i) => (
        <div className="gs-item" key={it.id}>
          <div className="gs-item-head">
            {visuals && <VisualPicker value={it.icon} options={visuals} onChange={(v) => updateItem(list, it.id, "icon", v)} />}
            <input className="gs-item-title" value={getItem(it, fields[0].key)} onChange={(e) => setItemField(list, it.id, fields[0].key, e.target.value)} placeholder={origPh(it[fields[0].key], fields[0].ph)} />
            {(list === "rules" || list === "appliances") && (
              <label className="gs-printchk" title="인쇄 리플렛에 넣기"><input type="checkbox" checked={it.print !== false} onChange={(e) => updateItem(list, it.id, "print", e.target.checked)} />인쇄</label>
            )}
            <ItemTools onUp={() => moveItem(list, it.id, -1)} onDown={() => moveItem(list, it.id, 1)} onRemove={() => removeItem(list, it.id)} first={i === 0} last={i === data[list].length - 1} />
          </div>
          {fields.slice(1).map((f) => (f.rows
            ? <textarea key={f.key} rows={f.rows} value={getItem(it, f.key)} onChange={(e) => setItemField(list, it.id, f.key, e.target.value)} placeholder={origPh(it[f.key], f.ph)} />
            : <input key={f.key} className={f.warnEmpty && !it[f.key] ? "gs-empty" : ""} value={getItem(it, f.key)} onChange={(e) => setItemField(list, it.id, f.key, e.target.value)} placeholder={origPh(it[f.key], f.ph)} />))}
          {"keywords" in it && list !== "spots" && (
            <details className="gs-kw"><summary>컨시어지 키워드</summary>
              <input value={it.keywords} onChange={(e) => updateItem(list, it.id, "keywords", e.target.value)} placeholder="쉼표로 구분 (한/영/중)" />
            </details>
          )}
        </div>
      ))}
      <button className="gs-btn small" onClick={() => addItem(list, newItem)}>{addLabel}</button>
    </>
  );

  const ruleVisuals = { ...Object.fromEntries(["doorLock", "noSmoke", "closeDoor", "noCooking", "trashBags", "energy", "brickWall", "quietNight", "linen"].map((k) => [k, `그림 · ${ART[k].label}`])), ...Object.fromEntries(Object.entries(ICON_LABELS).map(([k, v]) => [k, `아이콘 · ${v}`])) };
  const appVisuals = { ...Object.fromEntries(["smegDrip", "cowayFaucet", "turntable", "projector", "stanbyme", "induction"].map((k) => [k, `도해 · ${ART[k].label}`])), ...Object.fromEntries(Object.entries(ICON_LABELS).map(([k, v]) => [k, `아이콘 · ${v}`])) };
  const wasteVisuals = { ...Object.fromEntries(["binGeneral", "binFood", "binRecycle"].map((k) => [k, `그림 · ${ART[k].label}`])), ...Object.fromEntries(Object.entries(ICON_LABELS).map(([k, v]) => [k, `아이콘 · ${v}`])) };
  const iconVisuals = Object.fromEntries(Object.entries(ICON_LABELS).map(([k, v]) => [k, v]));

  const missingAmenity = data.amenities.filter((a) => !a.location.trim());
  const overflowList = Object.keys(overflow).map((k) => { const [s, i] = k.split("-"); return PANEL_NAMES[fmt][s][Number(i)]; }).filter(Boolean);
  const handle = igHandle(data.instagram);

  /* --- 페이지 --- */
  const panelRef = (key) => (el) => { if (el) panelRefs.current[key] = el; else delete panelRefs.current[key]; };
  const Panel = ({ s, i, className, children }) => (
    <section className={`gs-panel ${className} ${overflow[`${s}-${i}`] ? "over" : ""}`} ref={panelRef(`${s}-${i}`)} style={fmt === "tri" ? { width: `${TRI_W[s][i]}mm` } : undefined}>
      <span className="gs-panel-tag gs-screen-only">{PANEL_TAGS[fmt][s][i]}</span>
      {children}
    </section>
  );

  ART_IMG = data.artImg || {};
  const artNames = [...new Set(["hero", "localMap", ...data.rules.map((r) => r.icon), ...data.appliances.map((a) => a.icon), ...(data.waste || []).map((w) => w.icon)].filter(Boolean))];
  const artLabel = (n) => (n === "hero" ? "표지 그림" : n === "localMap" ? "동네 지도" : (ART[n] && ART[n].label) || ICON_LABELS[n] || n);
  const uploadArt = async (name, file) => {
    if (!file) return;
    try {
      const url = await fileToArt(file);
      setArtMsg("");
      setData((d) => ({ ...d, artImg: { ...(d.artImg || {}), [name]: url } }));
    } catch (e) { setArtMsg(e.message || "이미지를 읽지 못했어요"); }
  };
  const resetArt = (name) => setData((d) => { const next = { ...(d.artImg || {}) }; delete next[name]; return { ...d, artImg: next }; });
  const printRules = data.rules.filter((r) => r.print !== false);
  const printApps = data.appliances.filter((a) => a.print !== false);

  const bookOutside = [
    /* 4p 뒷표지 */
    <Panel s="outside" i={0} className="pg-back" key="o0">
      <header className="gs-page-head">
        <div className="gs-kicker">Local &amp; Story</div>
        <h2 className="gs-h2">이 집의 이야기</h2>
      </header>
      <p className="gs-story">{data.story}</p>
      {data.spots.length > 0 ? (
      <div className="gs-local">
        <div className="gs-map">
          <Art name="localMap" className="gs-map-art" />
          {data.spots.slice(0, 4).map((sp, n) => (
            <span key={sp.id} className="gs-map-pin" style={{ left: `${[22, 52, 80, 38][n]}%`, top: `${[40, 60, 76, 18][n]}%` }}>{n + 1}</span>
          ))}
          <span className="gs-map-home" style={{ left: "64%", top: "30%" }}><Icon name="house" size={18} /></span>
        </div>
        <ol className="gs-spots">
          {data.spots.map((sp) => <li key={sp.id}><b>{sp.name}</b><span>{sp.desc}</span></li>)}
        </ol>
      </div>
      ) : (
      <div className="gs-waste">
        <h4 className="gs-h4">분리수거 안내 <small>제주는 분리배출 의무예요</small></h4>
        <ul>
          {(data.waste || []).map((w) => (
            <li key={w.id}>
              <Visual name={w.icon} className="gs-waste-art" />
              <div><b>{w.title}</b><em>{w.location}</em><span>{w.desc}</span></div>
            </li>
          ))}
        </ul>
      </div>
      )}
      <h4 className="gs-h4">이건 여기 있어요</h4>
      <ul className="gs-amen">
        {data.amenities.map((a) => (
          <li key={a.id}>
            <span className="gs-amen-ico"><Icon name={a.icon} size={24} stroke={1.9} /></span>
            <div><b>{a.name}</b>{a.location ? <span>{a.location}</span> : <span className="gs-missing gs-screen-only">위치를 입력해 주세요</span>}</div>
          </li>
        ))}
      </ul>
      <div className="gs-concierge">
        {data.guideUrl ? <QRCode text={data.guideUrl} size="36mm" /> : <div className="gs-qr-empty">모바일 가이드 링크를<br />넣으면 QR이 생겨요</div>}
        <div>
          <div className="gs-kicker sm">AI Concierge</div>
          <b className="gs-c-title">24시간 다국어 AI 컨시어지</b>
          <p>와이파이, 기기 사용법, 비품 위치, 주변 추천까지 폰으로 편하게 물어보세요.</p>
          <div className="gs-langs"><span>한국어</span><span>English</span><span>中文</span></div>
          <span className="gs-hand-sm">찍고 물어보기 →</span>
        </div>
      </div>
      <footer className="gs-back-foot">
        <div>
          {handle && <span className="gs-ig"><Icon name="instagram" size={16} />@{handle}</span>}
          {data.hostContact && <span>Host · {data.hostContact}</span>}
        </div>
        <span className="gs-hand-sm accent">{data.signoff}</span>
      </footer>
    </Panel>,
    /* 1p 앞표지 */
    <Panel s="outside" i={1} className="pg-cover" key="o1">
      <div className={`gs-cover-top ${brand.logoOnGuide ? "has-logo" : ""}`}>
        {guideLogo("gs-cover-logo")}
        <div className="gs-kicker">Welcome to</div>
        <h1 className="gs-title">{data.name}</h1>
        <div className="gs-sub">{data.nameEn}</div>
      </div>
      <Art name="hero" className="gs-hero" />
      <div className="gs-cover-mark"><i /><span>HOUSE GUIDE</span><i /></div>
      <p className="gs-tagline">{data.tagline}</p>
      <p className="gs-cover-welcome">{data.welcome}</p>
      <div className="gs-cover-info">
        <div className="gs-times">
          <div><span>CHECK-IN</span><b>{data.checkIn}</b></div>
          <div><span>CHECK-OUT</span><b>{data.checkOut}</b></div>
        </div>
        <div className="gs-wifi-card">
          <QRCode text={wifiQr(data)} size="25mm" />
          <dl>
            <dt><Icon name="wifi" size={13} /> WI-FI</dt><dd>{data.wifiSsid}</dd>
            <dt>PASSWORD</dt><dd className="pw">{data.wifiPw || "호스트에게 문의"}</dd>
            <dt><Icon name="bluetooth" size={12} /> BLUETOOTH</dt><dd>{data.bluetooth}</dd>
          </dl>
        </div>
      </div>
      <div className="gs-cover-foot"><span>GUEST GUIDE</span><span className="gs-hand-sm">QR을 찍으면 와이파이에 바로 연결돼요</span></div>
    </Panel>,
  ];

  const bookInside = [
    /* 2p House Rules */
    <Panel s="inside" i={0} className="pg-rules" key="i0">
      <header className="gs-page-head">
        <div className="gs-kicker">House Rules</div>
        <h2 className="gs-h2">함께 지켜 주세요</h2>
        <p className="gs-intro">모두가 편히 쉬어 갈 수 있도록, 몇 가지만 부탁드려요.</p>
      </header>
      <div className={`gs-rule-grid ${printRules.length > 6 ? "many" : ""}`}>
        {printRules.map((r, n) => (
          <div className="gs-rule-card" key={r.id}>
            <span className="gs-num">{String(n + 1).padStart(2, "0")}</span>
            <Visual name={r.icon} className="gs-rule-art" />
            <b>{r.title}</b>
            <p>{r.desc}</p>
          </div>
        ))}
      </div>
      <span className="gs-folio">02</span>
    </Panel>,
    /* 3p How-To */
    <Panel s="inside" i={1} className="pg-howto" key="i1">
      <header className="gs-page-head">
        <div className="gs-kicker">How-To</div>
        <h2 className="gs-h2">이렇게 쓰면 돼요</h2>
        <p className="gs-intro">헷갈릴 땐 AI 컨시어지에게 물어봐도 좋아요.</p>
      </header>
      <div className="gs-app-grid">
        {printApps.map((a, n) => (
          <div className="gs-app-card" key={a.id}>
            <span className="gs-num">{String(n + 1).padStart(2, "0")}</span>
            <Visual name={a.icon} className="gs-app-art" />
            <b className="gs-app-name">{a.name}</b>
            <ol>{stepsOf(a.steps).map((st, n) => <li key={n}>{st}</li>)}</ol>
            {a.caution && <p className="gs-caution">! {a.caution}</p>}
          </div>
        ))}
      </div>
      <span className="gs-folio right">03</span>
    </Panel>,
  ];

  const triOutside = [
    /* 앞면 2단: 날개 바깥면 — 표지를 넘기면 가장 먼저 보이는 곳 */
    <Panel s="outside" i={0} className="po-local" key="o0">
      <div className="gs-kicker">Local &amp; Story</div>
      <h3 className="gs-h3">이 집의 이야기</h3>
      <p className="gs-story">{data.story}</p>
      {data.spots.length > 0 ? (<>
      <div className="gs-map">
        <Art name="localMap" className="gs-map-art" />
        {data.spots.slice(0, 4).map((s, i) => (
          <span key={s.id} className="gs-map-pin" style={{ left: `${[22, 52, 80, 38][i]}%`, top: `${[40, 60, 76, 18][i]}%` }}>{i + 1}</span>
        ))}
        <span className="gs-map-home" style={{ left: "64%", top: "30%" }}><Icon name="house" size={15} /></span>
      </div>
      <ol className="gs-spots">
        {data.spots.map((s) => <li key={s.id}><b>{s.name}</b><span>{s.desc}</span></li>)}
      </ol>
      </>) : (
      <div className="gs-waste">
        <h4 className="gs-h4">분리수거 안내 <small>제주는 분리배출 의무예요</small></h4>
        <ul>
          {(data.waste || []).map((w) => (
            <li key={w.id}>
              <Visual name={w.icon} className="gs-waste-art" />
              <div><b>{w.title}</b><em>{w.location}</em><span>{w.desc}</span></div>
            </li>
          ))}
        </ul>
      </div>
      )}
    </Panel>,
    /* 앞면 3단: 뒷표지 — AI 컨시어지 & 와이파이 */
    <Panel s="outside" i={1} className="po-concierge" key="o1">
      <div className="gs-kicker">AI Concierge</div>
      <h3 className="gs-h3">궁금한 건<br />폰으로 물어보세요</h3>
      <div className="gs-langs"><span>한국어</span><span>English</span><span>中文</span></div>
      <div className="gs-concierge-qr">
        {data.guideUrl ? <QRCode text={data.guideUrl} size="30mm" /> : <div className="gs-qr-empty">가이드 링크를 넣으면<br />QR이 생겨요</div>}
        <div>
          <b>24시간 다국어 컨시어지</b>
          <p>와이파이, 기기 사용법, 비품 위치, 주변 추천까지 바로 답해 드려요.</p>
          <span className="gs-hand-sm">찍고 물어보기 →</span>
        </div>
      </div>
      <div className="gs-wifi-card">
        <div className="gs-wifi-head"><Icon name="wifi" size={18} /><span>Wi-Fi</span></div>
        <div className="gs-wifi-body">
          <QRCode text={wifiQr(data)} size="22mm" />
          <dl>
            <dt>NETWORK</dt><dd>{data.wifiSsid}</dd>
            <dt>PASSWORD</dt><dd className="pw">{data.wifiPw || "호스트에게 문의"}</dd>
          </dl>
        </div>
        <span className="gs-hand-sm">카메라로 찍으면 바로 연결돼요</span>
      </div>
      <div className="gs-back-foot">
        {handle && <span className="gs-ig"><Icon name="instagram" size={15} />@{handle}</span>}
        <span className="gs-bt"><Icon name="bluetooth" size={14} />{data.bluetooth}</span>
      </div>
    </Panel>,
    /* 앞면 1단: 표지 */
    <Panel s="outside" i={2} className="po-cover" key="o2">
      <div className={`gs-cover-top ${brand.logoOnGuide ? "has-logo" : ""}`}>
        {guideLogo("gs-cover-logo")}
        <div className="gs-kicker">Welcome to</div>
        <h1 className="gs-title">{data.name}</h1>
        <div className="gs-sub">{data.nameEn}</div>
      </div>
      <Art name="hero" className="gs-hero" />
      <div className="gs-cover-mark"><i /><span>HOUSE GUIDE</span><i /></div>
      <p className="gs-tagline">{data.tagline}</p>
      <div className="gs-cover-foot"><span>GUEST GUIDE</span><span className="gs-hand-sm">{data.signoff}</span></div>
    </Panel>,
  ];

  const triInside = [
    <Panel s="inside" i={0} className="pi-welcome" key="i0">
      <div className="gs-kicker">Welcome</div>
      <h3 className="gs-h3">어서 오세요</h3>
      <p className="gs-welcome">{data.welcome}</p>
      <div className="gs-times">
        <div><span>CHECK-IN</span><b>{data.checkIn}</b></div>
        <div><span>CHECK-OUT</span><b>{data.checkOut}</b></div>
      </div>
      <h4 className="gs-h4">이건 여기 있어요</h4>
      <ul className="gs-amen">
        {data.amenities.map((a) => (
          <li key={a.id}>
            <span className="gs-amen-ico"><Icon name={a.icon} size={20} stroke={1.9} /></span>
            <div><b>{a.name}</b>{a.location ? <span>{a.location}</span> : <span className="gs-missing gs-screen-only">위치를 입력해 주세요</span>}</div>
          </li>
        ))}
      </ul>
      <div className="gs-welcome-foot">
        <div className="gs-mini-wifi"><Icon name="wifi" size={15} /><b>{data.wifiSsid}</b><span>{data.wifiPw}</span></div>
        {data.hostContact && <small>Host · {data.hostContact}</small>}
      </div>
    </Panel>,
    <Panel s="inside" i={1} className="pi-rules" key="i1">
      <div className="gs-kicker">House Rules</div>
      <h3 className="gs-h3">함께 지켜 주세요</h3>
      <ul className={`gs-rules ${printRules.length > 6 ? "many" : ""}`}>
        {printRules.map((r, n) => (
          <li key={r.id}>
            <span className="gs-num">{String(n + 1).padStart(2, "0")}</span>
            <Visual name={r.icon} className="gs-rule-art" />
            <div><b>{r.title}</b><p>{r.desc}</p></div>
          </li>
        ))}
      </ul>
    </Panel>,
    <Panel s="inside" i={2} className="pi-howto" key="i2">
      <div className="gs-kicker">How-To</div>
      <h3 className="gs-h3">이렇게 쓰면 돼요</h3>
      <div className="gs-howto">
        {printApps.map((a, n) => (
          <div className="gs-app-card" key={a.id}>
            <div className="gs-app-top">
              <span className="gs-num">{String(n + 1).padStart(2, "0")}</span>
              <Visual name={a.icon} className="gs-app-art" />
              <b>{a.name}</b>
            </div>
            <ol>{stepsOf(a.steps).map((s, i) => <li key={i}>{s}</li>)}</ol>
            {a.caution && <p className="gs-caution">! {a.caution}</p>}
          </div>
        ))}
      </div>
    </Panel>,
  ];

  const outsidePanels = fmt === "book" ? bookOutside : triOutside;
  const insidePanels = fmt === "book" ? bookInside : triInside;
  const foldPositions = (s) => (fmt === "book" ? [PAGE_W] : [TRI_W[s][0], TRI_W[s][0] + TRI_W[s][1]]);

  const Sheet = ({ s, children }) => (
    <div className={`gs-sheet fmt-${fmt} art-${artMode} ${side === s ? "" : "gs-side-hidden"}`} style={{ width: `${sheetW}mm`, height: `${sheetH}mm`, padding: `${bleed}mm`, transform: `scale(${scale})` }}>
      <div className="gs-trim">
        {children}
        {foldPositions(s).map((x) => <i key={x} className="gs-fold gs-screen-only" style={{ left: `${x}mm` }} />)}
        {bleed > 0 && <i className="gs-trimline gs-screen-only" />}
      </div>
    </div>
  );

  return (
    <div className={`gs-app ${tab === "editorial" && !edEdit ? "ed-guest" : ""} ${tab === "diag" || tab === "brand" ? "gs-solo" : ""} ${printMode === "sticker" ? `print-sticker ${brand.sticker.out === "shop" ? "print-shop" : ""}` : ""}`} style={themeVars}>
      <style>{CSS}</style>
      <style>{`@media print{@page{size:${pageSize};margin:0}}`}</style>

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
            {Object.entries(allThemes).map(([key, t]) => (
              <button key={key} className={`gs-theme ${data.theme === key ? "on" : ""}`} onClick={() => setData((d) => ({ ...d, theme: key }))}>
                <span className="sw" style={{ background: t.bg, color: t.ink }}>Aa<i style={{ background: t.accent }} /></span>
                <b>{t.label}</b>
                <small>{t.note}</small>
              </button>
            ))}
          </div>
        </Section>

        <Section title="판형">
          <div className="gs-opts">
            {Object.entries(FORMATS).map(([k, f]) => (
              <button key={k} className={`gs-opt ${fmt === k ? "on" : ""}`} onClick={() => setData((d) => ({ ...d, format: k }))}>
                <b>{f.label}</b><small>{f.sub}</small>
                <span className="pro">＋ {f.good}</span>
                <span className="con">－ {f.bad}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section title="일러스트">
          <div className="gs-seg">
            {Object.entries(ART_MODES).map(([k, m]) => (
              <button key={k} className={artMode === k ? "on" : ""} onClick={() => setData((d) => ({ ...d, artMode: k }))}>{m.label}</button>
            ))}
          </div>
          <p className="gs-hint">{ART_MODES[artMode].sub}{artMode === "none" ? " — 그림 자리를 번호와 구분선으로 채워요. 모바일 가이드에도 똑같이 적용돼요." : " — 모든 선을 굵기 1.8, 둥근 끝으로 맞췄어요."}</p>
          <details className="gs-artswap">
            <summary>그림 바꾸기 <small>{Object.keys(data.artImg || {}).length ? `${Object.keys(data.artImg).length}개 바꿈` : `${artNames.length}개`}</small></summary>
            <p className="gs-hint">그림을 누르고 내 이미지를 올리면 리플렛·모바일·웹에 똑같이 바뀌어요. 배경이 투명한 PNG가 가장 자연스러워요.</p>
            <div className="gs-artgrid">
              {artNames.map((n) => (
                <div key={n} className={`gs-artcell ${ART_IMG[n] ? "custom" : ""}`}>
                  <label title="이미지 올리기">
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => { uploadArt(n, e.target.files[0]); e.target.value = ""; }} />
                    <Visual name={n} text={false} className="gs-artthumb" />
                  </label>
                  <span>{artLabel(n)}</span>
                  {ART_IMG[n] ? <button onClick={() => resetArt(n)}>원래대로</button> : <em>바꾸기</em>}
                </div>
              ))}
            </div>
            {artMsg && <p className="gs-hint gs-warn">{artMsg}</p>}
          </details>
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
              : `${editLang === "en" ? "영어" : "중국어"} 번역을 입력하는 중이에요. 문장 칸이 이 언어로 바뀌고, 비워 둔 칸은 게스트 화면에 한국어 원문으로 나와요.`}
          </p>
          <div className="gs-tr-row">
            <button className="gs-btn small" onClick={autoTranslate} disabled={!canAI || translating}>{translating ? "번역하는 중…" : "AI로 영어·중국어 자동 채우기"}</button>
            {!canAI && <small>맨 아래 'AI 컨시어지 연결'에 API 키를 넣으면 쓸 수 있어요.</small>}
          </div>
          {trMsg && <p className="gs-hint">{trMsg}</p>}
        </Section>

        <Section title={`기본 정보${langBadge}`}>
          <Field label="숙소명"><input value={data.name} onChange={set("name")} /></Field>
          <Field label="영문명 / 부제"><input value={data.nameEn} onChange={set("nameEn")} /></Field>
          <Field label="한 줄 소개"><input value={getTop("tagline")} onChange={setTop("tagline")} placeholder={origPh(data.tagline)} /></Field>
          <Field label="환영 메시지"><textarea rows={3} value={getTop("welcome")} onChange={setTop("welcome")} placeholder={origPh(data.welcome)} /></Field>
          <Field label="공간 스토리 (앞면 2단)"><textarea rows={4} value={getTop("story")} onChange={setTop("story")} placeholder={origPh(data.story)} /></Field>
          <div className="gs-row">
            <Field label="체크인"><input value={data.checkIn} onChange={set("checkIn")} /></Field>
            <Field label="체크아웃"><input value={data.checkOut} onChange={set("checkOut")} /></Field>
          </div>
          <Field label="호스트 연락처"><input value={data.hostContact} onChange={set("hostContact")} placeholder="예: 010-0000-0000 / 카카오톡 ID" /></Field>
          <Field label="마무리 문구"><input value={getTop("signoff")} onChange={setTop("signoff")} placeholder={origPh(data.signoff)} /></Field>
          <Field label="인스타그램"><input value={data.instagram} onChange={set("instagram")} placeholder="@계정 또는 instagram.com 링크" /></Field>
          {data.instagram && <p className="gs-hint">연결 주소: <a href={igUrl(data.instagram)} target="_blank" rel="noreferrer">{igUrl(data.instagram)}</a></p>}
        </Section>

        <Section title="와이파이 · QR">
          <div className="gs-row">
            <Field label="와이파이 이름"><input value={data.wifiSsid} onChange={set("wifiSsid")} /></Field>
            <Field label="비밀번호"><input value={data.wifiPw} onChange={set("wifiPw")} /></Field>
          </div>
          <Field label="블루투스 스피커"><input value={data.bluetooth} onChange={set("bluetooth")} /></Field>
          <Field label="모바일 가이드 링크 (AI 컨시어지 QR)"><input value={data.guideUrl} onChange={set("guideUrl")} placeholder="https://" /></Field>
          <p className="gs-hint">와이파이 QR은 이름·비밀번호로 자동으로 만들어져요. 컨시어지 QR은 이 모바일 가이드를 올린 웹 주소를 넣어야 생겨요.</p>
        </Section>

        <Section title={`비품 위치${langBadge}`}>
          {missingAmenity.length > 0 && editLang === "ko" && <p className="gs-hint warn">{missingAmenity.map((a) => a.name).join(", ")} 위치가 비어 있어요. 인쇄 전에 채워 주세요.</p>}
          {renderList("amenities", {
            fields: [{ key: "name", ph: "비품 이름" }, { key: "location", ph: "예: 거실 TV장 첫째 서랍", warnEmpty: true }],
            visuals: iconVisuals, addLabel: "+ 비품 추가", newItem: { icon: "sparkle", name: "새 비품", location: "" },
          })}
        </Section>

        <Section title={`자주 묻는 질문${langBadge}`}>
          <p className="gs-hint">컨시어지 전용이에요. 리플렛에는 안 나와요. 손님이 비슷하게 물으면 적어 둔 답을 그대로 보여 줘요. 손님이 쓸 만한 단어를 "컨시어지 키워드"에 넣어 두면 더 잘 찾아요.</p>
          {renderList("faq", {
            fields: [{ key: "q", ph: "손님 질문 (예: 근처에 편의점 있나요?)" }, { key: "a", rows: 2, ph: "답변 (예: 네, 도보 3분 거리에 있어요.)", warnEmpty: true }],
            addLabel: "+ 질문 추가", newItem: { q: "", a: "" },
          })}
        </Section>

        <Section title={`주변 추천${langBadge}`}>
          {renderList("spots", {
            fields: [{ key: "name", ph: "장소 이름" }, { key: "desc", rows: 2, ph: "한두 줄 소개" }],
            addLabel: "+ 장소 추가", newItem: { name: "새 장소", desc: "" },
          })}
        </Section>

        <Section title={`이용 수칙${langBadge}`}>
          {renderList("rules", {
            fields: [{ key: "title", ph: "수칙" }, { key: "desc", rows: 2, ph: "설명" }],
            visuals: ruleVisuals, addLabel: "+ 수칙 추가", newItem: { icon: "sparkle", title: "새 수칙", desc: "" },
          })}
        </Section>

        <Section title={`분리수거 안내${langBadge}`}>
          {renderList("waste", {
            fields: [{ key: "title", ph: "구분 (예: 일반 쓰레기)" }, { key: "location", ph: "위치 (예: 식탁 아래)" }, { key: "desc", rows: 2, ph: "버리는 방법" }],
            visuals: wasteVisuals, addLabel: "+ 항목 추가", newItem: { icon: "binGeneral", title: "새 항목", location: "", desc: "" },
          })}
        </Section>

        <Section title={`기기 사용법${langBadge}`}>
          {renderList("appliances", {
            fields: [{ key: "name", ph: "기기 이름" }, { key: "steps", rows: 5, ph: "한 줄에 한 단계씩" }, { key: "caution", ph: "주의사항 (선택, 예: 손으로 밀지 마세요)" }],
            visuals: appVisuals, addLabel: "+ 기기 추가", newItem: { icon: "sparkle", name: "새 기기", steps: "", caution: "" },
          })}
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
        <div className="gs-topbar gs-no-print">
          <div className="gs-tabs">
            <button className={tab === "diag" ? "on" : ""} onClick={() => setTab("diag")}>숙소 진단</button>
            <button className={tab === "brand" ? "on" : ""} onClick={() => setTab("brand")}>브랜드 키트 · 스티커</button>
            <button className={tab === "leaflet" ? "on" : ""} onClick={() => setTab("leaflet")}>인쇄용 리플렛</button>
            <button className={tab === "mobile" ? "on" : ""} onClick={() => setTab("mobile")}>모바일 · AI 컨시어지</button>
            <button className={tab === "editorial" ? "on" : ""} onClick={() => setTab("editorial")}>반응형 웹</button>
          </div>
          <div className="gs-top-actions">
            <button className="gs-save-btn" onClick={() => openSave("save")}><Icon name="sparkle" size={15} stroke={2.2} />저장하기</button>
            <button className="gs-save-btn ghost" onClick={() => openSave("load")}>저장된 숙소 불러오기{savedList.length > 0 && <em>{savedList.length}</em>}</button>
          <button className="gs-print-btn" onClick={printPdf}>
            <Icon name="sparkle" size={18} stroke={2.4} />인쇄용 PDF 저장
            <small>{fmt === "book" ? "A3 겉면 + 속면 2쪽" : "A4 앞면 + 뒷면 2쪽"}</small>
          </button>
          </div>
        </div>

        {/* --- 탭1: 리플렛 (인쇄 시 앞·뒷면 모두 출력) --- */}
        <div className={`gs-leaflet-area ${tab === "leaflet" ? "" : "gs-screen-hidden"}`}>
          <div className="gs-leaflet-bar gs-no-print">
            <div className="gs-seg big">
              <button className={side === "outside" ? "on" : ""} onClick={() => setSide("outside")}>{fmt === "book" ? "겉면: 뒷표지(4p) + 앞표지(1p)" : "앞면 (Outside 3단)"}</button>
              <button className={side === "inside" ? "on" : ""} onClick={() => setSide("inside")}>{fmt === "book" ? "속면: 이용수칙(2p) + 가전가이드(3p)" : "뒷면 (Inside 3단)"}</button>
            </div>
            <label className="gs-bleed">
              재단 여백
              <select value={bleed} onChange={(e) => setData((d) => ({ ...d, bleed: Number(e.target.value) }))}>
                <option value={0}>{fmt === "book" ? "없음 · A3 그대로" : "없음 · 가정용 A4"}</option>
                <option value={2}>2mm · 인쇄소</option>
                <option value={3}>3mm · 인쇄소</option>
              </select>
            </label>
          </div>
          <div className="gs-sheet-info gs-no-print">
            {fmt === "book"
              ? (side === "outside" ? "접었을 때 바깥에 보이는 면이에요. 오른쪽이 앞표지(1p), 왼쪽이 뒷표지(4p)예요." : "펼쳤을 때 보이는 안쪽 면이에요. 왼쪽 2p, 오른쪽 3p예요.") + " A3 가로 한 장을 가운데 점선으로 반 접으면 A4 4면 책자가 돼요."
              : side === "outside" ? "접었을 때 바깥에 보이는 면이에요. 오른쪽이 표지, 가운데가 뒷표지, 왼쪽은 안으로 접혀 들어가는 날개(97mm)예요." : "펼쳤을 때 보이는 안쪽 면이에요. 오른쪽 패널(97mm)이 안으로 접혀 들어가요."}
            {bleed > 0 && ` 작업 크기 ${sheetW} × ${sheetH}mm (재단 ${trimW} × ${trimH}mm + 사방 ${bleed}mm).`}
          </div>
          {(overflowList.length > 0 || missingAmenity.length > 0) && (
            <div className="gs-warn gs-no-print">
              {overflowList.length > 0 && <div>내용이 넘치는 페이지: {overflowList.join(", ")}. 문장을 줄이거나 항목을 덜어 주세요.</div>}
              {missingAmenity.length > 0 && <div>비품 위치가 비어 있어요: {missingAmenity.map((a) => a.name).join(", ")}</div>}
            </div>
          )}
          <div ref={previewRef} className="gs-stage-wrap">
            <div className="gs-stage" style={{ width: sheetW * MM * scale, height: sheetH * MM * scale }}>
              <Sheet s="outside">{outsidePanels}</Sheet>
              <Sheet s="inside">{insidePanels}</Sheet>
            </div>
          </div>
          <p className="gs-print-hint gs-no-print">
            {fmt === "book"
              ? "PDF 1쪽 = 겉면(4p + 1p), 2쪽 = 속면(2p + 3p)이에요. 인쇄 창에서 여백 '없음', 배경 그래픽 '켜기'로 저장하세요. A4 프린터로 시험 인쇄하려면 '용지에 맞춤'을 고르면 A5 크기 책자로 나와요."
              : "PDF 1쪽 = 앞면(바깥), 2쪽 = 뒷면(안쪽)이에요. 인쇄 창에서 여백 '없음', 배경 그래픽 '켜기'로 저장하세요. 집에서 양면 인쇄할 땐 한 장을 먼저 시험 인쇄해 넘김 방향을 확인하세요."}
          </p>
        </div>

        {/* --- 탭2: 모바일 게스트 뷰 --- */}
        {tab === "mobile" && (
          <div className="gs-mobile-area gs-no-print">
            <div className={`gs-phone art-${artMode}`}>
              <div className="gs-phone-top">
                <div className="gs-m-brand">
                  {guideLogo("gs-m-logo")}
                  <div>
                    <div className="gs-m-kicker">{data.nameEn}</div>
                    <div className="gs-m-title">{data.name}</div>
                  </div>
                </div>
                <select className="gs-lang" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="언어">
                  {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>

              <div className="gs-phone-body">
                {mobileTab === "guide" ? (
                  <div className="gs-m-guide">
                    <Art name="hero" text={false} className="gs-m-hero" />
                    <p className="gs-m-tagline">{txTop(data, "tagline", lang)}</p>
                    <p className="gs-m-welcome">{txTop(data, "welcome", lang)}</p>
                    <div className="gs-m-times">
                      <div><span>{L.checkIn}</span><b>{data.checkIn}</b></div>
                      <div><span>{L.checkOut}</span><b>{data.checkOut}</b></div>
                    </div>
                    <div className="gs-m-card gs-m-wifi">
                      <Icon name="wifi" size={22} />
                      <div className="grow">
                        <span>{L.wifi}</span><b>{data.wifiSsid}</b>
                        <span>{L.password}</span><code>{data.wifiPw || L.noPw}</code>
                      </div>
                      {data.wifiPw && <button className="gs-chip" onClick={copyWifi}>{copied ? L.copied : L.copy}</button>}
                    </div>
                    <div className="gs-m-card">
                      <Icon name="bluetooth" size={22} />
                      <div className="grow"><span>{L.bluetooth}</span><b>{data.bluetooth}</b></div>
                    </div>

                    <h4>{L.amenities}</h4>
                    {data.amenities.map((a) => (
                      <div className="gs-m-card" key={a.id}>
                        <Icon name={a.icon} size={22} />
                        <div className="grow"><b>{tx(a, "name", lang)}</b><em>{tx(a, "location", lang) || L.askHost}</em></div>
                      </div>
                    ))}

                    <h4>{L.rules}</h4>
                    {data.rules.map((r) => (
                      <div className="gs-m-rule" key={r.id}>
                        <Visual name={r.icon} text={false} className="gs-m-rule-art" />
                        <div><b>{tx(r, "title", lang)}</b><p>{tx(r, "desc", lang)}</p></div>
                      </div>
                    ))}

                    <h4>{(ED[lang] || ED.ko).waste}</h4>
                    {(data.waste || []).map((w) => (
                      <div className="gs-m-rule" key={w.id}>
                        <Visual name={w.icon} text={false} className="gs-m-rule-art" />
                        <div><b>{tx(w, "title", lang)} · <em>{tx(w, "location", lang)}</em></b><p>{tx(w, "desc", lang)}</p></div>
                      </div>
                    ))}

                    <h4>{data.spots.length > 0 ? L.local : "Story"}</h4>
                    <p className="gs-m-welcome">{txTop(data, "story", lang)}</p>
                    {data.spots.map((s, i) => (
                      <div className="gs-m-card" key={s.id}>
                        <span className="gs-m-num">{i + 1}</span>
                        <div className="grow"><b>{tx(s, "name", lang)}</b><em>{tx(s, "desc", lang)}</em></div>
                      </div>
                    ))}

                    {igUrl(data.instagram) && (
                      <a className="gs-m-ig" href={igUrl(data.instagram)} target="_blank" rel="noreferrer">
                        <Icon name="instagram" size={22} />
                        <div className="grow"><span>Instagram</span><b>@{handle}</b></div>
                        <span>↗</span>
                      </a>
                    )}
                    <h4>{L.howtoGuide}</h4>
                    {data.appliances.map((a) => (
                      <div className={`gs-m-acc ${openAppliance === a.id ? "open" : ""}`} key={a.id}>
                        <button onClick={() => setOpenAppliance(openAppliance === a.id ? null : a.id)}>
                          <Visual name={a.icon} text={false} className="gs-m-app-art" /><b>{tx(a, "name", lang)}</b><span>{openAppliance === a.id ? "−" : "+"}</span>
                        </button>
                        {openAppliance === a.id && <ol>{stepsOf(tx(a, "steps", lang)).map((s, i) => <li key={i}>{s}</li>)}</ol>}
                        {openAppliance === a.id && tx(a, "caution", lang) && <p className="gs-m-caution">⚠ {tx(a, "caution", lang)}</p>}
                      </div>
                    ))}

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

              {copied && <div className="gs-toast" role="status">✓ {L.copiedToast}</div>}
              <nav className="gs-phone-nav">
                <button className={mobileTab === "guide" ? "on" : ""} onClick={() => setMobileTab("guide")}><Icon name="house" size={20} />{L.guide}</button>
                <button className={mobileTab === "chat" ? "on" : ""} onClick={() => setMobileTab("chat")}><Icon name="chat" size={20} />{L.concierge}</button>
              </nav>
            </div>
            <p className="gs-mobile-note">
              {data.ai.provider === "local" ? "지금은 로컬 응답 모드예요. 입력한 안내문에서 키워드를 찾아 답해요." : `${data.ai.provider === "anthropic" ? "Claude" : "OpenAI"} 실호출 모드${data.ai.apiKey ? "" : " (API 키를 넣으면 실제로 호출해요)"}`}
            </p>
          </div>
        )}

        {/* --- 탭3: 아이패드·모바일 반응형 에디토리얼 뷰 --- */}
        {tab === "editorial" && (() => {
          const E = ED[lang] || ED.ko;
          const two = (n) => String(n + 1).padStart(2, "0");
          return (
            <div className="ed-area gs-no-print">
              <div className="ed-devbar">
                <div className="gs-seg">
                  {Object.entries(DEVICES).map(([k, v]) => (
                    <button key={k} className={device === k ? "on" : ""} onClick={() => setDevice(k)}>{v.label} <small>{v.w}px</small></button>
                  ))}
                </div>
                <span className="ed-devnote">
                  {device === "mobile" ? "모바일 · 세로 1열, 가로 넘침 없음" : device === "ipad" ? "iPad · 768~1024px, 카드 2열" : "Desktop · 넓은 여백, 카드 2~4열"}
                </span>
              </div>

              <div className="ed-stage">
                <div className={`ed-frame dev-${device}`} style={{ width: `min(${DEVICES[device].w}px, 100%)` }}>
                  <div className="ed">
                    <header className="ed-head">
                      <div className="ed-brandrow">
                        {guideLogo("ed-logo")}
                        <div className="ed-brand">
                          <span className="ed-brand-en">{data.nameEn}</span>
                          <b>{data.name}</b>
                        </div>
                      </div>
                      <div className="ed-head-tools">
                        <div className="ed-langs" role="group" aria-label="Language">
                          {[["ko", "한국어"], ["en", "English"], ["zh", "中文"]].map(([k, v]) => (
                            <button key={k} className={lang === k ? "on" : ""} onClick={() => setLang(k)}>{v}</button>
                          ))}
                        </div>
                        <button className="ed-wifi" onClick={copyWifi} title={E.copyPw}>
                          <Icon name="wifi" size={16} stroke={1.8} />
                          <span>{data.wifiSsid}</span>
                          <em>{copied ? E.copied : E.copyPw}</em>
                        </button>
                        <span className="ed-badge">{E.checkoutBadge} {data.checkOut}</span>
                      </div>
                      <nav className="ed-tabs">
                        {E.tabs.map((t, i) => (
                          <button key={t} className={edTab === i ? "on" : ""} onClick={() => setEdTab(i)}>
                            <i>{two(i)}</i><span>{t}</span>
                          </button>
                        ))}
                      </nav>
                    </header>

                    <div className="ed-body">
                      {edTab === 0 && (
                        <section className="ed-sec">
                          <div className="ed-hero">
                            <span className="ed-kicker">Welcome to</span>
                            <h1 className="ed-display">{data.nameEn}</h1>
                            <p className="ed-tagline">{txTop(data, "tagline", lang)}</p>
                            <p className="ed-lead">{txTop(data, "welcome", lang)}</p>
                          </div>
                          <div className="ed-facts">
                            <div><span>Check-in</span><b>{data.checkIn}</b></div>
                            <div><span>Check-out</span><b>{data.checkOut}</b></div>
                            <div className="wide">
                              <span>Wi-Fi</span>
                              <b>{data.wifiSsid}</b>
                              <div className="ed-pw"><code>{data.wifiPw || L.noPw}</code>{data.wifiPw && <button onClick={copyWifi}><Icon name="copy" size={14} stroke={1.8} />{copied ? E.copied : E.copyPw}</button>}</div>
                            </div>
                            <div><span>Bluetooth</span><b>{data.bluetooth}</b></div>
                          </div>
                          <div className="ed-sec-head"><h2>Essentials</h2><span>{E.essentialsSub}</span></div>
                          <ol className="ed-grid ed-amen">
                            {data.amenities.map((a, i) => (
                              <li key={a.id}>
                                <i className="ed-num">{two(i)}</i>
                                <Icon name={a.icon} size={22} stroke={1.5} />
                                <b>{tx(a, "name", lang)}</b>
                                <p>{tx(a, "location", lang) || L.askHost}</p>
                              </li>
                            ))}
                          </ol>
                        </section>
                      )}

                      {edTab === 1 && (
                        <section className="ed-sec">
                          <div className="ed-sec-head"><h2>House Rules</h2><span>{E.rulesLead}</span></div>
                          <ol className="ed-grid ed-rules">
                            {data.rules.map((r, i) => (
                              <li key={r.id}>
                                <i className="ed-num">{two(i)}</i>
                                <b>{tx(r, "title", lang)}</b>
                                <p>{tx(r, "desc", lang)}</p>
                              </li>
                            ))}
                          </ol>
                          <div className="ed-sec-head ed-sub"><h2>Waste &amp; Recycling</h2><span>{(ED[lang] || ED.ko).wasteSub}</span></div>
                          <ol className="ed-grid ed-rules">
                            {(data.waste || []).map((w, i) => (
                              <li key={w.id}>
                                <i className="ed-num">{two(i)}</i>
                                <b>{tx(w, "title", lang)} <span className="ed-tag">{tx(w, "location", lang)}</span></b>
                                <p>{tx(w, "desc", lang)}</p>
                              </li>
                            ))}
                          </ol>
                          {data.hostContact && (
                            <div className="ed-host">
                              <Icon name="phone" size={20} stroke={1.5} />
                              <div><span>{E.host}</span><a href={`tel:${data.hostContact.replace(/[^0-9+]/g, "")}`}>{data.hostContact}</a></div>
                              <p>{E.hostNote}</p>
                            </div>
                          )}
                        </section>
                      )}

                      {edTab === 2 && (
                        <section className="ed-sec">
                          <div className="ed-sec-head"><h2>Appliances How-To</h2><span>{E.howLead}</span></div>
                          <div className="ed-grid ed-apps">
                            {data.appliances.map((a, i) => (
                              <article key={a.id}>
                                <header><i className="ed-num">{two(i)}</i><h3>{tx(a, "name", lang)}</h3></header>
                                <ol>{stepsOf(tx(a, "steps", lang)).map((st, n) => <li key={n}>{st}</li>)}</ol>
                                {tx(a, "caution", lang) && <div className="ed-caution"><span>{E.caution}</span><p>{tx(a, "caution", lang)}</p></div>}
                              </article>
                            ))}
                          </div>
                        </section>
                      )}

                      {edTab === 3 && (
                        <section className="ed-sec ed-chat">
                          <div className="ed-sec-head"><h2>AI Concierge</h2><span>{E.tabSub[3]}</span></div>
                          <div className="ed-log">
                            {messages.map((m, i) => (
                              <div key={i} className={`ed-msg ${m.role} ${m.error ? "err" : ""}`}><RichText text={m.text} /></div>
                            ))}
                            {busy && <div className="ed-msg assistant">{L.thinking}</div>}
                          </div>
                          <div className="ed-chips">
                            {E.chips.map((c) => <button key={c} onClick={() => send(c)} disabled={busy}>{c}</button>)}
                          </div>
                          <form className="ed-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
                            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={E.ask} />
                            <button type="submit" disabled={busy || !input.trim()}>{L.send}</button>
                          </form>
                        </section>
                      )}
                    </div>
                  </div>
                  {copied && <div className="ed-toast" role="status">✓ {L.copiedToast}</div>}
                </div>
              </div>
              <button className={`ed-lock ${edEdit ? "on" : ""}`} onClick={() => setEdEdit((v) => !v)} title={edEdit ? "편집 닫기" : "호스트 편집 열기"}>
                <Icon name={edEdit ? "sparkle" : "lock"} size={18} stroke={1.8} /><span>{edEdit ? "편집 닫기" : "편집"}</span>
              </button>
            </div>
          );
        })()}

        {/* --- 숙소 진단 --- */}
        {tab === "diag" && (() => {
          const answered = DIAG.filter((sec) => diagScores[sec.id] != null);
          const overall = answered.length ? Math.round((answered.reduce((x, sec) => x + diagScores[sec.id], 0) / answered.length) * 10) / 10 : null;
          const ranked = [...answered].sort((a, b2) => diagScores[a.id] - diagScores[b2.id]).filter((sec) => diagScores[sec.id] < 4);
          const defFirst = diagScores.def != null && diagScores.def < 3.5;
          const todo = (defFirst ? [DIAG[0], ...ranked.filter((x) => x.id !== "def")] : ranked).slice(0, 3);
          const tipsOf = (sec) => sec.q.map((q, i) => [q, ((diag[sec.id] || [])[i])]).filter(([, v]) => v === 0 || v === 1).sort((a, b2) => a[1] - b2[1]).slice(0, 2).map(([q]) => q[1]);
          const goTool = (sec) => sec.tool && setTab(sec.tool.tab);
          return (
            <div className="dg-area gs-no-print">
              <div className="dg-main">
                <div className="dg-intro">
                  <span className="gs-eyebrow">Stay Diagnosis</span>
                  <h1>숙소 진단</h1>
                  <p>7개 항목에 답하면 점수와 이번 주에 할 일을 알려 드려요. 브랜드 정의가 모든 항목의 기준이라 가장 먼저 봐요. 답은 이 브라우저에 자동 저장돼요.</p>
                </div>
                {DIAG.map((sec, si) => {
                  const sc = diagScores[sec.id];
                  const a = diag[sec.id] || [];
                  const open = diagOpen === sec.id;
                  const nAns = sec.q.filter((_, i) => a[i] != null).length;
                  return (
                    <section key={sec.id} className={`dg-sec ${open ? "open" : ""}`}>
                      <button className="dg-sec-head" onClick={() => setDiagOpen(open ? null : sec.id)}>
                        <i className="dg-no">{String(si + 1).padStart(2, "0")}</i>
                        <div className="grow"><b>{sec.title}</b><small>{sec.sub}</small></div>
                        <span className="dg-prog">{nAns}/{sec.q.length}</span>
                        <span className={`dg-score ${sc == null ? "none" : sc < 2.5 ? "low" : sc < 4 ? "mid" : "good"}`}>{sc == null ? "미응답" : `${sc} / 5`}</span>
                        <span className="dg-chev">{open ? "−" : "+"}</span>
                      </button>
                      {open && (
                        <div className="dg-sec-body">
                          {sec.q.map((q, i) => (
                            <div className="dg-q" key={i}>
                              <p>{q[0]}</p>
                              <div className="dg-opts">
                                {DIAG_OPTS.map(([lab, v]) => (
                                  <button key={v} className={a[i] === v ? `on v${v}` : ""} onClick={() => setAnswer(sec.id, i, v)}>{lab}</button>
                                ))}
                              </div>
                            </div>
                          ))}
                          {sec.id === "def" && (
                            <div className="dg-def">
                              <h4>우리 숙소 브랜드 정의 <small>브랜드 키트와 함께 쓰여요</small></h4>
                              <label>한 문장<textarea rows="2" value={brand.oneLine} onChange={(e) => setBrand({ oneLine: e.target.value })} placeholder="예: 엄마와 딸이 차려 주는 조식으로 하루를 여는 애월의 독채" /></label>
                              <label>주요 손님<input value={brand.target} onChange={(e) => setBrand({ target: e.target.value })} placeholder="예: 30~50대 가족, 외국인 70%" /></label>
                              <label>다른 숙소와 다른 점 (줄마다 하나)<textarea rows="3" value={brand.diff} onChange={(e) => setBrand({ diff: e.target.value })} /></label>
                              <div className="dg-def-row">
                                <label>느낌 단어 3개<input value={brand.words} onChange={(e) => setBrand({ words: e.target.value })} placeholder="따뜻함, 정성, 느긋함" /></label>
                                <label>이름의 뜻<input value={brand.meaning} onChange={(e) => setBrand({ meaning: e.target.value })} /></label>
                              </div>
                            </div>
                          )}
                          {sec.tool ? <button className="dg-tool" onClick={() => goTool(sec)}>{sec.tool.label} →</button> : <span className="dg-soon">이 항목을 고치는 도구는 준비 중이에요</span>}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
              <aside className="dg-side">
                <div className="dg-card">
                  <div className="dg-total"><span>종합 점수</span><b>{overall == null ? "–" : overall}<small> / 5</small></b><em>{answered.length}/7 항목 응답</em></div>
                  <Radar scores={diagScores} colors={brand.colors} />
                </div>
                <div className="dg-card">
                  <h3>이번 주에 할 일</h3>
                  {todo.length === 0 && <p className="dg-empty">{answered.length ? "모든 항목이 4점 이상이에요. 지금 흐름을 유지하세요!" : "왼쪽 항목에 답하면 우선순위가 나와요."}</p>}
                  {defFirst && <p className="dg-note">브랜드 정의 점수가 낮아요. 정의가 정해져야 로고, 소개글, 상품, 광고 방향이 흔들리지 않으니 이것부터 시작하세요.</p>}
                  <ol className="dg-todo">
                    {todo.map((sec) => (
                      <li key={sec.id}>
                        <div className="dg-todo-head"><b>{sec.title}</b><span>{diagScores[sec.id]} / 5</span></div>
                        <ul>{tipsOf(sec).map((t, i) => <li key={i}>{t}</li>)}</ul>
                        {sec.tool ? <button className="dg-tool small" onClick={() => goTool(sec)}>{sec.tool.label} →</button> : <span className="dg-soon">도구 준비 중</span>}
                      </li>
                    ))}
                  </ol>
                </div>
              </aside>
            </div>
          );
        })()}

        {/* --- 브랜드 키트 · 로고 스티커 --- */}
        {tab === "brand" && (() => {
          const st = brand.sticker;
          const gap = 6, mx = 12, my = 14;
          const cols = Math.max(1, Math.floor((210 - 2 * mx + gap) / (st.size + gap)));
          const rows = Math.max(1, Math.floor((297 - 2 * my + gap) / (st.size + gap)));
          const types = st.types.length ? st.types : ["logo"];
          const cells = Array.from({ length: cols * rows }, (_, i) => types[i % types.length]);
          const toggleType = (t) => setSticker({ types: st.types.includes(t) ? st.types.filter((x) => x !== t) : [...st.types, t] });
          const C = brand.colors;
          const shop = st.out === "shop";
          const sheetStyle = { padding: `${my}mm ${mx}mm`, gridTemplateColumns: `repeat(${cols}, ${st.size}mm)`, gap: `${gap}mm` };
          return (
            <div className="bk-area">
              <div className="bk-panel gs-no-print">
                <span className="gs-eyebrow">Brand Kit</span>
                <h1>브랜드 키트</h1>
                <p className="bk-lead">이름 · 색 · 로고를 한 번 정하면 가이드북과 스티커에 똑같이 쓰여요.</p>

                <h4>이름</h4>
                <div className="bk-grid2">
                  <label>대표 이름 (영어)<input value={brand.nameEn} onChange={(e) => setBrand({ nameEn: e.target.value })} /></label>
                  <label>한글 이름<input value={brand.nameKo} onChange={(e) => setBrand({ nameKo: e.target.value })} /></label>
                  <label>지역 표기<input value={brand.place} onChange={(e) => setBrand({ place: e.target.value })} /></label>
                  <label>느낌 단어<input value={brand.words} onChange={(e) => setBrand({ words: e.target.value })} /></label>
                  <label>슬로건 (한글)<input value={brand.sloganKo} onChange={(e) => setBrand({ sloganKo: e.target.value })} /></label>
                  <label>슬로건 (영어)<input value={brand.sloganEn} onChange={(e) => setBrand({ sloganEn: e.target.value })} /></label>
                </div>

                <h4>대표 색</h4>
                <div className="bk-colors">
                  {[["main", "메인"], ["base", "바탕"], ["sub", "보조"], ["point", "포인트"]].map(([k, lab]) => (
                    <label key={k} className="bk-color">
                      <input type="color" value={C[k]} onChange={(e) => setBrandColor(k, e.target.value)} />
                      <b>{lab}</b><code>{C[k].toUpperCase()}</code>
                    </label>
                  ))}
                </div>
                <button className="gs-btn" onClick={() => setData((d) => ({ ...d, theme: "brand" }))} disabled={data.theme === "brand"}>{data.theme === "brand" ? "✓ 가이드북에 브랜드 색 적용됨" : "가이드북에 이 색 적용하기"}</button>

                <h4>로고</h4>
                <div className="bk-logos">
                  {[["plate", "아침 접시"], ["house", "복층 집 · LP"], ["word", "글자 로고"]].map(([k, lab]) => (
                    <button key={k} className={brand.logo === k ? "on" : ""} onClick={() => setBrand({ logo: k })}>
                      <BrandLogo b={brand} kind={k} style={{ width: "100%" }} /><span>{lab}</span>
                    </button>
                  ))}
                  {brand.logoImg
                    ? <button className={`bk-logo-mine ${brand.logo === "custom" ? "on" : ""}`} onClick={() => setBrand({ logo: "custom" })}>
                        <BrandLogo b={brand} kind="custom" style={{ width: "100%", aspectRatio: "1", objectFit: "contain" }} /><span>내 로고</span>
                      </button>
                    : <label className="bk-logo-up">
                        <input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" onChange={(e) => { uploadLogo(e.target.files[0]); e.target.value = ""; }} />
                        <b>＋</b><span>내 로고 올리기</span><small>PNG · SVG</small>
                      </label>}
                </div>
                {brand.logoImg && (
                  <div className="bk-logo-tools">
                    <label className="gs-btn small">다른 파일로 바꾸기<input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" onChange={(e) => { uploadLogo(e.target.files[0]); e.target.value = ""; }} /></label>
                    <button className="gs-btn small" onClick={() => setBrand({ logoImg: "", logo: brand.logo === "custom" ? "plate" : brand.logo })}>내 로고 지우기</button>
                  </div>
                )}
                <p className="gs-hint">디자이너에게 받은 로고가 있으면 올려 주세요. 배경이 투명한 PNG나 SVG가 가장 깔끔해요. SVG는 인쇄해도 선명하게 나와요.</p>
                {logoMsg && <p className="gs-hint gs-warn">{logoMsg}</p>}
                <label className="bk-check"><input type="checkbox" checked={!!brand.logoOnGuide} onChange={(e) => setBrand({ logoOnGuide: e.target.checked })} />가이드북 표지 · 모바일 · 웹 상단에도 로고 넣기</label>

                <h4>스티커</h4>
                <div className="bk-types">
                  {Object.entries(STICKER_TYPES).map(([k, lab]) => (
                    <label key={k} className={st.types.includes(k) ? "on" : ""}><input type="checkbox" checked={st.types.includes(k)} onChange={() => toggleType(k)} />{lab}</label>
                  ))}
                </div>
                <div className="bk-grid2">
                  <label>크기<select value={st.size} onChange={(e) => setSticker({ size: Number(e.target.value) })}>{[40, 50, 60, 70].map((v) => <option key={v} value={v}>{v}mm</option>)}</select></label>
                  <label>모양<select value={st.shape} onChange={(e) => setSticker({ shape: e.target.value })}><option value="circle">원형</option><option value="square">둥근 사각</option></select></label>
                </div>
                <h4>스티커 스타일</h4>
                <div className="bk-looks">
                  {Object.entries(STICKER_LOOKS).map(([k, L]) => (
                    <button key={k} className={(st.look || "classic") === k ? "on" : ""} onClick={() => setSticker({ look: k })}>
                      <span className="bk-look-mini"><span><Sticker b={brand} type="thanks" size={50} shape={st.shape} cut={false} look={k} /></span></span>
                      <b>{L.label}</b><small>{L.sub}</small>
                    </button>
                  ))}
                </div>
                <label className="bk-wide">인스타그램 (넣으면 인스타 스티커에 QR이 생겨요)<input value={data.instagram || ""} onChange={(e) => setData((d) => ({ ...d, instagram: e.target.value }))} placeholder="@계정 또는 instagram.com 링크" /></label>
                {igUrl(data.instagram) && <p className="gs-hint bk-iglink">연결 주소: <a href={igUrl(data.instagram)} target="_blank" rel="noreferrer">{igUrl(data.instagram)}</a> · 가이드북·컨시어지에도 같이 바뀌어요</p>}
                <label className="bk-wide">리뷰 링크 (넣으면 리뷰 스티커에 QR이 생겨요)<input value={brand.reviewUrl} onChange={(e) => setBrand({ reviewUrl: e.target.value })} placeholder="https://" /></label>
                <h4>출력 방식</h4>
                <div className="bk-out">
                  <button className={shop ? "" : "on"} onClick={() => setSticker({ out: "home" })}><b>집에서 출력</b><span>A4 라벨지 · 1장</span></button>
                  <button className={shop ? "on" : ""} onClick={() => setSticker({ out: "shop" })}><b>인쇄소 주문용</b><span>도련 {SHOP_BLEED}mm · 칼선 별도 · 2장</span></button>
                </div>
                {!shop && <label className="bk-check"><input type="checkbox" checked={st.cut} onChange={(e) => setSticker({ cut: e.target.checked })} />칼선(점선) 표시</label>}
                <button className="gs-print-btn bk-print" onClick={printStickers}><Icon name="sparkle" size={18} stroke={2.4} />{shop ? "인쇄소용 PDF 저장" : "스티커 시트 PDF 저장"}<small>A4 세로 · {cells.length}개{shop ? " · 2페이지" : ""}</small></button>
                {shop
                  ? <p className="gs-hint">1페이지는 인쇄면(칼선 밖으로 바탕색 {SHOP_BLEED}mm 도련), 2페이지는 칼선(분홍 실선)만 있어요. 인쇄 창에서 <b>배율 100% · 여백 없음</b>으로 저장해 그대로 인쇄소에 보내세요. 도련이 3mm인 곳도 있고, 색은 인쇄소에서 CMYK로 바뀌어 화면과 조금 다를 수 있어요.</p>
                  : <p className="gs-hint">A4 원형 라벨지에 크기를 맞춰 출력하면 돼요. 인쇄 창에서 배율은 100%로 두세요.</p>}
              </div>

              <div className="bk-preview">
                <div className="bk-board gs-no-print">
                  <div className="bk-hero" style={{ background: C.base, color: C.main }}>
                    <BrandLogo b={brand} kind={brand.logo} style={{ width: 200, height: 200 }} />
                    <div>
                      <span className="bk-k">{brand.nameKo} · {brand.place}</span>
                      <h2>{brand.nameEn}</h2>
                      <p className="bk-slogan">{brand.sloganKo}<br /><em>{brand.sloganEn}</em></p>
                      <p className="bk-one">{brand.oneLine}</p>
                      <div className="bk-words">{(brand.words || "").split(/[,·]/).map((w) => w.trim()).filter(Boolean).map((w) => <span key={w} style={{ borderColor: C.main }}>{w}</span>)}</div>
                    </div>
                  </div>
                  <div className="bk-swatches">
                    {[["main", "메인"], ["base", "바탕"], ["sub", "보조"], ["point", "포인트"]].map(([k, lab]) => (
                      <div key={k} style={{ background: C[k], color: k === "main" ? "#fff" : C.main }}><b>{lab}</b><code>{C[k].toUpperCase()}</code></div>
                    ))}
                  </div>
                  <h3 className="bk-sheet-title">스티커 시트 미리보기 <small>A4 · {st.size}mm × {cells.length}개{shop ? " · 왼쪽 인쇄면, 오른쪽 칼선" : ""}</small></h3>
                </div>
                <div className={`bk-sheets ${shop ? "two" : ""}`}>
                  <div className="bk-sheetwrap">
                    <div className="bk-sheet" style={sheetStyle}>
                      {cells.map((t, i) => <Sticker key={i} b={brand} type={t} size={st.size} shape={st.shape} cut={st.cut} ig={data.instagram} shop={shop} look={st.look} />)}
                    </div>
                  </div>
                  {shop && (
                    <div className="bk-sheetwrap bk-cutwrap">
                      <div className="bk-sheet bk-cutsheet" style={sheetStyle}>
                        {cells.map((t, i) => <i key={i} className="bk-cutline" style={{ width: `${st.size}mm`, height: `${st.size}mm`, borderRadius: st.shape === "circle" ? "50%" : "5mm" }} />)}
                        <p className="bk-cutnote">칼선 · {brand.nameEn} · {st.shape === "circle" ? "원형" : "둥근 사각(R5)"} {st.size}mm × {cells.length}개 · 도련 {SHOP_BLEED}mm · 1페이지와 같은 위치</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </main>

      {saveModal && (
        <div className="gs-modal-back gs-no-print" onClick={() => setSaveModal(null)} onKeyDown={(e) => e.key === "Escape" && setSaveModal(null)}>
          <div className="gs-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button className="gs-modal-x" onClick={() => setSaveModal(null)} aria-label="닫기">×</button>
            <h2>카카오로 간편 로그인하고<br />내 숙소 가이드북 저장하기</h2>
            <p className="gs-modal-sub">로그인하면 여러 기기에서 내 숙소를 이어서 편집할 수 있어요.</p>
            <button className="gs-kakao" onClick={kakaoLogin}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.2 4.7 6.6l-1 3.6c-.1.3.3.6.6.4l4.2-2.8c.5.1 1 .1 1.5.1 5.5 0 10-3.5 10-7.9S17.5 3 12 3z" /></svg>
              카카오로 시작하기
            </button>
            <div className="gs-modal-or"><span>또는 이 브라우저에 저장</span></div>
            <div className="gs-seg">
              <button className={saveModal === "save" ? "on" : ""} onClick={() => setSaveModal("save")}>저장하기</button>
              <button className={saveModal === "load" ? "on" : ""} onClick={() => setSaveModal("load")}>불러오기 ({savedList.length})</button>
            </div>
            {saveModal === "save" ? (
              <div className="gs-modal-save">
                <input autoFocus value={saveName} onChange={(e) => setSaveName(e.target.value)} placeholder="저장 이름 (예: 안목5감도)" onKeyDown={(e) => e.key === "Enter" && saveStay()} />
                <button className="gs-btn" onClick={saveStay}>이 브라우저에 저장</button>
              </div>
            ) : (
              <ul className="gs-saved">
                {savedList.length === 0 && <li className="empty">아직 저장한 숙소가 없어요.</li>}
                {savedList.map((x) => (
                  <li key={x.id}>
                    <div><b>{x.name}</b><small>{new Date(x.savedAt).toLocaleString("ko-KR")}</small></div>
                    <button className="gs-btn small" onClick={() => loadStay(x)}>불러오기</button>
                    <button className="gs-btn small ghost" onClick={() => deleteStay(x)}>삭제</button>
                  </li>
                ))}
              </ul>
            )}
            {saveMsg && <p className="gs-modal-msg">{saveMsg}</p>}
            <p className="gs-modal-note">지금은 이 브라우저(localStorage)에만 저장돼요. 다른 기기나 브라우저에서는 보이지 않고, API 키는 저장하지 않아요.</p>
          </div>
        </div>
      )}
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

function VisualPicker({ value, options, onChange }) {
  return (
    <label className="gs-iconpick" title="그림 선택">
      {ART[value] ? <Art name={value} text={false} className="gs-pick-art" /> : <Icon name={value} size={22} />}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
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
.gs-form textarea{resize:vertical;margin-top:6px}
.gs-form .gs-item>input{margin-top:6px}
.gs-form input.gs-empty{border-color:#e5a03d;background:#fff8ec}
.gs-form input:focus,.gs-form textarea:focus,.gs-form select:focus{outline:2px solid #1d1d1b22;border-color:#1d1d1b55}
.gs-row{display:flex;gap:10px}
.gs-hint{font-size:12px;color:var(--ui-soft);line-height:1.5;margin:2px 0 8px;background:#f2efe6;padding:8px 10px;border-radius:8px}
.gs-hint.warn{background:#fff4e0;color:#7a4a00}
.gs-themes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
img.gs-artimg{object-fit:contain;display:block}
.gs-artswap{margin-top:10px;border:1px solid var(--ui-line);border-radius:12px;padding:8px 10px;background:#fff}
.gs-artswap summary{cursor:pointer;font-weight:700;font-size:13.5px}
.gs-artswap summary small{font-weight:500;color:var(--ui-soft);margin-left:4px}
.gs-artgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:6px}
.gs-artcell{display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;font-size:11.5px}
.gs-artcell label{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:62px;border:1px dashed var(--ui-line);border-radius:10px;background:#faf9f6;color:#1d1d1b;cursor:pointer;overflow:hidden}
.gs-artcell label:hover{border-color:#1d1d1b}
.gs-artcell.custom label{border-style:solid;border-color:#1d1d1b}
.gs-artcell input{position:absolute;opacity:0;width:1px;height:1px}
.gs-artcell .gs-artthumb{width:84%;height:52px}
.gs-artcell .gs-visual-icon{height:52px;display:flex;align-items:center}
.gs-artcell span{line-height:1.25;word-break:keep-all}
.gs-artcell em{font-style:normal;color:var(--ui-soft);font-size:11px}
.gs-artcell button{border:0;background:none;color:#c8553d;font-size:11px;font-weight:700;cursor:pointer;padding:0}
.gs-warn{color:#c8553d!important}
.gs-theme{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:8px;border:1px solid var(--ui-line);border-radius:10px;background:#fff;text-align:left}
.gs-theme.on{border-color:#1d1d1b;box-shadow:0 0 0 1px #1d1d1b}
.gs-theme .sw{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:44px;border-radius:6px;font-family:"Gowun Batang",serif;font-weight:700;font-size:18px}
.gs-theme .sw i{position:absolute;right:6px;bottom:6px;width:10px;height:10px;border-radius:50%}
.gs-theme b{font-size:12px}
.gs-theme small{font-size:11px;color:var(--ui-soft)}
.gs-item{border:1px solid var(--ui-line);border-radius:10px;padding:10px;margin-bottom:8px;background:#fff}
.gs-item-head{display:flex;gap:6px;align-items:center}
.gs-form .gs-item-title{font-weight:600}
.gs-iconpick{position:relative;flex:0 0 52px;height:40px;border:1px solid var(--ui-line);border-radius:8px;display:flex;align-items:center;justify-content:center;background:#faf9f6;color:#1d1d1b;overflow:hidden}
.gs-pick-art{width:48px;height:36px}
.gs-form .gs-iconpick select{position:absolute;inset:0;opacity:0;cursor:pointer;padding:0}
.gs-item-tools{display:flex;gap:2px}
.gs-item-tools button{width:26px;height:30px;border:0;background:transparent;border-radius:6px;color:var(--ui-soft)}
.gs-item-tools button:hover:not(:disabled){background:#f0ede5;color:var(--ui)}
.gs-item-tools button:disabled{opacity:.3;cursor:default}
.gs-kw{margin-top:6px}
.gs-kw summary{font-size:12px;color:var(--ui-soft);cursor:pointer}
.gs-kw input{margin-top:6px;font-size:12px!important}
.gs-btn{border:1px solid var(--ui-line);background:#fff;border-radius:999px;padding:8px 14px;font-size:13px}
.gs-btn.small{padding:5px 11px;font-size:12px}
.gs-btn.ghost{background:transparent}
.gs-btn:disabled{opacity:.45;cursor:default}
.gs-seg{display:flex;background:#ebe8df;border-radius:999px;padding:3px;margin-bottom:8px}
.gs-seg button{flex:1;border:0;background:transparent;padding:6px 10px;border-radius:999px;font-size:12.5px;color:var(--ui-soft);white-space:nowrap}
.gs-seg button.on{background:#fff;color:var(--ui);box-shadow:0 1px 2px #0001;font-weight:600}
.gs-seg.big{margin:0}
.gs-seg.big button{padding:8px 16px;font-size:13px}
.gs-tr-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.gs-tr-row small{font-size:11.5px;color:var(--ui-soft)}

/* 미리보기 · 상단 바 */
.gs-preview{overflow:auto;padding:16px 28px 40px;min-width:0}
.gs-topbar{position:sticky;top:-16px;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:12px;margin:-16px -28px 16px;padding:14px 28px;background:#efede7ee;backdrop-filter:blur(6px);border-bottom:1px solid var(--ui-line);flex-wrap:wrap}
.gs-top-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.gs-save-btn{display:flex;align-items:center;gap:6px;border:1px solid #1d1d1b;background:#1d1d1b;color:#fff;border-radius:12px;padding:10px 14px;font-weight:700;font-size:14px}
.gs-save-btn.ghost{background:#fff;color:#1d1d1b}
.gs-save-btn em{font-style:normal;background:var(--accent);color:#fff;border-radius:99px;font-size:11px;padding:1px 7px}
.gs-opts{display:grid;gap:8px}
.gs-opt{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:10px 12px;border:1px solid var(--ui-line);border-radius:10px;background:#fff}
.gs-opt.on{border-color:#1d1d1b;box-shadow:0 0 0 1px #1d1d1b}
.gs-opt b{font-size:14px}
.gs-opt small{font-size:12px;color:var(--ui-soft);margin-bottom:4px}
.gs-opt .pro{font-size:12px;color:#2f6b3a}
.gs-opt .con{font-size:12px;color:#b4472f}
.gs-modal-back{position:fixed;inset:0;z-index:50;background:#1d1d1b66;display:flex;align-items:center;justify-content:center;padding:20px}
.gs-modal{position:relative;width:min(420px,100%);max-height:90vh;overflow:auto;background:#fff;border-radius:18px;padding:26px 24px 20px;box-shadow:0 24px 60px #0004}
.gs-modal h2{font-size:19px;line-height:1.4;margin:0 0 6px}
.gs-modal-sub{font-size:13px;color:var(--ui-soft);margin:0 0 16px}
.gs-modal-x{position:absolute;top:10px;right:12px;border:0;background:transparent;font-size:24px;line-height:1;color:var(--ui-soft)}
.gs-kakao{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:12px;padding:13px;background:#FEE500;color:#191600;font-weight:700;font-size:15px}
.gs-modal-or{display:flex;align-items:center;gap:10px;margin:16px 0 10px;font-size:12px;color:var(--ui-soft)}
.gs-modal-or::before,.gs-modal-or::after{content:"";flex:1;border-top:1px solid var(--ui-line)}
.gs-modal-save{display:flex;gap:8px;margin-top:10px}
.gs-modal-save input{flex:1;min-width:0}
.gs-modal-save .gs-btn{white-space:nowrap}
.gs-saved{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}
.gs-saved li{display:flex;align-items:center;gap:6px;border:1px solid var(--ui-line);border-radius:10px;padding:8px 10px}
.gs-saved li>div{flex:1;min-width:0}
.gs-saved b{display:block;font-size:14px}
.gs-saved small{font-size:11px;color:var(--ui-soft)}
.gs-saved li.empty{justify-content:center;color:var(--ui-soft);font-size:13px}
.gs-modal-msg{font-size:13px;margin:12px 0 0;padding:8px 10px;border-radius:8px;background:#fff7d6}
.gs-modal-note{font-size:11.5px;color:var(--ui-soft);margin:12px 0 0;line-height:1.5}
.gs-tabs{display:flex;background:#e3e0d7;border-radius:999px;padding:4px}
.gs-tabs button{border:0;background:transparent;padding:9px 18px;border-radius:999px;font-size:14px;color:var(--ui-soft);font-weight:600}
.gs-tabs button.on{background:#1d1d1b;color:#fff}
.gs-print-btn{display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;column-gap:8px;align-items:center;border:0;border-radius:14px;padding:10px 18px;background:var(--accent);color:#fff;font-weight:800;font-size:15px;box-shadow:0 6px 18px -6px var(--accent),inset 0 -2px 0 #0002}
.gs-print-btn svg{grid-row:span 2}
.gs-print-btn small{font-size:11px;font-weight:600;opacity:.85;text-align:left}
.gs-print-btn:hover{filter:brightness(1.05)}
.gs-leaflet-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:8px}
.gs-bleed{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--ui-soft)}
.gs-bleed select{border:1px solid var(--ui-line);border-radius:8px;padding:6px 8px;background:#fff;font-size:13px}
.gs-sheet-info{font-size:12.5px;color:var(--ui-soft);margin-bottom:10px;line-height:1.5}
.gs-warn{background:#fff4e0;border:1px solid #f0c27a;color:#7a4a00;font-size:13px;padding:8px 12px;border-radius:8px;margin-bottom:12px;line-height:1.6}
.gs-print-hint{font-size:12px;color:var(--ui-soft);margin-top:12px;line-height:1.6}
.gs-stage{position:relative}

/* ===== 책자 시트 (A3 가로 = A4 2면) ===== */
.gs-sheet.fmt-book{position:absolute;left:0;top:0;transform-origin:0 0;background:var(--bg);color:var(--ink);box-shadow:0 12px 40px #0002;font-family:Pretendard,"Apple SD Gothic Neo",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;overflow:hidden}
.fmt-book .gs-trim{position:relative;width:420mm;height:297mm;display:flex}
.fmt-book .gs-trimline{position:absolute;inset:0;outline:1px dashed rgba(0,0,0,.35);pointer-events:none}
.fmt-book .gs-fold{position:absolute;top:0;bottom:0;width:0;border-left:1.5px dashed var(--line);pointer-events:none}
.fmt-book .gs-panel{position:relative;flex:0 0 210mm;width:210mm;height:297mm;padding:20mm 18mm 16mm;overflow:hidden;display:flex;flex-direction:column}
.fmt-book .gs-panel.over{box-shadow:inset 0 -8px 0 #e5533d99}
.fmt-book .gs-panel-tag{position:absolute;top:5mm;left:50%;transform:translateX(-50%);font-size:9pt;background:#1d1d1bcc;color:#fff;border-radius:99px;padding:1mm 4mm;white-space:nowrap;font-family:Pretendard,sans-serif}
.fmt-book .gs-folio{position:absolute;bottom:9mm;left:18mm;font-size:8pt;letter-spacing:.2em;font-weight:700;opacity:.55}
.fmt-book .gs-folio.right{left:auto;right:18mm}
.fmt-book .gs-kicker{font-family:"Gaegu",cursive;font-size:17pt;line-height:1;color:var(--accent);font-weight:700}
.fmt-book .gs-kicker.sm{font-size:13pt}
.fmt-book .gs-page-head{margin-bottom:8mm}
.fmt-book .gs-h2{font-family:"Gowun Batang",serif;font-size:26pt;line-height:1.2;margin:2.5mm 0 0;font-weight:700;letter-spacing:-.02em}
.fmt-book .gs-intro{font-size:10pt;margin:2.5mm 0 0;opacity:.8}
.fmt-book .gs-h4{font-family:"Gaegu",cursive;font-size:16pt;color:var(--accent);margin:0 0 3mm;font-weight:700}
.fmt-book .gs-hand-sm{font-family:"Gaegu",cursive;font-size:13pt;font-weight:700}
.fmt-book .gs-hand-sm.accent{color:var(--accent)}
.fmt-book .gs-qr{flex:0 0 auto;border-radius:1.5mm;display:block}

/* 1p 앞표지 */
.fmt-book .pg-cover{align-items:center;text-align:center;padding-top:22mm}
.fmt-book .gs-title{font-family:"Gowun Batang",serif;font-size:46pt;line-height:1.05;margin:4mm 0 2.5mm;letter-spacing:-.02em;font-weight:700}
.fmt-book .gs-sub{font-size:9.5pt;letter-spacing:.42em;font-weight:700;opacity:.75}
.fmt-book .gs-hero{width:150mm;height:115mm;margin:9mm 0 6mm;color:var(--ink);display:block}
.fmt-book .gs-tagline{font-family:"Gowun Batang",serif;font-size:15pt;margin:0 0 3mm;font-weight:700;word-break:keep-all}
.fmt-book .gs-cover-welcome{font-size:10.5pt;line-height:1.8;max-width:140mm;margin:0 0 9mm;opacity:.88;word-break:keep-all}
.fmt-book .gs-cover-info{width:100%;display:grid;grid-template-columns:62mm 1fr;gap:5mm;text-align:left}
.fmt-book .gs-times{display:grid;grid-template-rows:1fr 1fr;border:1.8px solid var(--ink);border-radius:4mm;overflow:hidden}
.fmt-book .gs-times div{padding:3mm 4.5mm;display:flex;flex-direction:column;justify-content:center}
.fmt-book .gs-times div+div{border-top:1.8px solid var(--ink)}
.fmt-book .gs-times span{font-size:7.5pt;letter-spacing:.2em;font-weight:800;opacity:.7}
.fmt-book .gs-times b{font-family:"Gowun Batang",serif;font-size:22pt;line-height:1.15}
.fmt-book .gs-wifi-card{display:flex;gap:5mm;align-items:center;background:var(--paper);border-radius:4mm;padding:4mm 5mm}
.fmt-book .gs-wifi-card dl{margin:0}
.fmt-book .gs-wifi-card dt{display:flex;align-items:center;gap:1mm;font-size:7pt;letter-spacing:.18em;font-weight:800;opacity:.65}
.fmt-book .gs-wifi-card dd{margin:0 0 2mm;font-size:12pt;font-weight:700}
.fmt-book .gs-wifi-card dd:last-child{margin-bottom:0}
.fmt-book .gs-wifi-card dd.pw{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13pt;letter-spacing:.04em}
.fmt-book .gs-cover-foot{margin-top:auto;width:100%;display:flex;justify-content:space-between;align-items:flex-end;font-size:8pt;letter-spacing:.32em;font-weight:800}
.fmt-book .gs-cover-foot .gs-hand-sm{letter-spacing:0;color:var(--accent)}

/* 2p House Rules: 2열 × 3행 */
.fmt-book .gs-rule-grid{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:5mm;flex:1;min-height:0}
.fmt-book .gs-rule-card{background:var(--paper);border-radius:5mm;padding:5mm 5.5mm;display:flex;flex-direction:column;align-items:center;text-align:center}
.fmt-book .gs-rule-art{width:62mm;height:43mm;color:var(--ink);flex:0 0 auto;display:block}
.fmt-book .gs-rule-card .gs-visual-icon{height:43mm;display:flex;align-items:center;justify-content:center}
.fmt-book .gs-rule-card b{font-size:12.5pt;margin:3mm 0 1.5mm;word-break:keep-all;line-height:1.3}
.fmt-book .gs-rule-card p{font-size:9.3pt;line-height:1.6;margin:0;opacity:.85;word-break:keep-all}

/* 3p How-To: 2열 그리드 */
.fmt-book .gs-app-grid{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:5mm;flex:1;min-height:0}
.fmt-book .gs-app-card{background:var(--paper);border-radius:5mm;padding:5mm 5.5mm;display:flex;flex-direction:column}
.fmt-book .gs-app-art{width:68mm;height:45mm;color:var(--ink);align-self:center;flex:0 0 auto;display:block}
.fmt-book .gs-app-card .gs-visual-icon{height:45mm;display:flex;align-items:center;justify-content:center}
.fmt-book .gs-app-name{font-size:12.5pt;margin:3mm 0 2mm;line-height:1.3;word-break:keep-all}
.fmt-book .gs-app-card ol{margin:0;padding:0;list-style:none;counter-reset:s}
.fmt-book .gs-app-card li{counter-increment:s;position:relative;padding-left:6mm;font-size:9pt;line-height:1.55;margin:1mm 0;word-break:keep-all}
.fmt-book .gs-app-card li::before{content:counter(s);position:absolute;left:0;top:.5mm;width:4.4mm;height:4.4mm;border-radius:50%;background:var(--ink);color:var(--bg);font-size:7pt;font-weight:700;display:flex;align-items:center;justify-content:center}

/* 4p 뒷표지 */
.fmt-book .gs-story{font-size:10.5pt;line-height:1.85;margin:0 0 7mm;word-break:keep-all;opacity:.9}
.fmt-book .gs-local{display:grid;grid-template-columns:88mm 1fr;gap:6mm;align-items:center;margin-bottom:8mm}
.fmt-book .gs-map{position:relative;background:var(--paper);border-radius:4mm;padding:3mm}
.fmt-book .gs-map-art{width:100%;height:auto;aspect-ratio:300/140;display:block;color:var(--ink)}
.fmt-book .gs-map-pin{position:absolute;transform:translate(-50%,-50%);width:7mm;height:7mm;border-radius:50%;background:var(--ink);color:var(--bg);font-size:9pt;font-weight:800;display:flex;align-items:center;justify-content:center}
.fmt-book .gs-map-home{position:absolute;transform:translate(-50%,-50%);width:8.5mm;height:8.5mm;border-radius:50%;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center}
.fmt-book .gs-spots{list-style:none;margin:0;padding:0;counter-reset:sp;display:grid;gap:3.5mm}
.fmt-book .gs-spots li{counter-increment:sp;position:relative;padding-left:9mm}
.fmt-book .gs-spots li::before{content:counter(sp);position:absolute;left:0;top:0;width:6.3mm;height:6.3mm;border-radius:50%;border:1.5px solid var(--ink);font-size:8.5pt;font-weight:800;display:flex;align-items:center;justify-content:center}
.fmt-book .gs-spots b{display:block;font-size:11pt;margin-bottom:.8mm}
.fmt-book .gs-spots span{display:block;font-size:9pt;line-height:1.55;opacity:.85;word-break:keep-all}
.fmt-book .gs-amen{list-style:none;margin:0 0 8mm;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.fmt-book .gs-amen li{display:flex;gap:3mm;align-items:center;background:var(--paper);border-radius:3.5mm;padding:3.5mm 4mm}
.fmt-book .gs-amen-ico{flex:0 0 auto;display:flex}
.fmt-book .gs-amen b{display:block;font-size:10.5pt}
.fmt-book .gs-amen span{display:block;font-size:9pt;opacity:.85;margin-top:.5mm}
.fmt-book .gs-missing{color:#c2410c;font-weight:700;opacity:1!important}
.fmt-book .gs-concierge{display:flex;gap:6mm;align-items:center;border:1.8px solid var(--ink);border-radius:5mm;padding:5mm 6mm}
.fmt-book .gs-c-title{display:block;font-family:"Gowun Batang",serif;font-size:15pt;margin:1.5mm 0 1.5mm}
.fmt-book .gs-concierge p{font-size:9.5pt;line-height:1.6;margin:0 0 2.5mm;opacity:.85;word-break:keep-all}
.fmt-book .gs-langs{display:flex;gap:2mm;margin-bottom:2.5mm}
.fmt-book .gs-langs span{border:1.4px solid var(--ink);border-radius:99px;padding:.8mm 3mm;font-size:8.5pt;font-weight:700}
.fmt-book .gs-qr-empty{flex:0 0 36mm;height:36mm;border:1.5px dashed var(--ink);border-radius:3mm;display:flex;align-items:center;justify-content:center;text-align:center;font-size:8pt;line-height:1.5;opacity:.7}
.fmt-book .gs-back-foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;font-size:9pt;font-weight:700}
.fmt-book .gs-back-foot>div{display:flex;flex-direction:column;gap:1.5mm}
.fmt-book .gs-ig{display:flex;align-items:center;gap:1.5mm}

/* ===== 리플렛 시트 ===== */
.gs-sheet.fmt-tri{position:absolute;left:0;top:0;transform-origin:0 0;background:var(--bg);color:var(--ink);box-shadow:0 12px 40px #0002;font-family:Pretendard,"Apple SD Gothic Neo",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;overflow:hidden}
.fmt-tri .gs-trim{position:relative;width:297mm;height:210mm;display:flex}
.fmt-tri .gs-trimline{position:absolute;inset:0;outline:1px dashed rgba(0,0,0,.35);pointer-events:none}
.fmt-tri .gs-fold{position:absolute;top:0;bottom:0;width:0;border-left:1px dashed var(--line);pointer-events:none}
.fmt-tri .gs-panel{position:relative;flex:0 0 auto;height:210mm;padding:11mm 8.5mm 9mm;overflow:hidden;display:flex;flex-direction:column}
.fmt-tri .gs-panel.over{box-shadow:inset 0 -6px 0 #e5533d99}
.fmt-tri .gs-panel-tag{position:absolute;top:2.5mm;left:50%;transform:translateX(-50%);font-size:7pt;background:#1d1d1bcc;color:#fff;border-radius:99px;padding:.6mm 2.5mm;white-space:nowrap;font-family:Pretendard,sans-serif}
.fmt-tri .gs-kicker{font-family:"Gaegu",cursive;font-size:14pt;line-height:1;color:var(--accent);font-weight:700}
.fmt-tri .gs-h3{font-family:"Gowun Batang",serif;font-size:16pt;line-height:1.25;margin:2mm 0 4mm;font-weight:700;letter-spacing:-.01em}
.fmt-tri .gs-h4{font-family:"Gaegu",cursive;font-size:13pt;color:var(--accent);margin:1mm 0 2mm;font-weight:700}
.fmt-tri .gs-hand-sm{font-family:"Gaegu",cursive;font-size:11pt;font-weight:700}

/* 앞면 1단: 표지 */
.fmt-tri .po-cover{padding-top:16mm;text-align:center;align-items:center}
.fmt-tri .gs-title{font-family:"Gowun Batang",serif;font-size:32pt;line-height:1.05;margin:3mm 0 1.5mm;letter-spacing:-.02em;font-weight:700}
.fmt-tri .gs-sub{font-size:7.5pt;letter-spacing:.34em;font-weight:700;opacity:.75}
.fmt-tri .gs-hero{width:100%;height:auto;margin:16mm 0 8mm;color:var(--ink)}
.fmt-tri .gs-tagline{font-family:"Gowun Batang",serif;font-size:11.5pt;margin:0;font-weight:700;word-break:keep-all}
.fmt-tri .gs-cover-foot{margin-top:auto;width:100%;display:flex;justify-content:space-between;align-items:flex-end;font-size:7pt;letter-spacing:.3em;font-weight:700}
.fmt-tri .gs-cover-foot .gs-hand-sm{letter-spacing:0;color:var(--accent);font-size:12pt}

/* 앞면 2단: 로컬 & 스토리 */
.fmt-tri .gs-story{font-size:8.6pt;line-height:1.75;margin:0 0 4mm;word-break:keep-all;opacity:.9}
.fmt-tri .gs-map{position:relative;background:var(--paper);border-radius:3mm;padding:2mm;margin-bottom:4mm}
.fmt-tri .gs-map-art{width:100%;height:auto;display:block;color:var(--ink)}
.fmt-tri .gs-map-pin{position:absolute;transform:translate(-50%,-50%);width:6mm;height:6mm;border-radius:50%;background:var(--ink);color:var(--bg);font-size:8pt;font-weight:800;display:flex;align-items:center;justify-content:center}
.fmt-tri .gs-map-home{position:absolute;transform:translate(-50%,-50%);width:7mm;height:7mm;border-radius:50%;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center}
.fmt-tri .gs-spots{list-style:none;margin:0;padding:0;counter-reset:sp;display:grid;gap:2.6mm}
.fmt-tri .gs-spots li{counter-increment:sp;position:relative;padding-left:8mm}
.fmt-tri .gs-spots li::before{content:counter(sp);position:absolute;left:0;top:.2mm;width:5.5mm;height:5.5mm;border-radius:50%;border:1.4px solid var(--ink);font-size:7.5pt;font-weight:800;display:flex;align-items:center;justify-content:center}
.fmt-tri .gs-spots b{display:block;font-size:9.5pt;margin-bottom:.6mm}
.fmt-tri .gs-spots span{display:block;font-size:8pt;line-height:1.55;opacity:.85;word-break:keep-all}

/* 앞면 3단: AI 컨시어지 */
.fmt-tri .gs-langs{display:flex;gap:1.5mm;margin:-1mm 0 4mm}
.fmt-tri .gs-langs span{border:1.3px solid var(--ink);border-radius:99px;padding:.6mm 2.6mm;font-size:7.5pt;font-weight:700}
.fmt-tri .gs-concierge-qr{display:flex;gap:3.5mm;align-items:center;background:var(--paper);border-radius:3mm;padding:3mm;margin-bottom:4mm}
.fmt-tri .gs-concierge-qr b{display:block;font-size:9.5pt;margin-bottom:1mm}
.fmt-tri .gs-concierge-qr p{font-size:7.8pt;line-height:1.5;margin:0 0 1.5mm;opacity:.85;word-break:keep-all}
.fmt-tri .gs-qr{flex:0 0 auto;border-radius:1.2mm;display:block}
.fmt-tri .gs-qr-empty{flex:0 0 30mm;height:30mm;border:1.4px dashed var(--ink);border-radius:2mm;display:flex;align-items:center;justify-content:center;text-align:center;font-size:7pt;line-height:1.5;opacity:.7}
.fmt-tri .gs-wifi-card{border:1.6px solid var(--ink);border-radius:3mm;padding:3mm}
.fmt-tri .gs-wifi-head{display:flex;align-items:center;gap:1.5mm;font-weight:800;font-size:9pt;margin-bottom:2mm}
.fmt-tri .gs-wifi-body{display:flex;gap:3mm;align-items:center;margin-bottom:1.5mm}
.fmt-tri .gs-wifi-body dl{margin:0}
.fmt-tri .gs-wifi-body dt{font-size:6.3pt;letter-spacing:.2em;font-weight:800;opacity:.65}
.fmt-tri .gs-wifi-body dd{margin:0 0 1.8mm;font-size:10.5pt;font-weight:700}
.fmt-tri .gs-wifi-body dd.pw{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11pt;letter-spacing:.04em}
.fmt-tri .gs-back-foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:8pt;font-weight:700}
.fmt-tri .gs-ig,.fmt-tri .gs-bt{display:flex;align-items:center;gap:1.3mm}

/* 뒷면 1단: Welcome */
.fmt-tri .gs-welcome{font-size:8.8pt;line-height:1.75;margin:0 0 5mm;word-break:keep-all;opacity:.9}
.fmt-tri .gs-times{display:grid;grid-template-columns:1fr 1fr;border:1.6px solid var(--ink);border-radius:3mm;margin-bottom:5mm;overflow:hidden}
.fmt-tri .gs-times div{padding:2.4mm 3mm}
.fmt-tri .gs-times div+div{border-left:1.6px solid var(--ink)}
.fmt-tri .gs-times span{display:block;font-size:6.5pt;letter-spacing:.18em;font-weight:700;opacity:.7}
.fmt-tri .gs-times b{font-family:"Gowun Batang",serif;font-size:18pt;line-height:1.15}
.fmt-tri .gs-amen{list-style:none;margin:0;padding:0;display:grid;gap:2.2mm}
.fmt-tri .gs-amen li{display:flex;gap:2.5mm;align-items:center;background:var(--paper);border-radius:2.5mm;padding:2.2mm 2.6mm}
.fmt-tri .gs-amen-ico{flex:0 0 auto;display:flex}
.fmt-tri .gs-amen b{display:block;font-size:9pt}
.fmt-tri .gs-amen span{display:block;font-size:8pt;opacity:.85;margin-top:.4mm}
.fmt-tri .gs-missing{color:#c2410c;font-weight:700;opacity:1!important}
.fmt-tri .gs-welcome-foot{margin-top:auto}
.fmt-tri .gs-mini-wifi{display:flex;align-items:center;gap:1.8mm;font-size:8pt}
.fmt-tri .gs-mini-wifi span{font-family:ui-monospace,Menlo,Consolas,monospace;opacity:.8}
.fmt-tri .gs-welcome-foot small{display:block;font-size:7.5pt;opacity:.7;margin-top:1.5mm}

/* 뒷면 2단: House Rules */
.fmt-tri .gs-rules{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2.4mm}
.fmt-tri .gs-rules li{display:flex;gap:2.5mm;align-items:center;padding-bottom:2.4mm;border-bottom:1px dashed var(--line)}
.fmt-tri .gs-rules li:last-child{border-bottom:0}
.fmt-tri .gs-rule-art{flex:0 0 31mm;width:31mm;height:21.5mm;color:var(--ink)}
.fmt-tri .gs-visual-icon{flex:0 0 31mm;height:21.5mm;display:flex;align-items:center;justify-content:center}
.fmt-tri .gs-rules b{font-size:9.6pt;display:block;margin-bottom:.8mm;word-break:keep-all}
.fmt-tri .gs-rules p{font-size:7.7pt;line-height:1.5;margin:0;opacity:.85;word-break:keep-all}

/* 뒷면 3단: How-To */
.fmt-tri .gs-howto{display:flex;flex-direction:column;gap:2.4mm}
.fmt-tri .gs-app-card{background:var(--paper);border-radius:3mm;padding:2.2mm 3mm 2.4mm}
.fmt-tri .gs-app-top{display:flex;align-items:center;gap:2mm;margin-bottom:1mm}
.fmt-tri .gs-app-art{flex:0 0 27mm;width:27mm;height:17.8mm;color:var(--ink)}
.fmt-tri .gs-app-top .gs-visual-icon{flex:0 0 27mm;height:17.8mm}
.fmt-tri .gs-app-top b{font-size:9.4pt;line-height:1.3;word-break:keep-all}
.fmt-tri .gs-app-card ol{margin:0;padding:0;list-style:none;counter-reset:s}
.fmt-tri .gs-app-card li{counter-increment:s;position:relative;padding-left:5mm;font-size:7.3pt;line-height:1.45;margin:.5mm 0;word-break:keep-all}
.fmt-tri .gs-app-card li::before{content:counter(s);position:absolute;left:0;top:.3mm;width:3.6mm;height:3.6mm;border-radius:50%;background:var(--ink);color:var(--bg);font-size:5.8pt;font-weight:700;display:flex;align-items:center;justify-content:center}

/* ===== 일러스트 없음: 타이포·번호·구분선 ===== */
.gs-num{display:none}
.gs-cover-mark{display:none}
.art-none .gs-artsvg,.art-none .gs-visual-icon,.art-none .gs-map,.art-none .gs-m-hero{display:none!important}
.art-none .gs-num{display:block;font-family:"Gowun Batang",serif;font-weight:700;color:var(--accent);line-height:1}
.art-none .gs-cover-mark{display:flex;align-items:center;gap:4mm;width:100%;margin:auto 0;font-size:8pt;letter-spacing:.4em;font-weight:800;opacity:.75}
.art-none .gs-cover-mark i{flex:1;border-top:1.2px solid var(--ink)}
.fmt-book.art-none .gs-num{font-size:30pt;align-self:flex-start;padding-bottom:3mm;margin-bottom:3mm;border-bottom:1.2px solid var(--ink);width:100%;text-align:left}
.fmt-book.art-none .gs-rule-card{align-items:flex-start;text-align:left}
.fmt-book.art-none .gs-local{grid-template-columns:1fr}
.fmt-tri.art-none .gs-rules li .gs-num{font-size:17pt;flex:0 0 11mm;padding-top:.5mm}
.fmt-tri.art-none .gs-rules li{border-bottom:1px solid var(--line);padding-bottom:2.5mm}
.fmt-tri.art-none .gs-app-top .gs-num{font-size:15pt}
.fmt-tri.art-none .gs-app-top{border-bottom:1px solid var(--line);padding-bottom:1.5mm}

/* ===== 모바일 ===== */
.gs-mobile-area{display:flex;flex-direction:column;align-items:center;padding-top:4px}
.gs-mobile-note{font-size:12px;color:var(--ui-soft);margin-top:12px}
.gs-phone{position:relative;width:370px;height:760px;border:10px solid #1b1b1a;border-radius:44px;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px #0003}
.gs-phone-top{display:flex;justify-content:space-between;align-items:flex-start;padding:26px 18px 12px}
.gs-m-kicker{font-size:10px;letter-spacing:.26em;font-weight:700;opacity:.7}
.gs-m-title{font-family:"Gowun Batang",serif;font-size:24px;font-weight:700;letter-spacing:-.02em}
.gs-lang{border:1.5px solid var(--ink);background:transparent;color:var(--ink);border-radius:999px;padding:5px 8px;font-size:12px;font-weight:600}
.gs-phone-body{flex:1;overflow-y:auto;min-height:0}
.gs-m-guide{padding:0 16px 20px}
.gs-m-hero{width:100%;height:auto;color:var(--ink)}
.gs-m-tagline{font-family:"Gowun Batang",serif;font-weight:700;font-size:16px;margin:6px 0 4px}
.gs-m-welcome{font-size:13px;line-height:1.65;opacity:.85;margin:0 0 8px;word-break:keep-all}
.gs-m-times{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
.gs-m-times div,.gs-m-card,.gs-m-rule,.gs-m-acc{background:var(--paper);border-radius:14px}
.gs-m-times div{padding:10px 12px}
.gs-m-times span,.gs-m-card span{display:block;font-size:11px;opacity:.7}
.gs-m-times b{font-family:"Gowun Batang",serif;font-size:22px}
.gs-m-card{display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:8px}
.gs-m-card .grow{flex:1;min-width:0}
.gs-m-card b{display:block;font-size:15px}
.gs-m-card em{display:block;font-style:normal;font-size:12px;opacity:.8;line-height:1.5}
.gs-m-num{flex:0 0 24px;height:24px;border-radius:50%;background:var(--ink);color:var(--bg)!important;opacity:1!important;font-size:12px!important;font-weight:800;display:flex!important;align-items:center;justify-content:center}
.gs-m-guide h4{font-family:"Gaegu",cursive;font-size:20px;color:var(--accent);margin:18px 0 8px}
.gs-m-rule{display:flex;gap:10px;padding:10px 12px;margin-bottom:8px;align-items:center}
.gs-m-rule-art{flex:0 0 84px;width:84px;height:58px;color:var(--ink)}
.gs-m-rule .gs-visual-icon{flex:0 0 84px;height:58px}
.gs-m-rule b{font-size:14px}
.gs-m-rule p{margin:3px 0 0;font-size:12.5px;line-height:1.5;opacity:.85}
.gs-m-acc{margin-bottom:8px;overflow:hidden}
.gs-m-acc button{width:100%;display:flex;align-items:center;gap:10px;padding:8px 12px;background:none;border:0;color:var(--ink);text-align:left}
.gs-m-app-art{flex:0 0 54px;width:54px;height:36px;color:var(--ink)}
.gs-m-acc .gs-visual-icon{flex:0 0 54px;height:36px}
.gs-m-acc button b{flex:1;font-size:14px}
.gs-m-acc button span{font-size:18px}
.gs-m-acc ol{margin:0;padding:0 14px 12px 34px;font-size:13px;line-height:1.6}
.gs-m-ig{display:flex;align-items:center;gap:10px;padding:12px;margin-top:18px;border:1.5px solid var(--ink);border-radius:14px;color:var(--ink);text-decoration:none}
.gs-m-ig .grow{flex:1}
.gs-m-ig span{display:block;font-size:11px;opacity:.7}
.gs-m-ig b{font-size:15px}
.gs-m-signoff{font-family:"Gaegu",cursive;font-size:19px;color:var(--accent);text-align:center;margin:18px 0 0}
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
.gs-m-wifi code{display:block;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:17px;font-weight:700;letter-spacing:.04em;margin-top:1px}
.gs-m-wifi .grow>span+b{margin-bottom:6px}
.gs-toast{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);background:var(--ink);color:var(--bg);font-size:13px;font-weight:700;padding:9px 16px;border-radius:999px;box-shadow:0 8px 20px #0003;white-space:nowrap;animation:gs-pop .18s ease-out}
@keyframes gs-pop{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}
.gs-phone-nav{display:grid;grid-template-columns:1fr 1fr;border-top:1.5px solid var(--line);flex:0 0 auto}
.gs-phone-nav button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0 12px;background:none;border:0;color:var(--ink);opacity:.45;font-size:11px;font-weight:600}
.gs-phone-nav button.on{opacity:1}


/* ===== 에디토리얼 반응형 뷰 (아이패드·모바일) ===== */
.gs-app.ed-guest{grid-template-columns:1fr}
.gs-app.ed-guest .gs-form{display:none}
.gs-caution{margin:1.5mm 0 0;font-size:8pt;font-weight:700;color:#b4472f;word-break:keep-all}
.gs-m-caution{margin:4px 0 0;font-size:12.5px;font-weight:600;color:#b4472f}
.fmt-tri .gs-rules.many li{padding-bottom:1.6mm;margin-bottom:1.6mm}
.fmt-tri .gs-rules.many .gs-rule-art{width:22mm;height:15mm;flex-basis:22mm}
.fmt-book .gs-rule-grid.many{gap:3.5mm}
.fmt-book .gs-rule-grid.many .gs-rule-card{padding:3.5mm 4.5mm}
.fmt-book .gs-rule-grid.many .gs-rule-art{width:44mm;height:28mm}
.fmt-book .gs-rule-grid.many .gs-rule-card b{margin:1.5mm 0 1mm}
.ed-area{--e-bg:#F8F6F1;--e-ink:#1E1E1E;--e-soft:#6d6a63;--e-line:#dcd8ce;--e-tag:#F2DC79;position:relative}
.ed-devbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.ed-devbar .gs-seg{min-width:320px}
.ed-devbar .gs-seg small{opacity:.6;font-weight:500;margin-left:3px}
.ed-devnote{font-size:12.5px;color:var(--ui-soft)}
.ed-stage{display:flex;justify-content:center;padding:4px 0 70px}
.ed-frame{position:relative;height:calc(100vh - 190px);min-height:560px;max-height:1100px;background:var(--e-bg);color:var(--e-ink);border:1px solid #d6d2c8;border-radius:14px;overflow:auto;overflow-x:hidden;box-shadow:0 18px 50px -20px #0004;transition:width .25s ease}
.ed-frame.dev-mobile{border-radius:34px;border:9px solid #1d1d1b;max-height:844px}
.ed-frame.dev-ipad{border-radius:22px;border:12px solid #1d1d1b;max-height:1100px}
.ed{container-type:inline-size;min-height:100%;font-family:Pretendard,"Apple SD Gothic Neo",sans-serif;font-size:15px;line-height:1.65;word-break:keep-all;overflow-wrap:anywhere}
.ed *{box-sizing:border-box}
.ed button{font-family:inherit;color:inherit;cursor:pointer}
.ed-head{position:sticky;top:0;z-index:3;background:color-mix(in srgb,var(--e-bg) 94%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--e-ink);padding:14px 18px 0;display:grid;grid-template-columns:1fr;gap:10px}
.ed-brand{display:flex;flex-direction:column;line-height:1.15}
.ed-brand-en{font-family:"Cormorant Garamond","Gowun Batang",serif;font-size:13px;letter-spacing:.28em;color:var(--e-soft)}
.ed-brand b{font-family:"Gowun Batang",serif;font-size:21px;font-weight:700}
.ed-head-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ed-langs{display:flex;border:1px solid var(--e-ink);border-radius:99px;overflow:hidden}
.ed-langs button{border:0;background:transparent;padding:5px 9px;font-size:12.5px}
.ed-langs button.on{background:var(--e-ink);color:var(--e-bg)}
.ed-wifi{display:flex;align-items:center;gap:6px;border:1px solid var(--e-ink);background:transparent;border-radius:99px;padding:5px 12px;font-size:12.5px;min-width:0}
.ed-wifi span{font-weight:700;white-space:nowrap;display:none}
.ed-wifi em{font-style:normal;color:var(--e-soft);white-space:nowrap}
.ed-badge{background:var(--e-tag);border-radius:99px;padding:5px 12px;font-size:12.5px;font-weight:700;white-space:nowrap}
.ed-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:2px -18px 0;border-top:1px solid var(--e-line)}
.ed-tabs button{border:0;border-right:1px solid var(--e-line);background:transparent;padding:9px 4px 10px;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:11.5px;line-height:1.25;text-align:center;color:var(--e-soft)}
.ed-tabs button:last-child{border-right:0}
.ed-tabs button i{font-style:normal;font-family:"Cormorant Garamond",serif;font-size:15px;font-weight:600}
.ed-tabs button.on{color:var(--e-ink);box-shadow:inset 0 -3px 0 var(--e-ink)}
.ed-body{padding:26px 18px 60px}
.ed-sec{max-width:1080px;margin:0 auto}
.ed-hero{padding-bottom:22px;border-bottom:1px solid var(--e-ink);margin-bottom:22px}
.ed-kicker{display:inline-block;background:var(--e-tag);padding:2px 9px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;font-weight:700}
.ed-display{font-family:"Cormorant Garamond","Gowun Batang",serif;font-weight:500;font-size:40px;line-height:1.02;letter-spacing:-.01em;margin:12px 0 10px}
.ed-tagline{font-family:"Gowun Batang",serif;font-size:17px;font-weight:700;margin:0 0 8px}
.ed-lead{margin:0;color:#3c3a36;max-width:60ch}
.ed-facts{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--e-line);border-left:1px solid var(--e-line);margin-bottom:34px}
.ed-facts>div{border-right:1px solid var(--e-line);border-bottom:1px solid var(--e-line);padding:12px 14px;min-width:0}
.ed-facts>div.wide{grid-column:1/-1}
.ed-facts span{display:block;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--e-soft)}
.ed-facts b{display:block;font-family:"Cormorant Garamond","Gowun Batang",serif;font-size:26px;font-weight:600;line-height:1.2}
.ed-pw{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:4px}
.ed-pw code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:16px;letter-spacing:.05em}
.ed-pw button{display:flex;align-items:center;gap:5px;border:1px solid var(--e-ink);background:transparent;border-radius:99px;padding:4px 11px;font-size:12.5px}
.ed-sec-head{display:flex;flex-direction:column;gap:2px;border-bottom:1px solid var(--e-ink);padding-bottom:10px;margin-bottom:4px}
.ed-sec-head h2{font-family:"Cormorant Garamond","Gowun Batang",serif;font-weight:500;font-size:32px;line-height:1.1;margin:0}
.ed-sec-head span{font-size:13.5px;color:var(--e-soft)}
.ed-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr}
.ed-num{font-style:normal;font-family:"Cormorant Garamond",serif;font-size:22px;font-weight:600;line-height:1;color:var(--e-ink)}
.ed-amen li,.ed-rules li{display:grid;grid-template-columns:40px 1fr;column-gap:12px;row-gap:3px;padding:16px 0;border-bottom:1px solid var(--e-line);align-items:start}
.ed-amen li svg{grid-column:2;grid-row:1;justify-self:end;color:var(--e-soft)}
.ed-amen li .ed-num,.ed-rules li .ed-num{grid-row:1/span 2}
.ed-amen li b,.ed-rules li b{grid-column:2;grid-row:1;font-size:16px;padding-right:30px}
.ed-amen li p,.ed-rules li p{grid-column:2;margin:0;color:#3c3a36;font-size:14.5px}
.ed-rules li b{padding-right:0}
.ed-host{display:grid;grid-template-columns:auto 1fr;column-gap:12px;align-items:center;margin-top:24px;padding:16px;border:1px solid var(--e-ink)}
.ed-host span{display:block;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--e-soft)}
.ed-host a{font-family:"Cormorant Garamond","Gowun Batang",serif;font-size:24px;font-weight:600;color:var(--e-ink);text-decoration:none}
.ed-host p{grid-column:1/-1;margin:8px 0 0;font-size:13.5px;color:var(--e-soft)}
.ed-apps article{padding:20px 0 22px;border-bottom:1px solid var(--e-line);min-width:0}
.ed-apps header{display:flex;align-items:baseline;gap:10px;margin-bottom:10px}
.ed-apps h3{font-size:17px;margin:0}
.ed-apps ol{margin:0;padding:0;list-style:none;counter-reset:st}
.ed-apps li{counter-increment:st;position:relative;padding:5px 0 5px 30px;font-size:14.5px;border-top:1px dashed var(--e-line)}
.ed-apps li:first-child{border-top:0}
.ed-apps li::before{content:counter(st);position:absolute;left:0;top:7px;width:20px;height:20px;border:1px solid var(--e-ink);border-radius:50%;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center}
.ed-caution{margin-top:12px;border:1px solid var(--e-ink);padding:10px 12px;display:flex;gap:10px;align-items:flex-start}
.ed-caution span{background:var(--e-tag);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;padding:2px 7px;flex:0 0 auto}
.ed-caution p{margin:0;font-size:14px;font-weight:600}
.ed-chat .ed-log{display:flex;flex-direction:column;gap:10px;padding:18px 0}
.ed-msg{max-width:88%;padding:11px 14px;font-size:14.5px;border:1px solid var(--e-line);background:#fff}
.ed-msg.user{align-self:flex-end;background:var(--e-ink);color:var(--e-bg);border-color:var(--e-ink)}
.ed-msg.err{border-color:#b4472f}
.ed-msg p{margin:0 0 4px}
.ed-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.ed-chips button{border:1px solid var(--e-ink);background:transparent;border-radius:99px;padding:6px 12px;font-size:13px}
.ed-chips button:hover{background:var(--e-tag)}
.ed-input{position:sticky;bottom:0;display:flex;gap:8px;background:var(--e-bg);padding:8px 0}
.ed-input input{flex:1;min-width:0;border:1px solid var(--e-ink);background:#fff;border-radius:0;padding:11px 12px;font-size:15px}
.ed-input button{border:0;background:var(--e-ink);color:var(--e-bg);padding:0 18px;font-weight:700}
.ed-input button:disabled{opacity:.4}
.ed-toast{position:sticky;bottom:18px;margin:0 auto;width:max-content;max-width:90%;background:var(--e-ink);color:var(--e-bg);padding:8px 14px;border-radius:99px;font-size:13px;z-index:4}
.ed-lock{position:fixed;right:22px;bottom:22px;z-index:20;display:flex;align-items:center;gap:6px;border:1px solid #1E1E1E;background:#F8F6F1;color:#1E1E1E;border-radius:99px;padding:9px 14px;font-size:13px;font-weight:700;box-shadow:0 8px 20px -8px #0005}
.ed-lock.on{background:#1E1E1E;color:#F8F6F1}

/* iPad (컨테이너 600px 이상): 헤더 한 줄, 카드 2열 */
@container (min-width:600px){
  .ed-head{grid-template-columns:auto 1fr;padding:16px 28px 0;align-items:center}
  .ed-head-tools{justify-content:flex-end}
  .ed-wifi span{display:inline}
  .ed-tabs{grid-column:1/-1;margin:2px -28px 0}
  .ed-tabs button{flex-direction:row;justify-content:center;gap:8px;font-size:13px;padding:12px 6px}
  .ed-body{padding:36px 32px 70px}
  .ed-display{font-size:58px}
  .ed-facts{grid-template-columns:repeat(4,minmax(0,1fr))}
  .ed-facts>div.wide{grid-column:span 2}
  .ed-sec-head{flex-direction:row;align-items:baseline;justify-content:space-between;gap:16px}
  .ed-sec-head h2{font-size:38px}
  .ed-grid.ed-amen,.ed-grid.ed-rules,.ed-grid.ed-apps{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:32px}
  .ed-amen li,.ed-rules li{padding:20px 0}
  .ed-host{grid-template-columns:auto auto 1fr}
  .ed-host p{grid-column:auto;margin:0;text-align:right}
}
/* Desktop (컨테이너 1100px 이상): 여백 더 넓게, 비품 4열 */
@container (min-width:1100px){
  .ed-body{padding:48px 56px 80px}
  .ed-display{font-size:72px}
  .ed-grid.ed-amen{grid-template-columns:repeat(4,minmax(0,1fr))}
  .ed-amen li{grid-template-columns:1fr;border-bottom:0;border-top:1px solid var(--e-line);padding-top:16px}
  .ed-amen li .ed-num{grid-row:auto}
  .ed-amen li svg,.ed-amen li b,.ed-amen li p{grid-column:1;grid-row:auto;justify-self:start}
  .ed-amen li b{padding-right:0}
}
/* 실제 아이패드·폰에서 열었을 때 */
@media (max-width:1024px){.ed-frame{height:auto;min-height:0;max-height:none;border-width:1px!important;border-radius:12px!important}.ed-lock{right:14px;bottom:14px}}
@media (max-width:600px){.gs-preview{padding:12px 10px 30px}.ed-devbar .gs-seg{min-width:0;width:100%}.ed-frame{border-radius:0!important;border-left:0!important;border-right:0!important}}
/* 인쇄 선택 · 분리수거 */
.gs-printchk{display:flex;align-items:center;gap:3px;font-size:11.5px;color:var(--ui-soft);white-space:nowrap;cursor:pointer}
.gs-printchk input{margin:0}
.gs-waste ul{list-style:none;margin:0;padding:0;display:grid}
.gs-waste li{display:flex;gap:3mm;align-items:flex-start;border-top:1px dashed var(--line)}
.gs-waste li:first-child{border-top:0}
.gs-waste-art{flex:0 0 auto;color:var(--ink)}
.gs-waste b{display:block}
.gs-waste em{display:block;font-style:normal;font-weight:700;opacity:.75}
.gs-waste span{display:block;opacity:.85;word-break:keep-all}
.gs-waste h4 small{font-family:Pretendard,sans-serif;font-size:.55em;color:var(--ink);opacity:.7;margin-left:1.5mm;font-weight:600}
.fmt-tri .gs-waste{margin-top:1mm}
.fmt-tri .gs-waste li{padding:2.6mm 0}
.fmt-tri .gs-waste-art{width:16mm;height:13.3mm}
.fmt-tri .gs-waste b{font-size:9.5pt}
.fmt-tri .gs-waste em,.fmt-tri .gs-waste span{font-size:8pt;line-height:1.5}
.fmt-book .gs-waste{background:var(--paper);border-radius:4mm;padding:4mm 5mm;margin-bottom:7mm}
.fmt-book .gs-waste ul{grid-template-columns:repeat(3,1fr);gap:4mm}
.fmt-book .gs-waste li{flex-direction:column;border-top:0;padding:0}
.fmt-book .gs-waste-art{width:24mm;height:20mm}
.fmt-book .gs-waste b{font-size:10.5pt}
.fmt-book .gs-waste em,.fmt-book .gs-waste span{font-size:8.6pt;line-height:1.55}
.art-none .gs-waste-art{display:none!important}
.ed-sub{margin-top:36px}
.ed-tag{display:inline-block;background:var(--e-tag);font-size:11.5px;font-weight:700;padding:1px 7px;margin-left:4px;vertical-align:middle}
/* ===== 진단 · 브랜드 키트 ===== */
.gs-app.gs-solo{grid-template-columns:1fr}
.gs-app.gs-solo .gs-form{display:none}
.dg-area{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:24px;max-width:1240px;margin:0 auto;padding:8px 4px 60px}
.dg-intro h1,.bk-panel h1{font-family:"Gowun Batang",serif;font-size:30px;margin:4px 0 8px;font-weight:700}
.dg-intro p{color:var(--ui-soft);font-size:14px;line-height:1.6;margin:0 0 18px;max-width:640px}
.dg-sec{background:#fff;border:1px solid var(--ui-line);border-radius:14px;margin-bottom:10px;overflow:hidden}
.dg-sec.open{border-color:#c9c3b4}
.dg-sec-head{display:flex;align-items:center;gap:14px;width:100%;border:0;background:transparent;padding:16px 18px;text-align:left}
.dg-sec-head .grow{flex:1;min-width:0}
.dg-sec-head b{display:block;font-size:16px}
.dg-sec-head small{color:var(--ui-soft);font-size:12.5px}
.dg-no{font-style:normal;font-family:"Cormorant Garamond",serif;font-size:22px;font-weight:700;color:#a39d8f;width:30px}
.dg-prog{font-size:12px;color:var(--ui-soft)}
.dg-score{font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:999px;white-space:nowrap}
.dg-score.none{background:#f0ede6;color:#9b968a}
.dg-score.low{background:#fbe1dc;color:#b23b2a}
.dg-score.mid{background:#fbefcf;color:#8a6410}
.dg-score.good{background:#e1efdc;color:#3f6b33}
.dg-chev{font-size:20px;color:var(--ui-soft);width:16px;text-align:center}
.dg-sec-body{padding:0 18px 18px 62px}
.dg-q{display:flex;align-items:center;gap:14px;padding:10px 0;border-top:1px dashed var(--ui-line)}
.dg-q p{flex:1;margin:0;font-size:14px;line-height:1.5}
.dg-opts{display:flex;gap:4px;flex:0 0 auto}
.dg-opts button{border:1px solid var(--ui-line);background:#faf9f6;border-radius:999px;padding:5px 12px;font-size:12.5px;color:var(--ui-soft)}
.dg-opts button.on{color:#fff;border-color:transparent}
.dg-opts button.on.v2{background:#4d7a40}.dg-opts button.on.v1{background:#c08a1a}.dg-opts button.on.v0{background:#c4513f}
.dg-def{background:#f7f4ec;border-radius:12px;padding:14px;margin-top:10px;display:grid;gap:10px}
.dg-def h4{margin:0;font-size:14px}.dg-def h4 small{font-weight:500;color:var(--ui-soft);margin-left:6px;font-size:12px}
.dg-def label,.bk-panel label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--ui-soft)}
.dg-def input,.dg-def textarea,.bk-panel input,.bk-panel select{padding:8px 10px;border:1px solid var(--ui-line);border-radius:8px;background:#fff;font-size:13.5px;line-height:1.45;width:100%}
.dg-def-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.dg-tool{margin-top:12px;border:0;background:#1d1d1b;color:#fff;border-radius:999px;padding:9px 16px;font-size:13px;font-weight:600}
.dg-tool.small{margin-top:8px;padding:6px 12px;font-size:12px}
.dg-soon{display:inline-block;margin-top:12px;font-size:12px;color:#9b968a;background:#f0ede6;border-radius:999px;padding:5px 11px}
.dg-side{position:sticky;top:0;align-self:start;display:grid;gap:12px}
.dg-card{background:#fff;border:1px solid var(--ui-line);border-radius:14px;padding:16px}
.dg-card h3{margin:0 0 10px;font-size:16px}
.dg-total{display:flex;align-items:baseline;gap:10px}
.dg-total span{font-size:13px;color:var(--ui-soft)}
.dg-total b{font-family:"Cormorant Garamond",serif;font-size:40px;line-height:1}
.dg-total b small{font-size:18px;color:var(--ui-soft)}
.dg-total em{margin-left:auto;font-style:normal;font-size:12px;color:var(--ui-soft)}
.dg-radar{width:100%;height:auto;display:block}
.dg-note{font-size:12.5px;line-height:1.55;background:#fbefcf;border-radius:10px;padding:9px 11px;margin:0 0 10px}
.dg-empty{font-size:13px;color:var(--ui-soft);margin:0}
.dg-todo{margin:0;padding:0;list-style:none;display:grid;gap:12px}
.dg-todo>li{border-top:1px solid var(--ui-line);padding-top:10px}
.dg-todo-head{display:flex;justify-content:space-between;font-size:14px}
.dg-todo-head span{font-size:12px;color:#b23b2a;font-weight:700}
.dg-todo ul{margin:6px 0 0;padding-left:18px;font-size:12.5px;line-height:1.55;color:#3d3c38}
.bk-area{display:grid;grid-template-columns:380px minmax(0,1fr);gap:24px;max-width:1320px;margin:0 auto;padding:8px 4px 60px}
.bk-panel{background:#fff;border:1px solid var(--ui-line);border-radius:14px;padding:18px;align-self:start;display:grid;gap:10px}
.bk-panel h4{margin:10px 0 0;font-size:14px;border-top:1px solid var(--ui-line);padding-top:12px}
.bk-lead{margin:0;color:var(--ui-soft);font-size:13px;line-height:1.55}
.bk-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bk-colors{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bk-color{flex-direction:row!important;align-items:center;gap:8px!important;border:1px solid var(--ui-line);border-radius:10px;padding:6px 8px}
.bk-color input{width:34px!important;height:28px;padding:0!important;border:0!important;background:none!important}
.bk-color b{color:var(--ui);font-size:12.5px}.bk-color code{margin-left:auto;font-size:11px}
.bk-logos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.bk-logo-img{display:block;object-fit:contain}
.bk-logo-up{position:relative;border:1px dashed var(--ui-line)!important;background:#faf9f6;border-radius:12px;padding:8px;display:flex!important;flex-direction:column;align-items:center!important;justify-content:center;gap:2px!important;cursor:pointer;color:var(--ui)!important;text-align:center}
.bk-logo-up:hover{border-color:#1d1d1b!important}
.bk-logo-up b{font-size:22px;line-height:1}.bk-logo-up span{font-size:12px}.bk-logo-up small{font-size:10.5px;color:var(--ui-soft)}
.bk-logo-up input,.bk-logo-tools input{position:absolute;opacity:0;width:1px;height:1px}
.bk-logo-tools{display:flex;gap:6px;margin-top:6px}
.bk-logo-tools label{position:relative;cursor:pointer}
.gs-cover-logo{display:block;margin:0 auto 2.5mm}
.gs-cover-logo svg,.gs-cover-logo img,.gs-m-logo svg,.gs-m-logo img,.ed-logo svg,.ed-logo img{display:block;width:100%;height:100%;object-fit:contain}
.fmt-tri .gs-cover-logo{width:15mm;height:15mm}
.fmt-book .gs-cover-logo{width:24mm;height:24mm;margin-bottom:4mm}
.fmt-tri .gs-cover-top.has-logo + .gs-hero{margin-top:8mm}
.gs-m-brand{display:flex;align-items:center;gap:10px}
.gs-m-logo{flex:0 0 44px;width:44px;height:44px}
.ed-brandrow{display:flex;align-items:center;gap:10px}
.ed-logo{flex:0 0 42px;width:42px;height:42px}
.bk-logos button{border:1px solid var(--ui-line);background:#faf9f6;border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px}
.bk-logos button.on{border-color:#1d1d1b;box-shadow:0 0 0 1px #1d1d1b}
.bk-types{display:flex;flex-wrap:wrap;gap:6px}
.bk-types label{flex-direction:row!important;align-items:center;gap:4px!important;border:1px solid var(--ui-line);border-radius:999px;padding:5px 10px;color:var(--ui)!important;cursor:pointer}
.bk-types label.on{background:#1d1d1b;color:#fff!important;border-color:#1d1d1b}
.bk-types input{display:none}
.bk-check{flex-direction:row!important;align-items:center;gap:6px!important;color:var(--ui)!important}
.bk-check input{width:auto!important}
.bk-print{width:100%;justify-content:center}
.bk-preview{min-width:0}
.bk-hero{display:flex;gap:28px;align-items:center;border-radius:18px;padding:28px 32px}
.bk-hero h2{font-family:"Cormorant Garamond",serif;font-size:48px;margin:2px 0 6px;line-height:1}
.bk-k{font-size:12px;letter-spacing:.12em;font-weight:700;opacity:.75}
.bk-slogan{font-family:"Gowun Batang",serif;font-size:19px;margin:0 0 10px;line-height:1.5}
.bk-slogan em{font-family:"Cormorant Garamond",serif;font-size:18px}
.bk-one{font-size:13.5px;line-height:1.6;margin:0 0 12px;opacity:.85;max-width:520px}
.bk-words{display:flex;gap:6px;flex-wrap:wrap}
.bk-words span{border:1px solid;border-radius:999px;padding:3px 11px;font-size:12.5px;font-weight:600}
.bk-swatches{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0 20px}
.bk-swatches div{border-radius:12px;padding:14px 12px 10px;min-height:76px;display:flex;flex-direction:column;justify-content:flex-end;border:1px solid rgba(0,0,0,.06)}
.bk-swatches b{font-size:13px}.bk-swatches code{font-size:11.5px;opacity:.85}
.bk-sheet-title{font-size:16px;margin:0 0 10px}.bk-sheet-title small{font-weight:500;color:var(--ui-soft);font-size:12.5px;margin-left:6px}
.bk-sheetwrap{width:calc(210mm * .62);height:calc(297mm * .62);overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.12);background:#fff}
.bk-sheet{width:210mm;height:297mm;background:#fff;display:grid;align-content:start;justify-content:center;transform:scale(.62);transform-origin:0 0}
.bk-st{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2mm;text-align:center;border:0.6mm solid;padding:4mm;overflow:hidden;font-family:Pretendard,sans-serif;line-height:1.2}
.bk-st.cut::after{content:"";position:absolute;inset:-1.6mm;border:0.25mm dashed #b9b3a7;border-radius:inherit;pointer-events:none}
.bk-st.logo{padding:0;overflow:visible}
.bk-st b{font-weight:800}
.bk-st b.serif{font-family:"Cormorant Garamond",serif;font-style:italic;font-weight:700}
.bk-st b.ko{font-family:"Gowun Batang",serif;word-break:keep-all}
.bk-st em{font-style:normal;font-weight:600;opacity:.9}
.bk-st small{font-weight:700;letter-spacing:.08em;opacity:.75;text-transform:uppercase}
.bk-st .gs-qr{display:block}
.bk-heart{line-height:1}
.bk-st>*{position:relative;z-index:1}
.bk-st>.bk-deco{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
.bk-st.sty-vintage{border-style:double;border-width:1.3mm;padding:7mm}
.bk-st.sty-vintage b:not(.ko){font-family:"Cormorant Garamond",serif;font-style:normal;font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.bk-st.sty-vintage em{font-family:"Cormorant Garamond",serif;font-style:italic;font-weight:600}
.bk-st.sty-vintage small{font-family:"Cormorant Garamond",serif;letter-spacing:.22em}
.bk-st.sty-modern{border-color:transparent!important}
.bk-st.sty-modern b{font-weight:900;letter-spacing:-.01em}
.bk-st.sty-modern b.serif{font-family:Pretendard,sans-serif;font-style:normal}
.bk-st.sty-modern em{font-weight:500}
.bk-st.sty-modern.sq{align-items:flex-start;text-align:left;justify-content:flex-end;padding:6mm}
.bk-bar{display:block;position:absolute!important;top:10%;left:50%;width:18%;height:1.2mm;margin-left:-9%;border-radius:1mm}
.bk-st.sq .bk-bar{left:6mm;top:6mm;margin-left:0}
.bk-st.logo{padding:0!important}
.bk-st.shop:not(.sty-classic)::before{display:none}
.bk-looks{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.bk-looks button{display:flex;flex-direction:column;align-items:center;gap:2px;border:1px solid var(--ui-line);border-radius:12px;padding:8px 4px 7px;background:#fff;color:var(--ui);cursor:pointer}
.bk-looks button.on{border-color:#1d1d1b;box-shadow:inset 0 0 0 1px #1d1d1b}
.bk-looks b{font-size:13px}.bk-looks small{font-size:10.5px;color:var(--ui-soft);text-align:center;line-height:1.25}
.bk-look-mini{display:block;width:64px;height:64px;overflow:hidden}
.bk-look-mini>span{display:block;width:50mm;height:50mm;transform:scale(.3386);transform-origin:0 0}
.bk-ig{display:flex;align-items:center;justify-content:center}.bk-ig svg{width:100%;height:100%}
.bk-iglink{margin:-4px 0 2px;word-break:break-all}
.bk-st.shop::before{content:"";position:absolute;inset:2.2mm;border:0.5mm solid currentColor;border-radius:inherit;pointer-events:none}
.bk-st.shop:not(.logo){border-color:transparent!important}
.bk-out{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.bk-out button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;border:1px solid var(--ui-line);border-radius:12px;padding:9px 11px;background:#fff;color:var(--ui);cursor:pointer;text-align:left}
.bk-out button b{font-size:13.5px}.bk-out button span{font-size:11.5px;color:var(--ui-soft)}
.bk-out button.on{border-color:#1d1d1b;box-shadow:inset 0 0 0 1px #1d1d1b}
.bk-sheets.two{display:flex;gap:16px;flex-wrap:wrap}
.bk-cutline{display:block;border:0.25mm solid #EC008C;box-sizing:border-box}
.bk-cutsheet{position:relative}
.bk-cutnote{position:absolute;left:0;right:0;bottom:6mm;margin:0;text-align:center;font:600 8pt Pretendard,sans-serif;color:#EC008C}
.bk-sun{display:block;border:0.5mm solid;border-bottom:0.5mm solid;border-radius:50mm 50mm 0 0}
.bk-dot{display:block;width:2.4mm;height:2.4mm;border-radius:50%}
@media (max-width:1100px){.dg-area,.bk-area{grid-template-columns:1fr}.dg-side{position:static}.bk-hero{flex-direction:column;align-items:flex-start}}
@media print{
  .bk-area{display:none!important}
  .gs-app.print-sticker .gs-leaflet-area{display:none!important}
  .gs-app.print-sticker .bk-area{display:block!important;padding:0!important;margin:0!important;max-width:none!important}
  .gs-app.print-sticker .bk-preview{display:block!important}
  .gs-app.print-sticker .bk-sheetwrap{width:210mm!important;height:297mm!important;box-shadow:none!important;overflow:hidden!important}
  .gs-app.print-sticker .bk-sheet{transform:none!important}
  .gs-app.print-sticker .bk-sheets{display:block!important}
  .gs-app.print-shop .bk-sheetwrap{break-after:page;page-break-after:always}
  .gs-app.print-shop .bk-cutwrap{break-after:auto;page-break-after:auto}
  .bk-st,.bk-sheet{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
@media screen{.gs-screen-hidden,.gs-side-hidden{display:none}}
@media (max-width:1000px){.gs-app{grid-template-columns:1fr;height:auto}.gs-form{border-right:0;border-bottom:1px solid var(--ui-line)}.gs-preview{overflow:visible}}

/* ===== 인쇄: 앞면 1쪽 + 뒷면 1쪽 ===== */
@media print{
  html,body{margin:0!important;padding:0!important;background:#fff!important}
  .gs-no-print,.gs-screen-only{display:none!important}
  .gs-app{display:block!important;height:auto!important;background:none!important}
  .gs-preview{padding:0!important;overflow:visible!important}
  .gs-leaflet-area{display:block!important}
  .gs-stage-wrap,.gs-stage{width:auto!important;height:auto!important}
  .gs-sheet{display:block!important;position:relative!important;transform:none!important;box-shadow:none!important;break-after:page;page-break-after:always}
  .gs-sheet:last-child{break-after:auto;page-break-after:auto}
  .gs-panel.over{box-shadow:none}
}
`;
