import { APP_NAME, APP_VERSION, PRODUCER } from "../../appInfo";
import { AvatarIcon } from "../../content/avatarRegistry";

export function AboutPage() {
  return (
    <div className="about-card">
      <div className="about-mascot" aria-hidden="true">
        <AvatarIcon id="mascot-yuzu" />
      </div>
      <h2 className="game-title">{APP_NAME}</h2>
      <span className="version-chip">版本 v{APP_VERSION}</span>
      <p className="about-producer">製作人 {PRODUCER}</p>
    </div>
  );
}
