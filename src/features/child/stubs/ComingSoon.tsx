import type { CSSProperties, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { BackIcon, ConeIcon } from "../../../components/GameIcons";

interface ComingSoonProps {
  icon: ReactNode;
  title: string;
  tone?: string;
}

export function ComingSoon({ icon, title, tone }: ComingSoonProps) {
  const navigate = useNavigate();
  const badgeStyle = tone ? ({ "--tone": tone } as CSSProperties) : undefined;
  return (
    <div className="child-page">
      <header className="page-header">
        <button className="round-btn" onClick={() => navigate("/")} aria-label="返回首頁">
          <BackIcon />
        </button>
        <h1 className="page-title">{title}</h1>
      </header>
      <div className="coming-soon">
        <div className="coming-art">
          <span className="badge-circle xl" style={badgeStyle} aria-hidden="true">
            {icon}
          </span>
          <span className="coming-cone" aria-hidden="true">
            <ConeIcon />
          </span>
        </div>
        <h2 className="game-title sm">施工中！</h2>
        <p>這個區域正在努力建造，敬請期待。</p>
        <button className="primary-btn" onClick={() => navigate("/")}>
          回到冒險首頁
        </button>
      </div>
    </div>
  );
}
