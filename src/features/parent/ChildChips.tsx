import { useAppData } from "../../state/AppDataContext";

/** 有兩個以上孩子時，在家長各分頁上方切換目前孩子。 */
export function ChildChips() {
  const { children, selectedChildId, setSelectedChildId } = useAppData();
  if (children.length <= 1) return null;
  return (
    <div className="chip-row" role="group" aria-label="選擇孩子">
      {children.map((c) => (
        <button
          key={c.id}
          className={`chip-btn${c.id === selectedChildId ? " active" : ""}`}
          aria-pressed={c.id === selectedChildId}
          onClick={() => setSelectedChildId(c.id)}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
