// 一張願望卡（孩子的許願池、家長的回應頁共用）：圖卡插圖、種類、願望內容、孩子畫的圖。
import type { CSSProperties, ReactNode } from "react";
import type { Wish } from "../../types";
import { wishCard, wishKindInfo } from "../../content/wishCards";
import { WishCardArt, WishKindArt } from "./WishArt";
import { wishTitle } from "./wishLogic";

export function WishCardView({
  wish,
  footer,
  onDrawingClick,
}: {
  wish: Wish;
  footer?: ReactNode;
  /** 家長端點孩子的畫可以放大 */
  onDrawingClick?: () => void;
}) {
  const card = wishCard(wish.cardId);
  const info = wishKindInfo(wish.kind);
  return (
    <article className="wish-card" style={{ "--kind": info.tone } as CSSProperties}>
      <div className="wish-card-art" aria-hidden="true">
        {card ? <WishCardArt id={card.id} /> : <WishKindArt kind={wish.kind} />}
      </div>
      <div className="wish-card-main">
        <span className="wish-kind-chip">{wish.kind}</span>
        <span className="wish-card-title">{wishTitle(wish)}</span>
        {card && wish.text?.trim() && <span className="wish-card-sub">圖卡：{card.label}</span>}
        {footer}
      </div>
      {wish.drawing &&
        (onDrawingClick ? (
          <button className="wish-card-drawing" onClick={onDrawingClick} aria-label="放大看孩子畫的願望">
            <img src={wish.drawing} alt="" />
          </button>
        ) : (
          <span className="wish-card-drawing">
            <img src={wish.drawing} alt="我畫的願望" />
          </span>
        ))}
    </article>
  );
}
