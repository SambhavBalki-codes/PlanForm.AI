import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import Walker from "./Walker";
import Piece from "./Furniture";
import { CATALOG, findSpot, footprintOf } from "./furnitureData";

const HEIGHT = 3;
const DOOR_TOP = 2.1;
const SILL = 0.9;
const SCALE = 0.02; // metres per pixel
const OUTER = "#c8826b"; // terracotta outside walls
const INNER = "#e8d5b7"; // warm sand inside walls
const CAP = "#4a3b36"; // dark top edge
const TILE_COLORS = ["#d9b98f", "#b8cbb8", "#b9c6d8", "#dcc0bb", "#cfc8a8"];

// draws a 2 x 2 block of tiles; each tile is 0.6 m
function makeTiles(color) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = "#f4efe6"; // grout
  g.fillRect(0, 0, 256, 256);
  [0, 1, 2, 3].forEach((i) => {
    const x = (i % 2) * 128 + 3;
    const y = Math.floor(i / 2) * 128 + 3;
    g.fillStyle = color;
    g.fillRect(x, y, 122, 122);
    g.fillStyle = i === 0 || i === 3 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)";
    g.fillRect(x, y, 122, 122);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1 / 1.2, 1 / 1.2);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const TILES = TILE_COLORS.map(makeTiles);

function Box({ x, z, w, d, from, to, color, opacity = 1 }) {
  return (
    <mesh position={[x, (from + to) / 2, z]} castShadow={opacity === 1} receiveShadow>
      <boxGeometry args={[w, to - from, d]} />
      <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
}

function ModelViewer({ wallSegments = [], roomPolygons = [], doorsData = [], windowsData = [], wallBlocks = [], openingsData = [] }) {
  const [labels, setLabels] = useState(true);
  const [selected, setSelected] = useState(null);
  const [low, setLow] = useState(false);
  const [topView, setTopView] = useState(false);
  const [walk, setWalk] = useState(false);
  const [items, setItems] = useState([]);
  const [picked, setPicked] = useState(null);
  const [note, setNote] = useState("");
  const [roomCards, setRoomCards] = useState(false);
  const [closed, setClosed] = useState([]); // numbers of the closed doors
  const k = low && !walk ? 0.35 : 1; // wall height factor

  const wallId = (i) => `W-${String(i + 1).padStart(2, "0")}`; // same numbers as the report
  const metres = (s) => (Math.hypot(s.x2 - s.x1, s.y2 - s.y1) * SCALE).toFixed(1);
  const area = (room) =>
    (Math.abs(room.reduce((sum, p, i) => {
      const q = room[(i + 1) % room.length];
      return sum + p.x * q.y - q.x * p.y;
    }, 0)) / 2) * SCALE * SCALE;

  const xs = wallSegments.flatMap((w) => [w.x1, w.x2]);
  const ys = wallSegments.flatMap((w) => [w.y1, w.y2]);
  const cx = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0;
  const cy = ys.length ? (Math.min(...ys) + Math.max(...ys)) / 2 : 0;
  const X = (v) => (v - cx) * SCALE;
  const Z = (v) => (v - cy) * SCALE;

  const width3d = xs.length ? (Math.max(...xs) - Math.min(...xs)) * SCALE : 10;
  const depth3d = ys.length ? (Math.max(...ys) - Math.min(...ys)) * SCALE : 10;
  const ground = Math.ceil(Math.max(width3d, depth3d) * 3);

  // footprint of an opening, from its pixel box [x1, y1, x2, y2]
  const footprint = ([x1, y1, x2, y2]) => ({
    x: X((x1 + x2) / 2),
    z: Z((y1 + y2) / 2),
    w: (x2 - x1) * SCALE,
    d: (y2 - y1) * SCALE,
  });

  // walls and windows are solid; doors and open passages can be walked through
  const walls = [...wallBlocks, ...windowsData.filter((o) => o.box)].map(({ box: [x1, y1, x2, y2] }) =>
    [X(x1), Z(y1), X(x2), Z(y2)]);
  const rooms = roomPolygons.map((room) => room.map((p) => [X(p.x), Z(p.y)]));
  const doors = doorsData.filter((o) => o.box);
  const shut = doors.filter((_, i) => closed.includes(i)).map(({ box: [x1, y1, x2, y2] }) => [X(x1), Z(y1), X(x2), Z(y2)]);
  const solids = [...walls, ...shut, ...items.map(footprintOf)];

  const toggleDoor = (x, z) => {
    let nearest = -1;
    let best = 1.6; // reach in metres
    doors.forEach((o, i) => {
      const f = footprint(o.box);
      const d = Math.hypot(x - f.x, z - f.z);
      if (d < best) [nearest, best] = [i, d];
    });
    if (nearest < 0) return;
    const f = footprint(doors[nearest].box);
    const inDoorway = Math.abs(x - f.x) < f.w / 2 + 0.2 && Math.abs(z - f.z) < f.d / 2 + 0.2;
    if (!closed.includes(nearest) && inDoorway) return; // do not shut the door on yourself
    setClosed((list) => (list.includes(nearest) ? list.filter((i) => i !== nearest) : [...list, nearest]));
  };

  const add = (type) => {
    const spot = findSpot(type, rooms, solids);
    setNote(spot ? "" : `No free space left for a ${type.toLowerCase()}.`);
    if (!spot) return;
    const id = Math.max(0, ...items.map((it) => it.id)) + 1;
    setItems([...items, { ...spot, id }]);
    setPicked(id);
  };
  const update = (next) => setItems((list) => list.map((it) => (it.id === next.id ? next : it)));
  const resize = (change) => {
    const item = items.find((it) => it.id === picked);
    if (!item) return;
    const scale = Math.round(Math.min(1.6, Math.max(0.5, (item.scale ?? 1) + change)) * 10) / 10;
    const next = { ...item, scale };
    const [a, b, c, d] = footprintOf(next);
    const clash = change > 0 && walls.some(([x1, z1, x2, z2]) => a < x2 && c > x1 && b < z2 && d > z1);
    setNote(clash ? "Move it away from the wall to make it bigger." : "");
    if (!clash) update(next);
  };
  const rotate = () => {
    const item = items.find((it) => it.id === picked);
    if (!item) return;
    const next = { ...item, turn: (item.turn + 1) % 4 };
    const [a, b, c, d] = footprintOf(next);
    const clash = walls.some(([x1, z1, x2, z2]) => a < x2 && c > x1 && b < z2 && d > z1);
    setNote(clash ? "Move it away from the wall to rotate it." : "");
    if (!clash) update(next);
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-300">
          {roomPolygons.length} rooms · {doorsData.length} doors · {windowsData.length} windows
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            [roomCards ? "Hide room labels" : "Show room labels", () => setRoomCards(!roomCards)],
            [closed.length ? "Open doors" : "Close doors", () => setClosed(closed.length ? [] : doors.map((_, i) => i))],
            [walk ? "Exit walk" : "Walk inside", () => setWalk(!walk)],
            [labels ? "Hide numbers" : "Show numbers", () => setLabels(!labels)],
            [low ? "Full walls" : "Low walls", () => setLow(!low)],
            [topView ? "3D view" : "Top view", () => setTopView(!topView)],
          ].map(([text, onClick]) => (
            <button key={text} onClick={onClick} className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm hover:bg-slate-700">
              {text}
            </button>
          ))}
        </div>
      </div>

      {!walk && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-400">Add:</span>
          {Object.keys(CATALOG).map((type) => (
            <button key={type} onClick={() => add(type)} className="rounded-lg bg-slate-700 px-3 py-1 hover:bg-slate-600">
              {type}
            </button>
          ))}
          {items.some((it) => it.id === picked) && (
            <>
              <button onClick={() => resize(-0.1)} className="rounded-lg border border-slate-500 px-3 py-1">Smaller</button>
              <button onClick={() => resize(0.1)} className="rounded-lg border border-slate-500 px-3 py-1">Bigger</button>
              <span className="text-slate-400">{Math.round((items.find((it) => it.id === picked).scale ?? 1) * 100)}%</span>
              <button onClick={rotate} className="rounded-lg border border-yellow-400 px-3 py-1">Rotate</button>
              <button onClick={() => setItems(items.filter((it) => it.id !== picked))} className="rounded-lg border border-rose-400 px-3 py-1">Remove</button>
            </>
          )}
          {note && <span className="text-amber-300">{note}</span>}
        </div>
      )}

      <div id="walk-area" style={{ position: "relative", height: "clamp(320px, 60vh, 560px)", background: "#0b1220", borderRadius: 16 }}>
        <Canvas key={walk ? "walk" : topView ? "top" : "3d"} shadows
          camera={walk ? { fov: 70, near: 0.05 } : { position: topView ? [0, Math.max(width3d, depth3d) * 1.6, 0.01] : [0, 16, 13], fov: 45 }}>
          <hemisphereLight args={["#ffffff", "#64748b", 1.2]} />
          <directionalLight position={[8, 14, 6]} intensity={1.4} castShadow />

          {/* ground with grid: minor lines every 1 m, major lines every 5 m */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
            <planeGeometry args={[ground * 2, ground * 2]} />
            <meshStandardMaterial color="#111c2e" />
          </mesh>
          <gridHelper args={[ground * 2, ground * 2, "#24405f", "#1d3049"]} position={[0, -0.19, 0]} />
          <gridHelper args={[ground * 2, Math.round((ground * 2) / 5), "#3b82c4", "#3b82c4"]} position={[0, -0.185, 0]} />

          {/* base slab under the house */}
          <Box x={0} z={0} w={width3d + 0.8} d={depth3d + 0.8} from={-0.18} to={-0.01} color="#8d7b6c" />

          {roomPolygons.map((room, i) => {
            const shape = new THREE.Shape(room.map((p) => new THREE.Vector2(X(p.x), -Z(p.y))));
            return (
              <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
                <shapeGeometry args={[shape]} />
                <meshStandardMaterial map={TILES[i % TILES.length]} roughness={0.6} />
              </mesh>
            );
          })}

          <group scale={[1, k, 1]}>
          {wallBlocks.map((block, i) => {
            const f = footprint(block.box);
            return (
              <group key={i}>
                <Box {...f} from={0} to={HEIGHT} color={block.outer ? OUTER : INNER} />
                <Box {...f} from={HEIGHT} to={HEIGHT + 0.08} color={CAP} />
              </group>
            );
          })}

          {/* floor inside doorways */}
          {[...doorsData, ...openingsData].filter((o) => o.box).map((o, i) => (
            <Box key={i} {...footprint(o.box)} from={-0.01} to={0.012} color="#cdbfa8" />
          ))}

          {windowsData.filter((o) => o.box).map((o, i) => {
            const f = footprint(o.box);
            const horizontal = o.orientation === "horizontal";
            return (
              <group key={i}>
                <Box {...f} from={0} to={SILL} color={o.outer ? OUTER : INNER} />
                <Box {...f} w={horizontal ? f.w : 0.05} d={horizontal ? 0.05 : f.d}
                  from={SILL} to={DOOR_TOP} color="#60a5fa" opacity={0.45} />
                <Box {...f} from={DOOR_TOP} to={HEIGHT} color={o.outer ? OUTER : INNER} />
                <Box {...f} from={HEIGHT} to={HEIGHT + 0.08} color={CAP} />
              </group>
            );
          })}

          {doorsData.filter((o) => o.box).map((o, i) => {
            const horizontal = o.orientation === "horizontal";
            const width = o.gap * SCALE;
            // door leaf drawn open at 90 degrees, on the same side as the arc in the plan
            const hinge = o.hinge + o.along * 2;
            const reach = o.face + (o.swing * o.gap) / 2;
            return (
              <group key={i}>
                <Box {...footprint(o.box)} from={DOOR_TOP} to={HEIGHT} color={o.outer ? OUTER : INNER} />
                <Box {...footprint(o.box)} from={HEIGHT} to={HEIGHT + 0.08} color={CAP} />
                {closed.includes(i) ? (
                  <Box {...footprint(o.box)}
                    w={horizontal ? footprint(o.box).w : 0.08}
                    d={horizontal ? 0.08 : footprint(o.box).d}
                    from={0} to={DOOR_TOP} color="#7c4a2d" />
                ) : (
                  <Box x={X(horizontal ? hinge : reach)} z={Z(horizontal ? reach : hinge)}
                  w={horizontal ? 0.08 : width} d={horizontal ? width : 0.08}
                  from={0} to={DOOR_TOP} color="#7c4a2d" />
                )}
              </group>
            );
          })}

          </group>

          {labels && !walk &&
            wallSegments.map((s, i) => (
              <Html key={i} center zIndexRange={[20, 0]}
                position={[X((s.x1 + s.x2) / 2), HEIGHT * k + 0.3, Z((s.y1 + s.y2) / 2)]}>
                <button onClick={() => setSelected(selected === i ? null : i)}
                  className={`whitespace-nowrap rounded-full border px-1.5 text-[10px] font-semibold ${
                    selected === i ? "border-yellow-200 bg-yellow-300 text-black" : "border-slate-500 bg-slate-900/90 text-white"
                  }`}>
                  {wallId(i)}
                </button>
              </Html>
            ))}

          {/* highlight for the selected wall */}
          {wallSegments[selected] && (() => {
            const s = wallSegments[selected];
            const flat = s.y1 === s.y2;
            const length = Math.abs(flat ? s.x2 - s.x1 : s.y2 - s.y1) * SCALE;
            const thick = s.thickness * SCALE + 0.08;
            return (
              <Box x={X((s.x1 + s.x2) / 2)} z={Z((s.y1 + s.y2) / 2)}
                w={flat ? length : thick} d={flat ? thick : length}
                from={0} to={HEIGHT * k + 0.12} color="#facc15" opacity={0.6} />
            );
          })()}

          {roomCards && !walk && roomPolygons.map((room, i) => {
            const rx = room.map((p) => p.x);
            const ry = room.map((p) => p.y);
            return (
              <Html key={i} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}
                position={[X((Math.min(...rx) + Math.max(...rx)) / 2), 0.2, Z((Math.min(...ry) + Math.max(...ry)) / 2)]}>
                <div className="whitespace-nowrap rounded-md bg-white/85 px-2 py-1 text-center text-[11px] text-slate-900 shadow">
                  <b>Room {i + 1}</b>
                  <br />
                  {area(room).toFixed(1)} m²
                </div>
              </Html>
            );
          })}

          {items.map((item) => (
            <Piece key={item.id} item={item} walls={walls} locked={walk} selected={picked === item.id}
              onSelect={() => setPicked(item.id)} onMove={update} />
          ))}

          {walk ? <Walker solids={solids} rooms={rooms} onUse={toggleDoor} /> : <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.2} minDistance={6} maxDistance={ground} />}
        </Canvas>
        {walk && (
          <p className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-xs text-white">
            Click to look around · WASD or arrows to move · E for door · Esc to release mouse
          </p>
        )}
      </div>

      <p className="mt-3 text-sm text-slate-300">
        {wallSegments[selected]
          ? `${wallId(selected)} · ${wallSegments[selected].wallType === "outer_wall" ? "Outer" : "Inner"} wall · length ${metres(wallSegments[selected])} m · thickness ${(wallSegments[selected].thickness * SCALE).toFixed(2)} m`
          : "Click a wall number to highlight it and see its details. Drag to rotate, scroll to zoom."}
      </p>
      <div className="mt-2 flex max-h-28 flex-wrap gap-2 overflow-y-auto">
        {wallSegments.map((s, i) => (
          <button key={i} onClick={() => setSelected(selected === i ? null : i)}
            className={`rounded-md border px-2 py-1 text-xs ${selected === i ? "border-yellow-300 bg-yellow-300 text-black" : "border-slate-600 text-slate-200"}`}>
            {wallId(i)} · {metres(s)} m
          </button>
        ))}
      </div>
    </div>
  );
}

export default ModelViewer;