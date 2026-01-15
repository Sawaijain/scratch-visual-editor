import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import MidArea from "./components/MidArea";
import PreviewArea from "./components/PreviewArea";
import { BlockType } from "./blocks/templates";
import { makeId } from "./utils/makeId";
import { aabbIntersects, getSpriteAABB } from "./components/Stage";

export default function App() {
  const [sprites, setSprites] = useState(() => [
    {
      id: makeId("sprite"),
      name: "Sprite 1",
      x: 0,
      y: 0,
      rotation: 0,
      hue: 0,
      spriteType: "cat",
      program: [],
      bubble: null,
    },
  ]);
  const [selectedSpriteId, setSelectedSpriteId] = useState(() => sprites[0]?.id);
  const [isPlaying, setIsPlaying] = useState(false);

  const spritesRef = useRef(sprites);
  const isPlayingRef = useRef(isPlaying);
  const runnersRef = useRef(new Map()); // spriteId -> AbortController
  const collisionPairsRef = useRef(new Set()); // "a|b" while intersecting (edge-trigger swaps)
  const rafRef = useRef(null);
  const tweensRef = useRef([]); // active tweens
  const restartSpriteRef = useRef(null);

  useEffect(() => {
    spritesRef.current = sprites;
  }, [sprites]);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const selectedSprite = useMemo(
    () => sprites.find((s) => s.id === selectedSpriteId) ?? null,
    [sprites, selectedSpriteId]
  );

  const onAddSprite = useCallback(() => {
    const id = makeId("sprite");
    setSprites((prev) => {
      const n = prev.length + 1;
      const spriteTypes = ["cat",  "bird", "robot", "star"];
      const randomType = spriteTypes[Math.floor(Math.random() * spriteTypes.length)];
      const sp = {
        id,
        name: `Sprite ${n}`,
        x: 0,
        y: 0,
        rotation: 0,
        hue: Math.round(Math.random() * 360),
        spriteType: randomType,
        program: [],
        bubble: null,
      };
      return [...prev, sp];
    });
    setSelectedSpriteId(id);
  }, []);

  const onUpdateProgram = useCallback((spriteId, updater) => {
    setSprites((prev) =>
      prev.map((sp) => {
        if (sp.id !== spriteId) return sp;
        const nextProgram = typeof updater === "function" ? updater(sp.program ?? []) : updater;
        return { ...sp, program: nextProgram };
      })
    );
  }, []);

  const onUpdateSprite = useCallback((spriteId, updates) => {
    setSprites((prev) =>
      prev.map((sp) => {
        if (sp.id !== spriteId) return sp;
        return { ...sp, ...updates };
      })
    );
  }, []);

  const stopAll = useCallback(() => {
    // Abort runners
    for (const ac of runnersRef.current.values()) ac.abort();
    runnersRef.current.clear();
    collisionPairsRef.current.clear();
    tweensRef.current = [];

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;

    setIsPlaying(false);
  }, []);

  const startAnimationLoop = useCallback(() => {
    if (rafRef.current) return;

    const tick = () => {
      if (!isPlayingRef.current) {
        rafRef.current = null;
        return;
      }

      const now = performance.now();

      if (tweensRef.current.length > 0) {
        const updates = new Map(); // spriteId -> partial
        const still = [];

        for (const tw of tweensRef.current) {
          if (tw.signal?.aborted) {
            tw.reject?.(new Error("aborted"));
            continue;
          }
          const t = Math.min(1, (now - tw.startMs) / tw.durationMs);
          const lerp = (a, b) => a + (b - a) * t;
          const next = {
            x: lerp(tw.from.x, tw.to.x),
            y: lerp(tw.from.y, tw.to.y),
            rotation: lerp(tw.from.rotation, tw.to.rotation),
          };
          updates.set(tw.spriteId, next);
          if (t >= 1) {
            // Ensure final position is set before resolving
            updates.set(tw.spriteId, {
              x: tw.to.x,
              y: tw.to.y,
              rotation: tw.to.rotation,
            });
            tw.resolve?.();
          } else {
            still.push(tw);
          }
        }

        tweensRef.current = still;

        if (updates.size > 0) {
          setSprites((prev) =>
            prev.map((sp) => {
              const up = updates.get(sp.id);
              return up ? { ...sp, ...up } : sp;
            })
          );
        }
      }

      // Collision detection (hero feature): swap animations when two sprites collide.
      const sps = spritesRef.current;
      for (let i = 0; i < sps.length; i++) {
        for (let j = i + 1; j < sps.length; j++) {
          const a = sps[i];
          const b = sps[j];
          const key = [a.id, b.id].sort().join("|");
          const intersect = aabbIntersects(getSpriteAABB(a), getSpriteAABB(b));
          const was = collisionPairsRef.current.has(key);

          if (intersect && !was) {
            collisionPairsRef.current.add(key);
            // Edge-trigger: swap programs and restart both runners.
            const progA = a.program ?? [];
            const progB = b.program ?? [];
            setSprites((prev) => {
              const idxA = prev.findIndex((x) => x.id === a.id);
              const idxB = prev.findIndex((x) => x.id === b.id);
              if (idxA === -1 || idxB === -1) return prev;
              const next = prev.slice();
              next[idxA] = { ...next[idxA], program: progB };
              next[idxB] = { ...next[idxB], program: progA };
              return next;
            });
            // Restart runners after the state swap is queued; use the latest programs from ref on start.
            restartSpriteRef.current?.(a.id, progB);
            restartSpriteRef.current?.(b.id, progA);
          }

          if (!intersect && was) collisionPairsRef.current.delete(key);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const waitMs = useCallback((ms, signal) => {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(new Error("aborted"));
      const t = setTimeout(resolve, ms);
      signal?.addEventListener(
        "abort",
        () => {
          clearTimeout(t);
          reject(new Error("aborted"));
        },
        { once: true }
      );
    });
  }, []);

  const tweenTo = useCallback((spriteId, toPartial, durationMs, signal) => {
    const sp = spritesRef.current.find((s) => s.id === spriteId);
    if (!sp) return Promise.resolve();

    const from = { x: sp.x ?? 0, y: sp.y ?? 0, rotation: sp.rotation ?? 0 };
    const to = {
      x: typeof toPartial.x === "number" ? toPartial.x : from.x,
      y: typeof toPartial.y === "number" ? toPartial.y : from.y,
      rotation: typeof toPartial.rotation === "number" ? toPartial.rotation : from.rotation,
    };

    return new Promise((resolve, reject) => {
      tweensRef.current.push({
        spriteId,
        from,
        to,
        startMs: performance.now(),
        durationMs: Math.max(16, durationMs),
        resolve,
        reject,
        signal,
      });
    });
  }, []);

  const setBubble = useCallback((spriteId, bubbleOrNull) => {
    setSprites((prev) => prev.map((sp) => (sp.id === spriteId ? { ...sp, bubble: bubbleOrNull } : sp)));
  }, []);

  const runBlocks = useCallback(
    async (spriteId, blocks, signal) => {
      for (const blk of blocks) {
        if (signal.aborted) throw new Error("aborted");

        if (blk.type === BlockType.Move) {
          const steps = Number(blk.steps ?? 0);
          // Get the most current sprite position
          const sp = spritesRef.current.find((s) => s.id === spriteId);
          if (!sp) continue;
          // Each step = 1 pixel (changed from 4 to make steps match pixels)
          const speedPxPerStep = 1;
          const rad = ((sp.rotation ?? 0) * Math.PI) / 180;
          const currentX = sp.x ?? 0;
          const currentY = sp.y ?? 0;
          const dx = steps * speedPxPerStep * Math.cos(rad);
          const dy = steps * speedPxPerStep * Math.sin(rad);
          const targetX = currentX + dx;
          const targetY = currentY + dy;
          const duration = Math.min(2000, Math.max(120, Math.abs(steps) * 20));
          console.log(`Move: from (${currentX.toFixed(2)}, ${currentY.toFixed(2)}) by ${steps} steps to (${targetX.toFixed(2)}, ${targetY.toFixed(2)})`);
          await tweenTo(spriteId, { x: targetX, y: targetY }, duration, signal);
          // Small delay to ensure position is updated in ref before next operation
          await waitMs(16, signal);
          continue;
        }

        if (blk.type === BlockType.Turn) {
          const degrees = Number(blk.degrees ?? 0);
          const sp = spritesRef.current.find((s) => s.id === spriteId);
          if (!sp) continue;
          const duration = Math.min(1200, Math.max(120, Math.abs(degrees) * 8));
          await tweenTo(spriteId, { rotation: (sp.rotation ?? 0) + degrees }, duration, signal);
          continue;
        }

        if (blk.type === BlockType.GoTo) {
          const x = Number(blk.x ?? 0);
          const y = Number(blk.y ?? 0);
          const sp = spritesRef.current.find((s) => s.id === spriteId);
          if (!sp) continue;
          const dx = x - (sp.x ?? 0);
          const dy = y - (sp.y ?? 0);
          const dist = Math.sqrt(dx * dx + dy * dy);
          const duration = Math.min(2000, Math.max(150, dist * 6));
          await tweenTo(spriteId, { x, y }, duration, signal);
          continue;
        }

        if (blk.type === BlockType.Say || blk.type === BlockType.Think) {
          const seconds = Math.max(0, Number(blk.seconds ?? 0));
          const kind = blk.type === BlockType.Say ? "say" : "think";
          setBubble(spriteId, { kind, text: String(blk.text ?? ""), untilMs: Date.now() + seconds * 1000 });
          await waitMs(seconds * 1000, signal);
          setBubble(spriteId, null);
          continue;
        }

        if (blk.type === BlockType.Repeat) {
          const body = Array.isArray(blk.body) ? blk.body : [];
          // Default to 1 if count is undefined or invalid, 0 means forever
          let count = blk.count;
          if (count === undefined || count === null) {
            count = 1;
          } else {
            count = Number(count);
            if (isNaN(count) || count < 0) {
              count = 1;
            }
            // Ensure count is an integer (not a float)
            count = Math.floor(count);
          }
          console.log("Repeat block - count:", count, "block.count:", blk.count, "body.length:", body.length);
          // If count is 0 or negative, loop forever
          if (count <= 0) {
            // eslint-disable-next-line no-constant-condition
            while (true) {
              if (signal.aborted) throw new Error("aborted");
              if (body.length === 0) {
                await waitMs(16, signal);
              } else {
                await runBlocks(spriteId, body, signal);
              }
            }
          } else {
            // Repeat a specific number of times - ensure we iterate exactly 'count' times
            for (let i = 0; i < count; i++) {
              if (signal.aborted) throw new Error("aborted");
              if (body.length > 0) {
                console.log(`Repeat iteration ${i + 1} of ${count}`);
                await runBlocks(spriteId, body, signal);
              }
            }
          }
        }
      }
    },
    [setBubble, tweenTo, waitMs]
  );

  const hasForeverLoop = useCallback((blocks) => {
    for (const blk of blocks) {
      if (blk.type === BlockType.Repeat) {
        // Check if it's a forever loop (no count specified or count <= 0)
        if (!blk.count || blk.count <= 0) {
          return true;
        }
        // Check nested blocks in repeat
        if (Array.isArray(blk.body)) {
          if (hasForeverLoop(blk.body)) {
            return true;
          }
        }
      }
    }
    return false;
  }, []);

  const startSprite = useCallback(
    (spriteId, programOverride) => {
      const ac = new AbortController();
      runnersRef.current.set(spriteId, ac);
      const signal = ac.signal;
      const program = programOverride ?? spritesRef.current.find((s) => s.id === spriteId)?.program ?? [];
      const hasForever = hasForeverLoop(program);

      (async () => {
        try {
          await runBlocks(spriteId, program, signal);
          // Program completed (not aborted and not forever)
          if (!hasForever && isPlayingRef.current) {
            runnersRef.current.delete(spriteId);
            // Check if all sprites are done
            const allDone = Array.from(runnersRef.current.keys()).length === 0;
            if (allDone) {
              // All programs completed, auto-stop
              setTimeout(() => {
                if (isPlayingRef.current) {
                  stopAll();
                }
              }, 100);
            }
          }
        } catch (e) {
          // stopped / aborted
        }
      })();
    },
    [runBlocks, hasForeverLoop, stopAll]
  );

  const restartSprite = useCallback(
    (spriteId, programOverride) => {
      const existing = runnersRef.current.get(spriteId);
      if (existing) existing.abort();
      runnersRef.current.delete(spriteId);
      if (isPlayingRef.current) startSprite(spriteId, programOverride);
    },
    [startSprite]
  );

  useEffect(() => {
    restartSpriteRef.current = restartSprite;
  }, [restartSprite]);

  const startAll = useCallback(() => {
    setIsPlaying(true);
    isPlayingRef.current = true;

    // reset collision state
    collisionPairsRef.current.clear();
    tweensRef.current = [];

    // start runners for each sprite
    for (const sp of spritesRef.current) startSprite(sp.id);

    startAnimationLoop();
  }, [startAnimationLoop, startSprite]);

  const onTogglePlay = useCallback(() => {
    if (isPlayingRef.current) stopAll();
    else startAll();
  }, [startAll, stopAll]);

  return (
    <div className="bg-blue-100 pt-6 font-sans">
      <div className="h-screen overflow-hidden flex flex-row  ">
        <div className="flex-1 h-screen overflow-hidden flex flex-row bg-white border-t border-r border-gray-200 rounded-tr-xl mr-2">
          <Sidebar />
          <MidArea selectedSprite={selectedSprite} onUpdateProgram={onUpdateProgram} isPlaying={isPlaying} />
        </div>
        <div className="w-1/3 h-screen overflow-hidden flex flex-row bg-white border-t border-l border-gray-200 rounded-tl-xl ml-2">
          <PreviewArea
            sprites={sprites}
            selectedSpriteId={selectedSpriteId}
            onSelectSprite={setSelectedSpriteId}
            onAddSprite={onAddSprite}
            isPlaying={isPlaying}
            onTogglePlay={onTogglePlay}
            onUpdateSprite={onUpdateSprite}
          />
        </div>
      </div>
    </div>
  );
}
