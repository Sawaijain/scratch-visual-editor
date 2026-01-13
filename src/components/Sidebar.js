import React from "react";
import { CATEGORY_COLORS, PALETTE } from "../blocks/templates";

export default function Sidebar() {
  return (
    <div className="w-60 flex-none h-full overflow-y-auto flex flex-col items-start p-2 border-r border-gray-200">
      <div className="text-sm font-semibold text-gray-700 mb-2">Blocks</div>

      {PALETTE.map((group) => (
        <div key={group.category} className="w-full mb-3">
          <div className="font-bold text-sm mb-1">{group.category}</div>
          {group.blocks.map((blockType) => (
            <div
              key={blockType}
              draggable
              onDragStart={(e) => {
                const payload = { kind: "palette", blockType };
                e.dataTransfer.setData("application/json", JSON.stringify(payload));
                e.dataTransfer.effectAllowed = "copy";
              }}
              className={`flex flex-row flex-wrap ${
                CATEGORY_COLORS[group.category] ?? "bg-gray-500"
              } text-white px-2 py-1 my-2 text-sm rounded cursor-grab`}
              title="Drag into Scripts"
            >
              {blockType === "move" && "Move __ steps"}
              {blockType === "turn" && "Turn __ degrees"}
              {blockType === "goto" && "Go to x: __ y: __"}
              {blockType === "say" && "Say __ for __ seconds"}
              {blockType === "think" && "Think __ for __ seconds"}
              {blockType === "repeat" && "Repeat (forever)"}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
