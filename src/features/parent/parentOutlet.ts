import { useOutletContext } from "react-router-dom";

/** 分頁上的提醒標記：待兌現的獎勵券張數、場上有沒有怪獸 */
export interface ParentBadges {
  coupons: number;
  noMonster: boolean;
  /** 幾個孩子有還沒按「我知道了」的連續低落提醒 */
  care: number;
  /** 等待回應的願望（所有孩子） */
  wishes: number;
}

/** 家長模式各分頁共用：資料變動後通知頂列重新計算分頁上的提醒標記（待兌現券、場上沒怪獸）。 */
export interface ParentOutletContext {
  refreshBadges: () => void;
  badges: ParentBadges;
}

export function useParentOutlet(): ParentOutletContext {
  return useOutletContext<ParentOutletContext>();
}
