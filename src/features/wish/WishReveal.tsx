// 拆開爸媽的回信（2026-12-01 定案：點信封才看到結果；變成獎品、怪獸獎勵、約定卡有小慶祝，「這次先不行」安靜打開）。
import type { CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import type { Monster, Prize, RewardCoupon, Wish } from "../../types";
import { Modal } from "../../components/Modal";
import { Confetti } from "../../components/Confetti";
import { GiftIcon, HeartIcon, MonsterIcon, StarIcon, TicketIcon } from "../../components/GameIcons";
import { formatKeyShort } from "../../utils/dates";
import { wishTitle } from "./wishLogic";

interface Props {
  wish: Wish;
  prize?: Prize;
  monster?: Monster;
  coupon?: RewardCoupon;
  onClose: () => void;
}

export function WishReveal({ wish, prize, monster, coupon, onClose }: Props) {
  const navigate = useNavigate();
  const title = wishTitle(wish);
  const celebrate = wish.status === "獎品" || wish.status === "怪獸獎勵" || wish.status === "約定";

  let tone = "#ffb72b";
  let icon = <GiftIcon />;
  let heading = "";
  let body: string[] = [];
  let go: { label: string; to: string } | null = null;

  switch (wish.status) {
    case "獎品":
      heading = "變成獎品了！";
      body = [
        prize
          ? `【${prize.name}】要 ${prize.cost} 點，存夠了就能換。`
          : `【${title}】變成獎品了，存夠點數就能換。`,
      ];
      go = { label: "去看獎品", to: "/child/prizes" };
      break;
    case "怪獸獎勵":
      tone = "#ff6b5b";
      icon = <MonsterIcon />;
      heading = "變成怪獸獎勵了！";
      body = [
        monster?.status === "挑戰中"
          ? `打倒【${monster.name}】，就能得到【${monster.reward}】！`
          : `之後會有一隻怪獸帶著【${monster?.reward ?? title}】出場，打倒牠就能得到！`,
      ];
      break;
    case "約定":
      tone = "#ff7a9c";
      icon = <TicketIcon />;
      heading = "拿到一張約定卡！";
      body = [
        coupon?.promiseDate
          ? `${formatKeyShort(coupon.promiseDate)}，跟爸爸媽媽約好「${coupon.reward}」。`
          : `跟爸爸媽媽約好「${coupon?.reward ?? title}」。`,
        "約定卡放在「我的紀錄 → 獎勵券」。",
      ];
      go = { label: "去看約定卡", to: "/child/records?tab=coupons" };
      break;
    case "鼓勵":
      tone = "#7c6cf2";
      icon = <StarIcon />;
      heading = "爸爸媽媽的鼓勵";
      body = [`「${wish.reply ?? ""}」`, "已經貼到你的夢想牆上了。"];
      break;
    case "婉拒":
      tone = "#5ab4f0";
      icon = <HeartIcon />;
      heading = "這次先不行";
      body = [wish.reply ?? "", ...(wish.alternative ? [`爸爸媽媽說：${wish.alternative}`] : []), "謝謝你把願望告訴爸爸媽媽。"];
      break;
    default:
      break;
  }

  return (
    <>
      {celebrate && (
        <div className="wish-confetti">
          <Confetti />
        </div>
      )}
      <Modal open onClose={onClose} className="kid-modal">
        <div className="kid-sheet wish-reveal" role="dialog" aria-labelledby="wish-reveal-title">
          <span className={`badge-circle xl${celebrate ? " wish-reveal-pop" : ""}`} style={{ "--tone": tone } as CSSProperties} aria-hidden="true">
            {icon}
          </span>
          <span className="wish-reveal-wish">我的願望：{title}</span>
          <h3 className="kid-sheet-title" id="wish-reveal-title">
            {heading}
          </h3>
          {body.filter(Boolean).map((line) => (
            <p key={line} className="kid-sheet-text">
              {line}
            </p>
          ))}
          <div className="btn-row">
            {go && (
              <button
                className="secondary-btn kid-sheet-btn"
                onClick={() => {
                  onClose();
                  navigate(go.to);
                }}
              >
                {go.label}
              </button>
            )}
            <button className="primary-btn kid-sheet-btn" onClick={onClose}>
              {wish.status === "婉拒" ? "知道了" : "太好了！"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
