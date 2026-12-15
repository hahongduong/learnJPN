import { useRef, useState, useEffect, useCallback } from "react";
import Icon from "../../../shared/ui/Icon";

export default function KanaWritingCanvas({
  character = "あ",
  romaji = "a",
  strokes = 3,
  strokeGuide = []
}) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGhost, setShowGhost] = useState(true);
  const [brushColor, setBrushColor] = useState("#1a1917");
  const [strokeWidth] = useState(7);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Vẽ lưới ô ly tiếng Nhật (4 ô kẻ nét đứt)
  const drawGrid = useCallback((ctx, width, height) => {
    ctx.save();
    ctx.strokeStyle = "#efeeec";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);

    // Đường kẻ ngang ở giữa
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Đường kẻ dọc ở giữa
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    // Khung viền ngoài
    ctx.strokeStyle = "#e2e0dc";
    ctx.setLineDash([]);
    ctx.strokeRect(0, 0, width, height);

    ctx.restore();
  }, []);

  // Xóa bảng vẽ
  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid(ctx, canvas.width, canvas.height);
    setHasDrawn(false);
  }, [drawGrid]);

  useEffect(() => {
    clearCanvas();
  }, [character, clearCanvas]);

  // Lấy tọa độ chính xác của chuột hoặc ngón tay trên canvas
  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    setHasDrawn(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCoordinates(e);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = strokeWidth;
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCoordinates(e);

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const inks = [
    ["#1a1917", "Mực đen"],
    ["#bb2d2d", "Mực đỏ"],
    ["#2563eb", "Mực xanh"],
  ];

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="relative h-64 w-64 touch-none select-none overflow-hidden rounded-xl border border-ink-200 bg-white sm:h-72 sm:w-72">
        {showGhost && (
          <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
            <span className="font-jp text-[180px] leading-none text-ink-900/[0.08] sm:text-[200px]">{character}</span>
          </div>
        )}
        <canvas
          ref={canvasRef}
          width={288}
          height={288}
          aria-label={`Khung luyện viết chữ ${character} (${romaji})`}
          className="relative z-10 h-full w-full cursor-crosshair"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 text-[13px] font-semibold">
        <button
          type="button"
          onClick={() => setShowGhost(!showGhost)}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 transition-colors ${
            showGhost ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white text-ink-600 hover:bg-ink-50"
          }`}
        >
          <Icon name={showGhost ? "eye" : "eyeOff"} className="h-4 w-4" />
          Chữ mẫu
        </button>
        <div className="flex items-center gap-1 rounded-lg border border-ink-200 bg-white p-1">
          {inks.map(([color, label]) => (
            <button
              key={color}
              type="button"
              onClick={() => setBrushColor(color)}
              title={label}
              className={`h-6 w-6 rounded-md transition ${brushColor === color ? "ring-2 ring-ink-400 ring-offset-1" : "opacity-60 hover:opacity-100"}`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={clearCanvas}
          disabled={!hasDrawn}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3 text-ink-700 hover:bg-ink-50 disabled:opacity-40"
        >
          <Icon name="rotate" className="h-4 w-4" />
          Viết lại
        </button>
      </div>

      {strokeGuide && strokeGuide.length > 0 && (
        <div className="w-full rounded-lg border border-ink-200 p-4">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-400">Thứ tự nét · {strokes} nét</p>
          <ol className="space-y-1.5">
            {strokeGuide.map((guide, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-ink-700">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink-100 text-[11px] font-semibold text-ink-600">{idx + 1}</span>
                {guide.replace(/^Nét \d+:\s*/, "")}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
