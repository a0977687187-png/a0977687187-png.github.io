import type { ReactNode } from "react";
import type { RewardCoupon } from "../types";
import { formatDate } from "../utils/dates";
import { MonsterArt } from "./MonsterArt";

interface CouponTicketProps {
  coupon: RewardCoupon;
  /** 被打倒那隻怪獸的造型；怪獸已被刪除時用共用佔位造型 */
  avatar: string;
  /** 家長端的「標記已兌現」按鈕 */
  action?: ReactNode;
}

/** 獎勵兌換券（孩子的券匣、家長的兌現頁共用）。兌現後蓋上「已兌現」章。 */
export function CouponTicket({ coupon, avatar, action }: CouponTicketProps) {
  return (
    <article className={`ticket${coupon.redeemed ? " is-redeemed" : ""}`}>
      <div className="ticket-stub" aria-hidden="true">
        <div className="ticket-art">
          <MonsterArt avatar={avatar} mood="ko" />
        </div>
      </div>
      <div className="ticket-main">
        <div className="ticket-top">
          <span className="ticket-kicker">獎勵兌換券</span>
          {!coupon.redeemed && <span className="ticket-status">待兌現</span>}
        </div>
        <span className="ticket-reward">{coupon.reward}</span>
        <span className="ticket-meta">
          打倒【{coupon.monsterName}】・{formatDate(coupon.createdAt)}
        </span>
        {coupon.redeemed && coupon.redeemedAt && (
          <span className="ticket-meta">{formatDate(coupon.redeemedAt)} 兌現</span>
        )}
        {action}
      </div>
      {coupon.redeemed && <span className="ticket-stamp">已兌現</span>}
    </article>
  );
}
