function LayoutViewer({ parsedLayout, image }) {
  const width = parsedLayout?.imageWidth || 1024;
  const height = parsedLayout?.imageHeight || 1024;
  const walls = parsedLayout?.wallSegments || [];

  return (
    <div className="text-slate-200">
      <h2 className="mb-2 text-xl font-semibold text-white">Parsed Layout Visualization</h2>
      {image ? (
        <div className="relative mx-auto w-full max-w-[800px]">
          <svg viewBox={`0 0 ${width} ${height}`} className="block w-full rounded-xl">
            <image href={image} x="0" y="0" width={width} height={height} preserveAspectRatio="none" />
            {(parsedLayout?.roomPolygons || []).map((room, i) => (
              <polygon key={i} points={room.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="rgba(34,197,94,0.15)" stroke="#22c55e" vectorEffect="non-scaling-stroke" />
            ))}
            {walls.map((w, i) => (
              <line key={i} x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2}
                stroke="#ef4444" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </div>
      ) : (
        <p className="text-slate-400">No image uploaded.</p>
      )}

      <div className="mt-3 flex flex-wrap justify-around gap-3 text-sm">
        <p><strong>Rooms:</strong> {parsedLayout?.rooms}</p>
        <p><strong>Walls:</strong> {parsedLayout?.walls}</p>
        <p><strong>Openings:</strong> {parsedLayout?.openings}</p>
      </div>
    </div>
  );
}

export default LayoutViewer;