import { useEffect, useRef, useState } from "react";

interface ImageCropDialogProps {
  file: File;
  onConfirm: (cropped: File) => void;
  onCancel: () => void;
}

const OUTPUT_SIZE = 512; // final square dimension in px
const OUTPUT_QUALITY = 0.85; // JPEG quality 0-1

export default function ImageCropDialog({
  file,
  onConfirm,
  onCancel,
}: ImageCropDialogProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  // Crop window state — fractions (0..1) of the image
  const [crop, setCrop] = useState({ x: 0.15, y: 0.15, size: 0.7 });

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  /* Load the image. Defer revocation so Strict Mode remounts
     and in-flight <img> decodes can finish safely. */
  useEffect(() => {
    if (!file) return;

    setLoaded(false);
    setError("");

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      // Guard against a stale load from a previous file
      if (img.src !== url) return;
      imgRef.current = img;
      setLoaded(true);
    };

    img.onerror = () => {
      if (img.src !== url) return;
      setError("Could not load this image.");
    };

    img.src = url;

    return () => {
      // Delay revocation so the browser has time to finish decoding
      // and so Strict Mode's double-invoke doesn't kill the URL mid-load.
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      // Only clear ref if it points to this load
      if (imgRef.current === img) imgRef.current = null;
    };
  }, [file]);

  /* Redraw whenever crop changes or the image becomes ready */
  useEffect(() => {
    if (loaded) drawCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crop, loaded]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const maxW = 420;
    const maxH = 420;
    const ratio = Math.min(maxW / img.width, maxH / img.height);
    const w = Math.round(img.width * ratio);
    const h = Math.round(img.height * ratio);

    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const cropPx = crop.size * w;
    const cx = crop.x * w;
    const cy = crop.y * h;

    // Dim outside the crop square
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, w, cy);
    ctx.fillRect(0, cy + cropPx, w, h - (cy + cropPx));
    ctx.fillRect(0, cy, cx, cropPx);
    ctx.fillRect(cx + cropPx, cy, w - (cx + cropPx), cropPx);

    // Crop border
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, cropPx, cropPx);

    // Rule-of-thirds guides
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 3; i++) {
      const gx = cx + (cropPx / 3) * i;
      const gy = cy + (cropPx / 3) * i;
      ctx.beginPath();
      ctx.moveTo(gx, cy);
      ctx.lineTo(gx, cy + cropPx);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, gy);
      ctx.lineTo(cx + cropPx, gy);
      ctx.stroke();
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    if (
      px >= crop.x &&
      px <= crop.x + crop.size &&
      py >= crop.y &&
      py <= crop.y + crop.size
    ) {
      dragRef.current = {
        active: true,
        startX: px,
        startY: py,
        originX: crop.x,
        originY: crop.y,
      };
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const dx = px - dragRef.current.startX;
    const dy = py - dragRef.current.startY;

    let newX = dragRef.current.originX + dx;
    let newY = dragRef.current.originY + dy;

    newX = Math.max(0, Math.min(1 - crop.size, newX));
    newY = Math.max(0, Math.min(1 - crop.size, newY));

    setCrop((c) => ({ ...c, x: newX, y: newY }));
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const handleConfirm = async () => {
    const img = imgRef.current;
    if (!img) return;

    const sx = crop.x * img.width;
    const sy = crop.y * img.height;
    const sSize = crop.size * Math.min(img.width, img.height);

    const out = document.createElement("canvas");
    out.width = OUTPUT_SIZE;
    out.height = OUTPUT_SIZE;
    const ctx = out.getContext("2d");
    if (!ctx) return;

    // White background for transparent PNGs
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

    ctx.drawImage(
      img,
      sx,
      sy,
      sSize,
      sSize,
      0,
      0,
      OUTPUT_SIZE,
      OUTPUT_SIZE,
    );

    const blob: Blob | null = await new Promise((resolve) =>
      out.toBlob((b) => resolve(b), "image/jpeg", OUTPUT_QUALITY),
    );

    if (!blob) {
      setError("Could not crop this image. Try another file.");
      return;
    }

    const croppedFile = new File(
      [blob],
      file.name.replace(/\.[^.]+$/, "") + "-cropped.jpg",
      { type: "image/jpeg" },
    );

    onConfirm(croppedFile);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-title"
    >
      <div className="fixed inset-0 bg-black/70" onClick={onCancel} />

      <div className="relative w-full max-w-lg rounded-2xl border border-line bg-surface p-5 shadow-xl">
        <h3
          id="crop-title"
          className="mb-1 text-lg font-semibold text-ink-900"
        >
          Crop your photo
        </h3>
        <p className="mb-4 text-xs text-ink-600">
          Drag the square to reposition. Use the slider to zoom the crop.
          The result will be a square JPEG (~{OUTPUT_SIZE}×{OUTPUT_SIZE}).
        </p>

        {error ? (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <>
            <div className="mb-4 flex min-h-[200px] justify-center">
              <canvas
                ref={canvasRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="max-w-full touch-none rounded-lg border border-line"
                style={{ cursor: "grab" }}
              />
            </div>

            <label className="mb-4 flex items-center gap-3 text-xs text-ink-700">
              <span className="w-16 shrink-0">Zoom</span>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.01}
                value={crop.size}
                onChange={(e) => {
                  const size = parseFloat(e.target.value);
                  setCrop((c) => ({
                    ...c,
                    size,
                    x: Math.min(c.x, 1 - size),
                    y: Math.min(c.y, 1 - size),
                  }));
                }}
                className="flex-1"
              />
            </label>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!loaded}
                className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
              >
                Use this crop
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}