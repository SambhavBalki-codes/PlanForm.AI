import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import * as THREE from "three";

const EYE = 1.6; // metres
const SPEED = 2.5; // metres per second
const BODY = 0.18; // how close you can get to a wall
const KEYS = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"];

// solids: [minX, minZ, maxX, maxZ] rectangles in metres that cannot be walked through
const blocked = (x, z, solids) =>
  solids.some(([x1, z1, x2, z2]) => x > x1 - BODY && x < x2 + BODY && z > z1 - BODY && z < z2 + BODY);

const inside = (x, z, poly) =>
  poly.reduce((odd, [ax, az], i) => {
    const [bx, bz] = poly[(i + 1) % poly.length];
    const crosses = az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax;
    return crosses ? !odd : odd;
  }, false);

// free spot closest to the middle of the biggest room
function startPoint(rooms, solids) {
  const size = (p) => {
    const xs = p.map((v) => v[0]);
    const zs = p.map((v) => v[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  };
  const extent = (p) => {
    const [a, b, c, d] = size(p);
    return (b - a) * (d - c);
  };
  const room = [...rooms].sort((a, b) => extent(b) - extent(a))[0];
  if (!room) return [0, 0];
  const [x1, x2, z1, z2] = size(room);
  const mid = [(x1 + x2) / 2, (z1 + z2) / 2];
  let best = mid;
  let distance = Infinity;
  for (let x = x1; x <= x2; x += 0.25) {
    for (let z = z1; z <= z2; z += 0.25) {
      const d = Math.hypot(x - mid[0], z - mid[1]);
      if (d < distance && inside(x, z, room) && !blocked(x, z, solids)) {
        best = [x, z];
        distance = d;
      }
    }
  }
  return best;
}

function Walker({ solids, rooms, onUse }) {
  const camera = useThree((state) => state.camera);
  const pressed = useRef(new Set());
  const start = useRef(false);

  useEffect(() => {
    if (start.current) return;
    start.current = true;
    const [x, z] = startPoint(rooms, solids);
    camera.position.set(x, EYE, z);
    camera.lookAt(0, EYE, 0);
  }, [camera, rooms, solids]);

  useEffect(() => {
    const keys = pressed.current;
    const down = (e) => {
      if (!KEYS.includes(e.code)) return;
      e.preventDefault(); // stops arrow keys scrolling the page
      keys.add(e.code);
    };
    const up = (e) => keys.delete(e.code);
    const clear = () => keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  const get = useThree((state) => state.get);
  useEffect(() => {
    // E opens or closes the nearest door
    const use = (e) => {
      if (e.code !== "KeyE" || e.repeat) return;
      const { x, z } = get().camera.position;
      onUse(x, z);
    };
    window.addEventListener("keydown", use);
    return () => window.removeEventListener("keydown", use);
  }, [get, onUse]);

  useFrame(({ camera }, delta) => {
    const has = (a, b) => (pressed.current.has(a) || pressed.current.has(b) ? 1 : 0);
    const ahead = has("KeyW", "ArrowUp") - has("KeyS", "ArrowDown");
    const side = has("KeyD", "ArrowRight") - has("KeyA", "ArrowLeft");
    if (!ahead && !side) return;

    const look = camera.getWorldDirection(new THREE.Vector3());
    look.y = 0;
    look.normalize();
    const move = new THREE.Vector3(
      look.x * ahead - look.z * side,
      0,
      look.z * ahead + look.x * side,
    ).normalize().multiplyScalar(SPEED * Math.min(delta, 0.05));

    // each direction is checked separately, so you slide along walls
    const p = camera.position;
    if (!blocked(p.x + move.x, p.z, solids)) p.x += move.x;
    if (!blocked(p.x, p.z + move.z, solids)) p.z += move.z;
  });

  return <PointerLockControls selector="#walk-area" />;
}

export default Walker;