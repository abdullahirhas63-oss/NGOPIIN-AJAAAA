import { useMemo } from 'react';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label?: string;
}

/**
 * Generates a deterministic scannable-style QR matrix SVG offline
 * so demo QRIS payments and receipt traceability codes always render cleanly.
 */
export function QrCodeSvg({ value, size = 180, label = 'Kode QR' }: QrCodeSvgProps) {
  const modules = 25;

  const matrix = useMemo(() => {
    const grid: boolean[][] = Array.from({ length: modules }, () =>
      Array.from({ length: modules }, () => false)
    );

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isOuter = r === 0 || r === 6 || c === 0 || c === 6;
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = isOuter || isInner;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, modules - 7);
    drawFinder(modules - 7, 0);

    // Alignment pattern bottom-right
    for (let r = 16; r <= 20; r++) {
      for (let c = 16; c <= 20; c++) {
        const isEdge = r === 16 || r === 20 || c === 16 || c === 20;
        const isCenter = r === 18 && c === 18;
        grid[r][c] = isEdge || isCenter;
      }
    }

    // Timing patterns
    for (let i = 8; i < modules - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    // Deterministic hash fill for remaining data cells
    let seed = 2166136261;
    for (let i = 0; i < value.length; i++) {
      seed ^= value.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    const isReserved = (r: number, c: number) => {
      if (r < 8 && c < 8) return true;
      if (r < 8 && c >= modules - 8) return true;
      if (r >= modules - 8 && c < 8) return true;
      if (r >= 16 && r <= 20 && c >= 16 && c <= 20) return true;
      if (r === 6 || c === 6) return true;
      return false;
    };

    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        if (!isReserved(r, c)) {
          seed ^= (r * 31 + c * 17) & 0xff;
          seed = Math.imul(seed, 16777619);
          grid[r][c] = (seed >>> 0) % 100 < 52;
        }
      }
    }

    return grid;
  }, [value]);

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`-2 -2 ${modules + 4} ${modules + 4}`}
      width={size}
      height={size}
      className="bg-white block"
      shapeRendering="crispEdges"
    >
      <rect x={-2} y={-2} width={modules + 4} height={modules + 4} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((filled, c) =>
          filled ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#002312" /> : null
        )
      )}
    </svg>
  );
}
