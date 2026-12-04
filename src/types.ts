export type AgeGroup = "幼稚園" | "小一小二" | "小三小四" | "小五小六";

export type TaskType = "改掉壞習慣" | "培養好習慣" | "學習愛好" | "家事協助";
export type ReinforceMode = "連續" | "間歇";

export type QuizSubject = "國語" | "英語" | "數學" | "安全宣導" | "禮貌品格";

export interface Child {
  id: string;
  name: string;
  ageGroup: AgeGroup;
  avatar: string; // emoji or base64
  pointsCache: number; // cached total, derived from pointLedger
  redemptionWeekday?: number; // 0-6, 週日=0；固定兌獎日
  quizSubjects?: QuizSubject[]; // 家長勾選要出的科目，undefined = 全部
  quizDaily?: { date: string; usedQuestionIds: string[]; rounds: number }; // 當日去重與回合數
  createdAt: string;
}

export interface Task {
  id: string;
  childId: string;
  title: string;
  type: TaskType;
  points: number;
  reinforceMode: ReinforceMode;
  intermittentRate: number; // 0~1，間歇模式下給點機率，預設 0.6
  dailyLimit: number;
  active: boolean;
  createdAt: string;
}

export interface DeductionRule {
  id: string;
  childId: string;
  title: string; // 如「對長輩大聲頂嘴」
  points: number; // 正數，扣點時取負
  active: boolean;
  createdAt: string;
}

export type LedgerRefType =
  | "task"
  | "attack"
  | "quiz"
  | "purchase"
  | "redeem"
  | "adjust"
  | "deduction"
  | "study"; // 讀書時間達成

export interface PointLedgerEntry {
  id: string;
  childId: string;
  delta: number;
  reason: string;
  refType: LedgerRefType;
  refId?: string;
  timestamp: string;
}

export interface Monster {
  id: string;
  childId: string;
  name: string;
  avatar: string; // 內建怪獸 id 或上傳圖片 base64
  designId?: string; // 內建怪獸設計 id（決定戰鬥場景）；初版資料沒有這欄
  maxHp: number;
  costPerAttack: number;
  reward: string;
  status: "排隊中" | "挑戰中" | "已擊倒";
  queueOrder?: number; // 關卡排隊順序，數字小的先上場（只對「排隊中」有意義）
  currentHp: number;
  defeatedAt?: string;
  createdAt: string;
  wishId?: string; // 獎勵來自孩子的願望（許願池）：首頁獎勵旁邊標「我的願望」
}

export interface Hero {
  id: string;
  name: string;
  avatar: string; // 內建英雄的 avatarRegistry id，或家長上傳圖片的 data URL
  price: number; // 購買所需點數，家長可修改
  skillIds: string[];
  defaultSkillId: string; // 隨英雄附贈、一定能用的招式
  packId: string; // "core" 為初版內建；家長自訂英雄為 "custom"
  active: boolean; // 上架中。下架後商店不再販售，已經買到的孩子照常使用（schemaVersion 2 新增）
  intro?: string; // 一句話介紹（造型概念），顯示在商店
  createdAt?: string; // 家長自訂英雄的建立時間（排序用）
}

export interface Skill {
  id: string;
  name: string;
  effectColor: string;
  animationType: "slash" | "punch" | "beam" | "spin" | "magic" | "throw";
  // leaf／note／boom 是家裡版 5 位英雄（小夜、胖達、愛麗絲、阿秋、凱爾）帶進來的粒子
  particleShape: "star" | "heart" | "bubble" | "bolt" | "flame" | "leaf" | "note" | "boom";
  unlockCost: number;
  packId: string;
}

export interface HeroOwnership {
  id: string;
  childId: string;
  heroId: string;
  activeSkillId: string;
  isDeployed: boolean;
  acquiredAt: string;
}

export interface SkillUnlock {
  id: string;
  childId: string;
  skillId: string;
  unlockedAt: string;
}

export interface Prize {
  id: string;
  childId: string;
  name: string;
  cost: number;
  stock?: number;
  active: boolean;
  immediateRedeem?: boolean; // true = 不受每週固定兌獎日限制，隨時可兌換
  wishId?: string; // 由孩子的願望變成的獎品：獎品卡上標「我的願望」
}

export interface Question {
  id: string;
  ageGroup: AgeGroup;
  subject: QuizSubject;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  active: boolean;
}

export interface RewardCoupon {
  id: string;
  childId: string;
  /** 約定卡沒有怪獸：monsterId 是空字串、monsterName 是「約定卡」（舊版程式讀到也還看得懂） */
  monsterId: string;
  monsterName: string;
  reward: string; // 約定卡：要一起做的事
  redeemed: boolean; // 約定卡：已經做到了
  redeemedAt?: string; // 家長標記「已兌現」（約定卡：做到了）的時間
  createdAt: string;
  /** 沒有這欄＝打倒怪獸的獎勵券（合併前的資料都是）；promise＝許願池的約定卡 */
  kind?: "monster" | "promise";
  promiseDate?: string; // 約定卡：約好哪一天（YYYY-MM-DD）
  wishId?: string; // 來自哪個願望
}

/** 許願池（規劃書＋2026-12-01 定案）的 4 種願望 */
export type WishKind = "想要的東西" | "想做的事" | "想跟爸媽一起" | "長大的夢想";

/** 等待中＝還在許願瓶裡；其他是爸媽回應的結果（夢想的回應是「鼓勵」） */
export type WishStatus = "等待中" | "獎品" | "怪獸獎勵" | "約定" | "鼓勵" | "婉拒";

export interface Wish {
  id: string;
  childId: string;
  kind: WishKind; // 孩子選的種類，家長回應前可以改
  cardId?: string; // 選的圖卡（content/wishCards.ts）
  text?: string; // 打字補充
  drawing?: string; // 畫畫（縮小後的圖片 data URL）
  status: WishStatus;
  createdAt: string;
  respondedAt?: string;
  reply?: string; // 爸媽的話：婉拒的理由、夢想的鼓勵
  alternative?: string; // 婉拒時的替代方案
  prizeId?: string;
  monsterId?: string;
  couponId?: string; // 約定卡
  seenAt?: string; // 孩子拆開回信的時間；有回應但還沒拆＝許願池亮紅點
  onWall?: boolean; // 夢想牆上（回了鼓勵後貼上；孩子拿下來就變 false）
}

export interface QuizAttempt {
  id: string;
  childId: string;
  subject: QuizSubject;
  correct: boolean;
  timestamp: string;
}

/** 每日心情的 6 種情緒（規劃書：用情緒的名字，讓孩子練習替感受命名） */
export type MoodKind = "開心" | "平靜" | "難過" | "生氣" | "害怕" | "擔心";

/** checkin = 首頁每天打卡；diary = 寫心事時選的心情（心事那一段才會用到） */
export type MoodSource = "checkin" | "diary";

export interface MoodChange {
  mood: MoodKind;
  at: string; // ISO 時間
}

/**
 * 心情紀錄（moodEntries）。每日打卡一天一筆，id 是「孩子 id_日期」，當天改心情就改同一筆；
 * changes 記下當天每一次的選擇（含第一次），家長心情週曆點進去看得到換過的時間。
 */
export interface MoodEntry {
  id: string;
  childId: string;
  date: string; // 當地日期 YYYY-MM-DD
  mood: MoodKind; // 最後選的心情（花園、週曆、連續低落提醒都看這個）
  source: MoodSource;
  changes: MoodChange[];
  createdAt: string;
  updatedAt: string;
}

export interface ContentPack {
  packId: string;
  name: string;
  /** 舊欄位：家裡版（7 月同步版）只看這個，合併版不再改它，見 seed.ts */
  version: string;
  /** 合併版的內容版本 */
  contentVersion?: string;
  installedAt: string;
  active: boolean;
}

export interface SecurityQuestion {
  question: string;
  answer: string;
}

export interface Settings {
  id: "singleton";
  schemaVersion: number;
  parentPin: string;
  securityQuestion: SecurityQuestion | null;
  soundEnabled: boolean;
  redemptionWeekday: number | null; // 全域預設兌獎日（0=週日）
  setupCompleted: boolean;
  quizRoundsPerDay?: number; // 每天可作答回合數 1~3，預設 1
  quizFullScorePoints?: number; // 5 題全對的獎勵點數，預設 5
  quizPerCorrectPoints?: number; // 答對 3~4 題時每題點數，預設 1
  quizFullScoreOnly?: boolean; // true = 全對才給點，預設 false
  studyMinutes?: number; // 讀書計時一次要讀幾分鐘，預設 15
  studyPoints?: number; // 讀書計時達成獎勵點數，預設 5
  studyDailyLimit?: number; // 每天最多可完成幾次讀書計時，預設 2
}
