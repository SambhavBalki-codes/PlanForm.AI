import cv2
import numpy as np
from parser.graph_utils import build_wall_graph

# Supports clean plans: dark solid walls, light background, horizontal/vertical walls.


def estimate_thickness(ink):
    dist = cv2.distanceTransform(ink, cv2.DIST_L2, 5)
    ridge = (dist >= cv2.dilate(dist, np.ones((3, 3), np.uint8))) & (dist > 2)
    return int(round(2 * np.percentile(dist[ridge], 75))) if ridge.any() else 8


def wall_rects(mask, t, horizontal):
    size = max(3, int(t * 1.8))
    kernel = np.ones((1, size) if horizontal else (size, 1), np.uint8)
    part = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
    n, _, stats, _ = cv2.connectedComponentsWithStats(part)
    return [tuple(int(v) for v in stats[i, :4]) for i in range(1, n)]


def find_gaps(mask, t, max_len):
    """Gaps with a wall end on both sides, scanning each row."""
    bands, active = [], {}
    for y in range(mask.shape[0] + 1):
        found = {}
        if y < mask.shape[0]:
            xs = np.flatnonzero(mask[y])
            for i in np.flatnonzero(np.diff(xs) > 1):
                a, b = int(xs[i]) + 1, int(xs[i + 1])
                if 1.5 * t <= b - a <= max_len:
                    key = next((k for k in active if abs(k[0] - a) <= 3 and abs(k[1] - b) <= 3), (a, b))
                    found[key] = active.get(key, y)
        for key, start in active.items():
            if key not in found and 0.5 * t <= y - start <= 2 * t:
                bands.append((key[0], start, key[1], y))
        active = found
    return bands


def has_long_side(mask, a, b, row, length):
    """A real passage has a wall running along the gap axis on at least one side."""
    n = int(length)
    return (mask[row, max(0, a - n):a] > 0).sum() >= n or (mask[row, b:b + n] > 0).sum() >= n


def arc_door(thin, x1, y1, x2, y2, horizontal):
    """Look for a quarter-circle swing of radius ~ gap length on either side."""
    length = (x2 - x1) if horizontal else (y2 - y1)
    angles = np.linspace(0.12, np.pi / 2 - 0.12, 40)
    lo, hi = (x1, x2) if horizontal else (y1, y2)
    faces = (y1, y2) if horizontal else (x1, x2)
    best = (0, None)
    for hinge, along in ((lo, 1), (hi, -1)):
        hinge_base = hinge
        for inset, face in ((i, f) for i in (0, 0.04, 0.08, 0.12) for f in faces):
            hinge = hinge_base + along * inset * length
            for side in (1, -1):
                for scale in np.linspace(0.72, 1.12, 17):
                    r = length * scale
                    u = hinge + along * r * np.cos(angles)
                    v = face + side * r * np.sin(angles)
                    px, py = (u, v) if horizontal else (v, u)
                    px, py = px.round().astype(int), py.round().astype(int)
                    ok = (px >= 0) & (py >= 0) & (px < thin.shape[1]) & (py < thin.shape[0])
                    support = thin[py[ok], px[ok]].astype(bool).sum() / len(angles)
                    if support > best[0]:
                        best = (support, {"hinge": int(hinge), "face": int(face), "swing": side, "along": along})
    return best[1] if best[0] >= 0.6 else None


def has_window_lines(thin, x1, y1, x2, y2, horizontal):
    roi = thin[max(0, y1 - 3):y2 + 3, x1:x2] if horizontal else thin[y1:y2, max(0, x1 - 3):x2 + 3]
    if roi.size == 0:
        return False
    cover = (roi > 0).mean(axis=1 if horizontal else 0)
    return cover.max() >= 0.6


def wall_blocks(mask):
    """Split the wall shape into rectangles that cover all of it, so corners never have holes."""
    done, active = [], {}
    for y in range(mask.shape[0] + 1):
        row = {}
        if y < mask.shape[0]:
            edges = np.flatnonzero(np.diff(np.concatenate(([0], mask[y] > 0, [0])).astype(np.int8)))
            for a, b in zip(edges[::2], edges[1::2]):
                key = (int(a), int(b))
                row[key] = active.pop(key, y)
        done += [[a, start, b, y] for (a, b), start in active.items()]
        active = row
    return done


def process_floorplan(image_path):
    image = cv2.imread(image_path)
    if image is None:
        return {"walls": 0, "rooms": 0, "openings": 0, "doors": 0, "windows": 0,
                "wallSegments": [], "roomPolygons": [], "openingsData": [],
                "doorsData": [], "windowsData": [], "graph": {"nodes": [], "edges": []},
                "imageWidth": 0, "imageHeight": 0, "coordinateImagePath": ""}

    height, width = image.shape[:2]
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    ink = (gray < 225).astype(np.uint8) * 255

    # Walls are thick strokes; symbols are thin strokes
    t = max(6, estimate_thickness(ink))
    k = max(3, int(t * 0.5))
    mask = cv2.morphologyEx((gray < 130).astype(np.uint8) * 255, cv2.MORPH_OPEN, np.ones((k, k), np.uint8))
    thin = cv2.subtract(ink, cv2.dilate(mask, np.ones((3, 3), np.uint8)))
    thin = cv2.dilate(thin, np.ones((3, 3), np.uint8))

    pts = cv2.findNonZero(mask)
    bx, by, bw, bh = cv2.boundingRect(pts) if pts is not None else (0, 0, width, height)

    walls = []
    for horizontal in (True, False):
        for x, y, w, h in wall_rects(mask, t, horizontal):
            if horizontal:
                cy = y + h // 2
                seg, thickness = (x, cy, x + w, cy), h
                outer = min(cy - by, by + bh - cy) <= 1.5 * t
            else:
                cx = x + w // 2
                seg, thickness = (cx, y, cx, y + h), w
                outer = min(cx - bx, bx + bw - cx) <= 1.5 * t
            walls.append(dict(zip(("x1", "y1", "x2", "y2"), seg), thickness=thickness,
                              wallType="outer_wall" if outer else "inner_wall"))

    doors, windows, passages = [], [], []
    max_len = int(0.4 * max(bw, bh))
    for horizontal in (True, False):
        bands = find_gaps(mask if horizontal else mask.T, t, max_len)
        for a, b, c, d in bands:
            x1, y1, x2, y2 = (a, b, c, d) if horizontal else (b, a, d, c)
            cx, cy = (x1 + x2) // 2, (y1 + y2) // 2
            item = {"orientation": "horizontal" if horizontal else "vertical",
                    "x1": x1 if horizontal else cx, "y1": cy if horizontal else y1,
                    "x2": x2 if horizontal else cx, "y2": cy if horizontal else y2,
                    "thickness": (y2 - y1) if horizontal else (x2 - x1),
                    "gap": (x2 - x1) if horizontal else (y2 - y1),
                    "box": [x1, y1, x2, y2]}
            swing = arc_door(thin, x1, y1, x2, y2, horizontal)
            if swing:
                doors.append({**item, **swing, "type": "door"})
            elif has_window_lines(thin, x1, y1, x2, y2, horizontal):
                windows.append({**item, "type": "window"})
            elif has_long_side(mask if horizontal else mask.T, a, c, (b + d) // 2, 2 * t):
                passages.append({**item, "type": "opening"})

    # Rooms: seal doors, windows and door-sized passages; wide passages stay open-plan
    sealed = mask.copy()
    typical = np.median([d["gap"] for d in doors]) if doors else 5 * t
    for op in doors + windows + [p for p in passages if p["gap"] <= 1.2 * typical]:
        x1, y1, x2, y2 = op["box"]
        cv2.rectangle(sealed, (x1 - 2, y1 - 2), (x2 + 1, y2 + 1), 255, -1)

    n, labels, stats, _ = cv2.connectedComponentsWithStats(cv2.bitwise_not(sealed), connectivity=4)
    rooms = []
    for i in range(1, n):
        x, y, w, h, area = stats[i]
        if x == 0 or y == 0 or x + w == width or y + h == height or area < (4 * t) ** 2:
            continue
        cnt, _ = cv2.findContours((labels == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        poly = cv2.approxPolyDP(cnt[0], 3, True)
        rooms.append([{"x": int(p[0][0]), "y": int(p[0][1])} for p in poly])

    # Outer = close to the area outside the building (works for L and U shapes too)
    free = cv2.copyMakeBorder(cv2.bitwise_not(sealed), 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=255)
    _, regions = cv2.connectedComponents(free, connectivity=4)
    outside = (regions[1:-1, 1:-1] == regions[0, 0]).astype(np.uint8)
    reach = 2 * int(1.5 * t) + 1
    zone = cv2.dilate(outside, np.ones((reach, reach), np.uint8)) > 0
    for wall in walls:
        wall["wallType"] = "outer_wall" if zone[(wall["y1"] + wall["y2"]) // 2, (wall["x1"] + wall["x2"]) // 2] else "inner_wall"
    blocks = [{"box": b, "outer": flag}
              for flag, part in ((True, np.where(zone, mask, 0)), (False, np.where(zone, 0, mask)))
              for b in wall_blocks(part)]
    for op in doors + windows + passages:
        x1, y1, x2, y2 = op["box"]
        op["outer"] = bool(zone[(y1 + y2) // 2, (x1 + x2) // 2])

    return {"wallBlocks": blocks, "walls": len(walls), "rooms": len(rooms), "openings": len(passages),
            "doors": len(doors), "windows": len(windows), "wallSegments": walls,
            "roomPolygons": rooms, "openingsData": passages, "doorsData": doors,
            "windowsData": windows, "graph": build_wall_graph(walls),
            "imageWidth": width, "imageHeight": height, "coordinateImagePath": ""}