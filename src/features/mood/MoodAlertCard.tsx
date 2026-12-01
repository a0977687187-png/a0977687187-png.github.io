// 家長端的連續低落提醒卡（快速給點最上面、關心分頁）。用關心的語氣，不是診斷。
import { useNavigate } from "react-router-dom";
import type { Child } from "../../types";
import { HeartIcon } from "../../components/GameIcons";
import { dateFromKey } from "../../utils/dates";
import { MoodFlower } from "./MoodFlower";
import type { LowMoodAlert } from "./moodAlerts";

function shortDate(key: string): string {
  const d = dateFromKey(key);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function MoodAlertDays({ alert }: { alert: LowMoodAlert }) {
  return (
    <ul className="mood-alert-days" aria-label="這幾次打卡的心情">
      {alert.days.map((d) => (
        <li key={d.date}>
          <span className="mood-alert-flower" aria-hidden="true">
            <MoodFlower mood={d.mood} />
          </span>
          <span className="mood-alert-date">{shortDate(d.date)}</span>
          <span className="sr-only">{d.mood}</span>
        </li>
      ))}
    </ul>
  );
}

export function MoodAlertCard({
  alert,
  child,
  onAcknowledge,
  showCalendarLink = true,
}: {
  alert: LowMoodAlert;
  child: Child;
  onAcknowledge: () => void;
  showCalendarLink?: boolean;
}) {
  const navigate = useNavigate();
  return (
    <div className="notice-card is-static mood-alert" role="status">
      <span className="notice-icon" aria-hidden="true">
        <HeartIcon />
      </span>
      <span className="notice-text">
        <b>{child.name}這幾天可能需要你多陪陪</b>
        <small>
          最近 {alert.runLength} 次打卡都是難過、生氣、害怕或擔心。找個安靜的時間陪陪{child.name}，抱一抱、聊一聊就很好。
        </small>
      </span>
      <MoodAlertDays alert={alert} />
      <div className="btn-row mood-alert-actions">
        {showCalendarLink && (
          <button className="secondary-btn sm" onClick={() => navigate("/parent/care/moods")}>
            看心情週曆
          </button>
        )}
        <button className="primary-btn sm" onClick={onAcknowledge}>
          我知道了
        </button>
      </div>
    </div>
  );
}
