import type { ReactNode } from "react";
import type { RewardCoupon } from "../types";
import { formatDate, formatKeyShort } from "../utils/dates";
import { MonsterArt } from "./MonsterArt";
import { WishKindArt } from "../features/wish/WishArt";

interface CouponTicketProps {
  coupon: RewardCoupon;
  /** 被打倒那隻怪獸的造型；怪獸已被刪除時用共用佔位造型（約定卡不用） */
  avatar: string;
  /** 家長端的「標記已兌現」按鈕、孩子端的「兌換」按鈕 */
  action?: ReactNode;
  /** 票券下方的小提醒（例如約定卡「約好的日子到了」） */
  note?: ReactNode;
}

/**
 * 獎勵兌換券（孩子的券匣、家長的兌現頁共用）。兌現後蓋上「已兌現」章。
 * 許願池的約定卡（kind: "promise"）也用這張票，換一種票根顏色、寫約好的日期，做到了蓋「做到了」章。
 */
export function CouponTicket({ coupon, avatar, action, note }: CouponTicketProps) {
  const promise = coupon.kind === "promise";
  return (
    <article className={`ticket${promise ? " is-promise" : ""}${coupon.redeemed ? " is-redeemed" : ""}`}>
      <div className="ticket-stub" aria-hidden="true">
        <div className="ticket-art">{promise ? <WishKindArt kind="想跟爸媽一起" /> : <MonsterArt avatar={avatar} mood="ko" />}</div>
      </div>
      <div className="ticket-main">
        <div className="ticket-top">
          <span className="ticket-kicker">{promise ? "約定卡" : "獎勵兌換券"}</span>
          {!coupon.redeemed && <span className="ticket-status">{promise ? "約好了" : "待兌現"}</span>}
        </div>
        <span className="ticket-reward">{coupon.reward}</span>
        <span className="ticket-meta">
          {promise
            ? `跟爸爸媽媽約好 ${coupon.promiseDate ? formatKeyShort(coupon.promiseDate) : "的那一天"}`
            : `打倒【${coupon.monsterName}】・${formatDate(coupon.createdAt)}`}
        </span>
        {coupon.redeemed && coupon.redeemedAt && (
          <span className="ticket-meta">
            {formatDate(coupon.redeemedAt)} {promise ? "做到了" : "兌現"}
          </span>
        )}
        {note && <span className="ticket-note">{note}</span>}
        {action}
      </div>
      {coupon.redeemed && <span className="ticket-stamp">{promise ? "做到了" : "已兌現"}</span>}
    </article>
  );
}
