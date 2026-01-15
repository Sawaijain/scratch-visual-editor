import React, { useCallback, useState } from "react";
import { BlockType, CATEGORY_COLORS } from "../blocks/templates";

function Block({ block, onUpdate, onDelete, isPlaying, depth = 0, onDropBefore, onDropAfter }) {
  const [dragOver, setDragOver] = useState(false);

  const handleInputChange = useCallback(
    (field, value) => {
      onUpdate({ ...block, [field]: value });
    },
    [block, onUpdate]
  );

  const handleDrop = useCallback(
    (e) => {
      // Don't handle drop if it's for a Repeat block's inner area
      const target = e.target;
      if (target.closest && target.closest('[data-repeat-drop-zone]')) {
        return; // Let the Repeat block handle it
      }
      e.preventDefault();
      e.stopPropagation();
      setDragOver(false);
      const data = JSON.parse(e.dataTransfer.getData("application/json"));
      if (data.kind === "palette") {
        const newBlock = createBlock(data.blockType);
        onUpdate(newBlock);
      } else if (data.kind === "block") {
        // Reordering blocks - drop on this block means insert after
        if (data.blockId !== block.id && onDropAfter) {
          onDropAfter(data.blockId, block.id);
        }
      }
    },
    [block, onUpdate, onDropAfter]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    // Check if dragging a block or palette item
    const types = e.dataTransfer.types;
    if (types && types.includes("application/json")) {
      e.dataTransfer.dropEffect = "move";
      setDragOver(true);
    } else {
      e.dataTransfer.dropEffect = "copy";
      setDragOver(true);
    }
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }, []);

  const handleDragStart = useCallback(
    (e) => {
      e.dataTransfer.setData("application/json", JSON.stringify({ kind: "block", blockId: block.id }));
      e.dataTransfer.effectAllowed = "move";
    },
    [block.id]
  );

  const renderBlockContent = () => {
    switch (block.type) {
      case BlockType.Move:
        return (
          <div className="flex items-center gap-1">
            <span>Move</span>
            <input
              type="number"
              value={block.steps ?? 10}
              onChange={(e) => handleInputChange("steps", Number(e.target.value))}
              className="w-16 px-1 py-0.5 text-sm border border-gray-300 rounded bg-white text-gray-800"
              disabled={isPlaying}
            />
            <span>steps</span>
          </div>
        );
      case BlockType.Turn:
        return (
          <div className="flex items-center gap-1">
            <span>Turn</span>
            <input
              type="number"
              value={block.degrees ?? 15}
              onChange={(e) => handleInputChange("degrees", Number(e.target.value))}
              className="w-16 px-1 py-0.5 text-sm border border-gray-300 rounded bg-white text-gray-800"
              disabled={isPlaying}
            />
            <span>degrees</span>
          </div>
        );
      case BlockType.GoTo:
        return (
          <div className="flex items-center gap-1">
            <span>Go to x:</span>
            <input
              type="number"
              value={block.x ?? 0}
              onChange={(e) => handleInputChange("x", Number(e.target.value))}
              className="w-16 px-1 py-0.5 text-sm border border-gray-300 rounded bg-white text-gray-800"
              disabled={isPlaying}
            />
            <span>y:</span>
            <input
              type="number"
              value={block.y ?? 0}
              onChange={(e) => handleInputChange("y", Number(e.target.value))}
              className="w-16 px-1 py-0.5 text-sm border border-gray-300 rounded bg-white text-gray-800"
              disabled={isPlaying}
            />
          </div>
        );
      case BlockType.Say:
        return (
          <div className="flex items-center gap-1">
            <span>Say</span>
            <input
              type="text"
              value={block.text ?? ""}
              onChange={(e) => handleInputChange("text", e.target.value)}
              className="w-24 px-1 py-0.5 text-sm border border-gray-300 rounded bg-white text-gray-800"
              disabled={isPlaying}
              placeholder="Hello!"
            />
            <span>for</span>
            <input
              type="number"
              value={block.seconds ?? 2}
              onChange={(e) => handleInputChange("seconds", Number(e.target.value))}
              className="w-16 px-1 py-0.5 text-sm border border-gray-300 rounded bg-white text-gray-800"
              disabled={isPlaying}
            />
            <span>seconds</span>
          </div>
        );
      case BlockType.Think:
        return (
          <div className="flex items-center gap-1">
            <span>Think</span>
            <input
              type="text"
              value={block.text ?? ""}
              onChange={(e) => handleInputChange("text", e.target.value)}
              className="w-24 px-1 py-0.5 text-sm border border-gray-300 rounded bg-white text-gray-800"
              disabled={isPlaying}
              placeholder="Hmm..."
            />
            <span>for</span>
            <input
              type="number"
              value={block.seconds ?? 2}
              onChange={(e) => handleInputChange("seconds", Number(e.target.value))}
              className="w-16 px-1 py-0.5 text-sm border border-gray-300 rounded bg-white text-gray-800"
              disabled={isPlaying}
            />
            <span>seconds</span>
          </div>
        );
      case BlockType.Repeat:
        const handleRepeatDrop = (e) => {
          e.preventDefault();
          e.stopPropagation();
          try {
            const data = JSON.parse(e.dataTransfer.getData("application/json"));
            if (data.kind === "palette") {
              const newBlock = createBlock(data.blockType);
              const newBody = [...(block.body ?? []), newBlock];
              onUpdate({ ...block, body: newBody });
            } else if (data.kind === "block") {
              // Check if the block is from within this repeat block's body
              const body = block.body ?? [];
              const sourceIdx = body.findIndex((b) => b.id === data.blockId);
              if (sourceIdx >= 0) {
                // Moving within the same repeat block - just reorder
                const newBody = [...body];
                const [movedBlock] = newBody.splice(sourceIdx, 1);
                newBody.push(movedBlock);
                onUpdate({ ...block, body: newBody });
              }
            }
          } catch (err) {
            // ignore invalid data
          }
        };
        const handleRepeatDragOver = (e) => {
          e.preventDefault();
          e.stopPropagation();
          const types = e.dataTransfer.types;
          if (types && types.includes("application/json")) {
            e.dataTransfer.dropEffect = "copy";
          }
        };
        const handleRepeatMoveBlock = (sourceId, targetId, insertBefore = false) => {
          const body = [...(block.body ?? [])];
          const sourceIdx = body.findIndex((b) => b.id === sourceId);
          const targetIdx = body.findIndex((b) => b.id === targetId);
          
          if (sourceIdx === -1 || targetIdx === -1 || sourceIdx === targetIdx) {
            return;
          }

          const [movedBlock] = body.splice(sourceIdx, 1);
          const newTargetIdx = insertBefore ? targetIdx : targetIdx + 1;
          const adjustedTargetIdx = sourceIdx < targetIdx ? newTargetIdx - 1 : newTargetIdx;
          body.splice(adjustedTargetIdx, 0, movedBlock);
          onUpdate({ ...block, body });
        };
        // Ensure count is always a valid number, default to 1
        let count = block.count;
        if (count === undefined || count === null) {
          count = 1;
        } else {
          count = Number(count);
          if (isNaN(count) || count < 0) {
            count = 1;
          }
        }
        const isForever = count <= 0;
        return (
          <div className="flex flex-col text-white" style={{ color: "#ffffff" }}>
            <div className="flex items-center gap-1 text-white" style={{ color: "#ffffff" }}>
              <span className="text-white">Repeat</span>
              <input
                type="number"
                value={isForever ? "" : String(count)}
                onChange={(e) => {
                  const val = e.target.value.trim();
                  if (val === "" || val === "0") {
                    handleInputChange("count", 0);
                  } else {
                    const numVal = parseInt(val, 10);
                    if (!isNaN(numVal) && numVal > 0) {
                      // Ensure it's stored as an integer
                      handleInputChange("count", Math.floor(numVal));
                    } else {
                      // Invalid input, reset to 1
                      handleInputChange("count", 1);
                    }
                  }
                }}
                onBlur={(e) => {
                  // Ensure count is set if input is empty
                  const val = e.target.value.trim();
                  if (val === "" || val === "0") {
                    handleInputChange("count", 0);
                  } else {
                    const numVal = parseInt(val, 10);
                    if (isNaN(numVal) || numVal <= 0) {
                      handleInputChange("count", 1);
                    } else {
                      // Ensure it's stored as an integer
                      handleInputChange("count", Math.floor(numVal));
                    }
                  }
                }}
                className="w-16 px-1 py-0.5 text-sm border border-gray-300 rounded bg-white text-gray-800"
                disabled={isPlaying}
                min="1"
                placeholder={isForever ? "forever" : "1"}
              />
              <span className="text-white">{isForever ? "(forever)" : "times"}</span>
              <button
                onClick={() => handleInputChange("count", isForever ? 10 : 0)}
                className="ml-2 px-2 py-0.5 text-xs bg-white bg-opacity-20 rounded hover:bg-opacity-30 text-white"
                disabled={isPlaying}
                title={isForever ? "Set count" : "Set to forever"}
              >
                {isForever ? "Set count" : "Forever"}
              </button>
            </div>
            <div
              data-repeat-drop-zone="true"
              className="ml-4 mt-1 min-h-[40px] border-2 border-dashed border-gray-300 rounded p-2 bg-white bg-opacity-10"
              onDrop={handleRepeatDrop}
              onDragOver={handleRepeatDragOver}
              onDragEnter={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              style={{ pointerEvents: "auto", position: "relative", zIndex: 10 }}
            >
              {Array.isArray(block.body) && block.body.length > 0 ? (
                <>
                  <div
                    className="h-2 my-1 transition-all hover:bg-blue-200"
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      try {
                        const data = JSON.parse(e.dataTransfer.getData("application/json"));
                        if (data.kind === "block") {
                          const body = [...(block.body ?? [])];
                          const sourceIdx = body.findIndex((b) => b.id === data.blockId);
                          if (sourceIdx > 0) {
                            const [movedBlock] = body.splice(sourceIdx, 1);
                            body.unshift(movedBlock);
                            onUpdate({ ...block, body });
                          }
                        }
                      } catch (err) {
                        // ignore
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (e.dataTransfer.types.includes("application/json")) {
                        e.dataTransfer.dropEffect = "move";
                      }
                    }}
                  />
                  {block.body.map((b, idx) => (
                    <Block
                      key={b.id ?? idx}
                      block={b}
                      onUpdate={(updated) => {
                        const newBody = [...block.body];
                        newBody[idx] = updated;
                        onUpdate({ ...block, body: newBody });
                      }}
                      onDelete={() => {
                        const newBody = block.body.filter((_, i) => i !== idx);
                        onUpdate({ ...block, body: newBody });
                      }}
                      isPlaying={isPlaying}
                      depth={depth + 1}
                      onDropBefore={(sourceId, targetId) => handleRepeatMoveBlock(sourceId, targetId, true)}
                      onDropAfter={(sourceId, targetId) => handleRepeatMoveBlock(sourceId, targetId, false)}
                    />
                  ))}
                  <div
                    className="h-2 my-1 transition-all hover:bg-blue-200"
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      try {
                        const data = JSON.parse(e.dataTransfer.getData("application/json"));
                        if (data.kind === "block") {
                          const body = [...(block.body ?? [])];
                          const sourceIdx = body.findIndex((b) => b.id === data.blockId);
                          if (sourceIdx >= 0 && sourceIdx < body.length - 1) {
                            const [movedBlock] = body.splice(sourceIdx, 1);
                            body.push(movedBlock);
                            onUpdate({ ...block, body });
                          }
                        }
                      } catch (err) {
                        // ignore
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (e.dataTransfer.types.includes("application/json")) {
                        e.dataTransfer.dropEffect = "move";
                      }
                    }}
                  />
                </>
              ) : (
                <div className="text-xs text-gray-400">Drop blocks here</div>
              )}
            </div>
          </div>
        );
      default:
        return <span>Unknown block</span>;
    }
  };

  const category = getCategoryForBlock(block.type);
  const colorClass = CATEGORY_COLORS[category] ?? "bg-gray-500";
  // Ensure Repeat block has orange background
  const isRepeat = block.type === BlockType.Repeat;
  const bgColor = isRepeat ? "#f97316" : undefined; // orange-500

  return (
    <>
      {/* Drop zone before this block */}
      {onDropBefore && (
        <div
          className="h-2 my-1 transition-all hover:bg-blue-200"
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            try {
              const data = JSON.parse(e.dataTransfer.getData("application/json"));
              if (data.kind === "block" && data.blockId !== block.id) {
                onDropBefore(data.blockId, block.id);
              }
            } catch (err) {
              // ignore invalid data
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.dataTransfer.types.includes("application/json")) {
              e.dataTransfer.dropEffect = "move";
            }
          }}
        />
      )}
      <div
        draggable={!isPlaying}
        onDragStart={handleDragStart}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`${colorClass} text-white px-3 py-2 my-1 rounded cursor-move flex items-center justify-between group ${
          dragOver ? "ring-2 ring-blue-400 ring-offset-2" : ""
        }`}
        style={{ 
          marginLeft: `${depth * 16}px`,
          backgroundColor: bgColor,
          color: "#ffffff"
        }}
      >
        <div className="flex-1 text-white">{renderBlockContent()}</div>
        {!isPlaying && (
          <button
            onClick={onDelete}
            className="ml-2 opacity-0 group-hover:opacity-100 text-white hover:text-red-200 text-xs"
            title="Delete block"
          >
            ×
          </button>
        )}
      </div>
    </>
  );
}

function getCategoryForBlock(blockType) {
  if ([BlockType.Move, BlockType.Turn, BlockType.GoTo].includes(blockType)) return "Motion";
  if ([BlockType.Say, BlockType.Think].includes(blockType)) return "Looks";
  if (blockType === BlockType.Repeat) return "Control";
  return "Motion";
}

function createBlock(blockType) {
  const base = { id: `block-${Date.now()}-${Math.random()}`, type: blockType };
  // Handle both enum and string values
  if (blockType === BlockType.Move || blockType === "move") {
    return { ...base, steps: 10 };
  }
  if (blockType === BlockType.Turn || blockType === "turn") {
    return { ...base, degrees: 15 };
  }
  if (blockType === BlockType.GoTo || blockType === "goto") {
    return { ...base, x: 0, y: 0 };
  }
  if (blockType === BlockType.Say || blockType === "say") {
    return { ...base, text: "Hello!", seconds: 2 };
  }
  if (blockType === BlockType.Think || blockType === "think") {
    return { ...base, text: "Hmm...", seconds: 2 };
  }
  if (blockType === BlockType.Repeat || blockType === "repeat") {
    // Explicitly set count to 1 (not 4, not undefined)
    const repeatBlock = { ...base, body: [], count: 1 };
    console.log("Creating Repeat block with count:", repeatBlock.count);
    return repeatBlock;
  }
  return base;
}

export default function ScriptArea({ spriteId, program, setProgram, isPlaying }) {
  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      const data = JSON.parse(e.dataTransfer.getData("application/json"));
      if (data.kind === "palette") {
        const newBlock = createBlock(data.blockType);
        setProgram((prev) => [...(prev ?? []), newBlock]);
      }
    },
    [setProgram]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }, []);

  const handleBlockUpdate = useCallback(
    (idx, updated) => {
      setProgram((prev) => {
        const next = [...(prev ?? [])];
        next[idx] = updated;
        return next;
      });
    },
    [setProgram]
  );

  const handleBlockDelete = useCallback(
    (idx) => {
      setProgram((prev) => {
        const next = [...(prev ?? [])];
        next.splice(idx, 1);
        return next;
      });
    },
    [setProgram]
  );

  const handleMoveBlock = useCallback(
    (sourceId, targetId, insertBefore = false) => {
      setProgram((prev) => {
        const next = [...(prev ?? [])];
        const sourceIdx = next.findIndex((b) => b.id === sourceId);
        const targetIdx = next.findIndex((b) => b.id === targetId);
        
        if (sourceIdx === -1 || targetIdx === -1 || sourceIdx === targetIdx) {
          return prev;
        }

        const [movedBlock] = next.splice(sourceIdx, 1);
        const newTargetIdx = insertBefore ? targetIdx : targetIdx + 1;
        const adjustedTargetIdx = sourceIdx < targetIdx ? newTargetIdx - 1 : newTargetIdx;
        next.splice(adjustedTargetIdx, 0, movedBlock);
        
        return next;
      });
    },
    [setProgram]
  );

  return (
    <div className="h-full overflow-auto p-4">
      <div className="text-sm font-semibold text-gray-700 mb-2">Scripts</div>
      <div
        className="min-h-[200px] p-4 border-2 border-dashed border-gray-300 rounded"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        {Array.isArray(program) && program.length > 0 ? (
          <>
            {/* Drop zone at the beginning */}
            <div
              className="h-2 my-1 transition-all hover:bg-blue-200"
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                try {
                  const data = JSON.parse(e.dataTransfer.getData("application/json"));
                  if (data.kind === "block") {
                    setProgram((prev) => {
                      const next = [...(prev ?? [])];
                      const sourceIdx = next.findIndex((b) => b.id === data.blockId);
                      if (sourceIdx > 0) {
                        const [movedBlock] = next.splice(sourceIdx, 1);
                        next.unshift(movedBlock);
                      }
                      return next;
                    });
                  }
                } catch (err) {
                  // ignore invalid data
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (e.dataTransfer.types.includes("application/json")) {
                  e.dataTransfer.dropEffect = "move";
                }
              }}
            />
            {program.map((block, idx) => (
              <Block
                key={block.id ?? idx}
                block={block}
                onUpdate={(updated) => handleBlockUpdate(idx, updated)}
                onDelete={() => handleBlockDelete(idx)}
                isPlaying={isPlaying}
                onDropBefore={(sourceId, targetId) => handleMoveBlock(sourceId, targetId, true)}
                onDropAfter={(sourceId, targetId) => handleMoveBlock(sourceId, targetId, false)}
              />
            ))}
            {/* Drop zone at the end */}
            <div
              className="h-2 my-1 transition-all hover:bg-blue-200"
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                try {
                  const data = JSON.parse(e.dataTransfer.getData("application/json"));
                  if (data.kind === "block") {
                    setProgram((prev) => {
                      const next = [...(prev ?? [])];
                      const sourceIdx = next.findIndex((b) => b.id === data.blockId);
                      if (sourceIdx >= 0 && sourceIdx < next.length - 1) {
                        const [movedBlock] = next.splice(sourceIdx, 1);
                        next.push(movedBlock);
                      }
                      return next;
                    });
                  }
                } catch (err) {
                  // ignore invalid data
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (e.dataTransfer.types.includes("application/json")) {
                  e.dataTransfer.dropEffect = "move";
                }
              }}
            />
          </>
        ) : (
          <div className="text-sm text-gray-400 text-center py-8">Drag blocks from the sidebar here</div>
        )}
      </div>
    </div>
  );
}
