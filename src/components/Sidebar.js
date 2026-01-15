import React from "react";
import { BlockType, CATEGORY_COLORS, PALETTE } from "../blocks/templates";

const BLOCK_LABELS = {
  [BlockType.Move]: "Move __ steps",
  [BlockType.Turn]: "Turn __ degrees",
  [BlockType.GoTo]: "Go to x: __ y: __",
  [BlockType.Say]: "Say __ for __ seconds",
  [BlockType.Think]: "Think __ for __ seconds",
  [BlockType.Repeat]: "Repeat __ times",
  // Also support string values
  "move": "Move __ steps",
  "turn": "Turn __ degrees",
  "goto": "Go to x: __ y: __",
  "say": "Say __ for __ seconds",
  "think": "Think __ for __ seconds",
  "repeat": "Repeat __ times",
};

function getBlockLabel(blockType) {
  return BLOCK_LABELS[blockType] || String(blockType) || "Unknown block";
}

export default function Sidebar() {
  // Debug: Log Control category
  React.useEffect(() => {
    const controlGroup = PALETTE.find(g => g.category === "Control");
    console.log("Control category found:", controlGroup);
    if (controlGroup) {
      console.log("Control blocks:", controlGroup.blocks);
    }
  }, []);

  return (
    <div className="w-60 flex-none h-full overflow-y-auto flex flex-col items-start p-2 border-r border-gray-200">
      <div className="text-sm font-semibold text-gray-700 mb-2">Blocks</div>

      {PALETTE.map((group) => {
        // Ensure we have blocks array
        const blocks = group.blocks || [];
        const isControl = group.category === "Control";
        return (
          <div key={group.category} className="w-full mb-3">
            <div className={`font-bold text-sm mb-1 ${isControl ? "text-orange-600" : ""}`}>
              {group.category}
              {isControl && blocks.length > 0 && ` (${blocks.length} block${blocks.length > 1 ? 's' : ''})`}
            </div>
            {blocks.length > 0 ? (
              blocks.map((blockType) => {
                const label = getBlockLabel(blockType);
                const blockTypeStr = String(blockType);
                const bgColor = CATEGORY_COLORS[group.category] ?? "bg-gray-500";
                // Debug log for Repeat block
                if (blockTypeStr === "repeat" || blockTypeStr === BlockType.Repeat) {
                  console.log("Rendering Repeat block with color:", bgColor, "label:", label);
                }
                return (
                  <div
                    key={blockTypeStr}
                    draggable
                    onDragStart={(e) => {
                      const payload = { kind: "palette", blockType: blockTypeStr };
                      e.dataTransfer.setData("application/json", JSON.stringify(payload));
                      e.dataTransfer.effectAllowed = "copy";
                    }}
                    className={`flex flex-row flex-wrap ${bgColor} text-white px-2 py-1 my-2 text-sm rounded cursor-grab border border-gray-300 shadow-sm`}
                    title="Drag into Scripts"
                    style={{ 
                      minHeight: "32px", 
                      display: "flex", 
                      alignItems: "center",
                      backgroundColor: bgColor.includes("orange") ? "#f97316" : undefined,
                      color: "#ffffff",
                      fontWeight: "500"
                    }}
                  >
                    <span style={{ color: "#ffffff" }}>{label}</span>
                  </div>
                );
              })
            ) : (
              <div className="text-xs text-gray-400 italic p-2">No blocks</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
