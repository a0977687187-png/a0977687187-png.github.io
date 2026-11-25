import { useOutletContext } from "react-router-dom";

/** 家長模式各分頁共用：資料變動後通知頂列重新計算分頁上的提醒標記（待兌現券、場上沒怪獸）。 */
export interface ParentOutletContext {
  refreshBadges: () => void;
}

export function useParentOutlet(): ParentOutletContext {
  return useOutletContext<ParentOutletContext>();
}
