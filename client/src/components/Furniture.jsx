import { useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CATALOG, footprintOf } from "./furnitureData";

const hits = (item, solids) => {
  const [x1, z1, x2, z2] = footprintOf(item);
  return solids.some(([a, b, c, d]) => x1 < c && x2 > a && z1 < d && z2 > b);
};

function Piece({ item, selected, walls, onSelect, onMove, locked }) {
  const get = useThree((state) => state.get);
  const grab = useRef(null);
  const floor = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const onFloor = (e) =>
    e.ray.intersectPlane(floor.current, new THREE.Vector3());

  const start = (e) => {
    if (locked) return;
    e.stopPropagation();
    const p = onFloor(e);
    if (!p) return;
    onSelect();
    grab.current = { dx: item.x - p.x, dz: item.z - p.z };
    e.target.setPointerCapture(e.pointerId);
    const { controls } = get();
    if (controls) controls.enabled = false; // do not rotate the camera while dragging
  };

  const drag = (e) => {
    if (!grab.current) return;
    e.stopPropagation();
    const p = onFloor(e);
    if (!p) return;
    // move one direction at a time so furniture slides along walls
    let next = { ...item };
    for (const axis of ["x", "z"]) {
      const target = p[axis] + grab.current["d" + axis];
      const steps = Math.ceil(Math.abs(target - next[axis]) / 0.05);
      const step = (target - next[axis]) / (steps || 1);
      for (let i = 0; i < steps; i++) {
        const trial = { ...next, [axis]: next[axis] + step };
        if (hits(trial, walls)) break;
        next = trial;
      }
    }
    onMove(next);
  };

  const stop = (e) => {
    if (!grab.current) return;
    grab.current = null;
    e.target.releasePointerCapture(e.pointerId);
    const { controls } = get();
    if (controls) controls.enabled = true;
  };

  const [w, d] = CATALOG[item.type].size;
  return (
    <group
      position={[item.x, 0.02, item.z]}
      rotation={[0, (item.turn * Math.PI) / 2, 0]}
      scale={item.scale ?? 1}
      onPointerDown={start}
      onPointerMove={drag}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      {CATALOG[item.type].parts.map(([pw, ph, pd, x, y, z, color], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[pw, ph, pd]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      {selected && !locked && (
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w + 0.25, d + 0.25]} />
          <meshBasicMaterial color="#facc15" transparent opacity={0.6} />
        </mesh>
      )}
    </group>
  );
}

export default Piece;
