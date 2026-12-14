/* ==========================================================================
   GEPE MS Paint Pixel-Brush Engine & Accessories Catalog (256x256 Aliased Space)
   Every accessory is rendered with hard-edged integer pixel strokes, flat fills,
   and sketchy MS Paint squiggles to match GEPE's exact aesthetic.
   ========================================================================== */

(function (global) {
  'use strict';

  // Deterministic pseudo-random helper for consistent hand-drawn wobble
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // Hard-edged MS Paint pixel stamp (no anti-aliasing)
  function stamp(ctx, x, y, size, color) {
    ctx.fillStyle = color;
    const s = Math.max(1, Math.round(size));
    const ox = Math.round(x - s / 2);
    const oy = Math.round(y - s / 2);
    ctx.fillRect(ox, oy, s, s);
  }

  // Bresenham-style pixelated line with optional slight MS Paint mouse wobble
  function pxLine(ctx, x0, y0, x1, y1, size, color, wobble = 0, seed = 1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    ctx.fillStyle = color;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const w = wobble > 0 && i > 0 && i < steps ? (hash(seed + i * 0.73) - 0.5) * wobble : 0;
      const px = Math.round(x0 + dx * t + w);
      const py = Math.round(y0 + dy * t + (wobble > 0 ? (hash(seed + i * 1.37) - 0.5) * wobble : 0));
      stamp(ctx, px, py, size, color);
    }
  }

  // Pixelated polyline
  function pxPolyline(ctx, pts, size, color, closed = false, wobble = 0, seed = 1) {
    for (let i = 0; i < pts.length - 1; i++) {
      pxLine(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], size, color, wobble, seed + i * 19);
    }
    if (closed && pts.length > 2) {
      const last = pts[pts.length - 1];
      pxLine(ctx, last[0], last[1], pts[0][0], pts[0][1], size, color, wobble, seed + pts.length * 19);
    }
  }

  // Scanline hard-pixel polygon fill (0 anti-aliasing!) + optional jagged outline
  function pxPoly(ctx, pts, fillColor, strokeColor = null, strokeSize = 2, wobble = 0, seed = 1) {
    if (fillColor && pts.length >= 3) {
      let minY = Infinity, maxY = -Infinity;
      for (const p of pts) {
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      }
      minY = Math.floor(minY);
      maxY = Math.ceil(maxY);
      ctx.fillStyle = fillColor;
      for (let y = minY; y <= maxY; y++) {
        const nodes = [];
        let j = pts.length - 1;
        for (let i = 0; i < pts.length; i++) {
          const yi = pts[i][1], yj = pts[j][1];
          const xi = pts[i][0], xj = pts[j][0];
          if ((yi < y && yj >= y) || (yj < y && yi >= y)) {
            nodes.push(xi + ((y - yi) / (yj - yi)) * (xj - xi));
          }
          j = i;
        }
        nodes.sort((a, b) => a - b);
        for (let i = 0; i < nodes.length; i += 2) {
          if (i + 1 >= nodes.length) break;
          const xStart = Math.round(nodes[i]);
          const xEnd = Math.round(nodes[i + 1]);
          if (xEnd >= xStart) {
            ctx.fillRect(xStart, y, xEnd - xStart + 1, 1);
          }
        }
      }
    }
    if (strokeColor) {
      pxPolyline(ctx, pts, strokeSize, strokeColor, true, wobble, seed);
    }
  }

  // Pixelated ellipse fill & outline
  function pxEllipse(ctx, cx, cy, rx, ry, fillColor, strokeColor = null, strokeSize = 2) {
    if (fillColor) {
      ctx.fillStyle = fillColor;
      for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) {
        const span = rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)));
        const x0 = Math.round(cx - span);
        const x1 = Math.round(cx + span);
        ctx.fillRect(x0, Math.round(cy + y), x1 - x0 + 1, 1);
      }
    }
    if (strokeColor) {
      const steps = Math.max(20, Math.ceil(Math.PI * (rx + ry)));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        stamp(ctx, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, strokeSize, strokeColor);
      }
    }
  }

  // Pixelated rectangle
  function pxRect(ctx, x, y, w, h, fillColor, strokeColor = null, strokeSize = 2) {
    const rx = Math.round(x), ry = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    if (fillColor) {
      ctx.fillStyle = fillColor;
      ctx.fillRect(rx, ry, rw, rh);
    }
    if (strokeColor) {
      pxPolyline(ctx, [[rx, ry], [rx + rw, ry], [rx + rw, ry + rh], [rx, ry + rh]], strokeSize, strokeColor, true, 0.5, rx + ry);
    }
  }

  // =========================================================================
  // BACKGROUNDS (Rendered in 256x256 space, scaled 4x crisp)
  // =========================================================================

  const BACKGROUNDS = [
    {
      id: 'pepe-sky',
      name: 'Pepe Sky',
      draw(ctx) {
        ctx.fillStyle = '#5BB6FF';
        ctx.fillRect(0, 0, 256, 256);
        ctx.fillStyle = '#9ED8FF';
        ctx.fillRect(0, 128, 256, 128);
        // Comic clouds
        const clouds = [[52, 52, 24], [196, 46, 26], [134, 76, 18]];
        clouds.forEach(([cx, cy, r]) => {
          pxEllipse(ctx, cx, cy, r, r * 0.52, '#FFFFFF', '#121712', 2);
          pxEllipse(ctx, cx - r * 0.45, cy + 4, r * 0.6, r * 0.38, '#FFFFFF');
          pxEllipse(ctx, cx + r * 0.45, cy + 4, r * 0.55, r * 0.36, '#FFFFFF');
        });
        // Rolling Pepe meadow hill
        pxPoly(ctx, [[0, 256], [0, 198], [76, 184], [164, 200], [256, 186], [256, 256]], '#3EB54A', '#121712', 2);
      },
    },
    {
      id: 'sunset-2027',
      name: '2027 Sunset',
      draw(ctx) {
        const bands = ['#FF6A33', '#FF9442', '#FFBD4A', '#FFE066', '#FFF3A8'];
        bands.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.fillRect(0, idx * 52, 256, 54);
        });
        pxEllipse(ctx, 194, 72, 28, 28, '#FFF6B8', '#121712', 2);
        pxPoly(ctx, [[0, 256], [0, 202], [118, 186], [256, 200], [256, 256]], '#2A8F36', '#121712', 2);
      },
    },
    {
      id: 'pepe-green',
      name: 'Pepe Green',
      draw(ctx) {
        ctx.fillStyle = '#3EB54A';
        ctx.fillRect(0, 0, 256, 256);
        const cx = 136, cy = 148;
        for (let i = 0; i < 12; i++) {
          const a0 = (i / 12) * Math.PI * 2;
          const a1 = ((i + 0.45) / 12) * Math.PI * 2;
          pxPoly(
            ctx,
            [
              [cx, cy],
              [cx + Math.cos(a0) * 260, cy + Math.sin(a0) * 260],
              [cx + Math.cos(a1) * 260, cy + Math.sin(a1) * 260],
            ],
            '#54CC5F'
          );
        }
      },
    },
    {
      id: 'meme-gold',
      name: '2027 Gold',
      draw(ctx) {
        ctx.fillStyle = '#FFD43B';
        ctx.fillRect(0, 0, 256, 256);
        for (let i = -256; i < 512; i += 32) {
          pxLine(ctx, i, 0, i + 160, 256, 7, '#FFE57A');
        }
        [[30, 34], [220, 42], [224, 214]].forEach(([x, y]) => {
          pxLine(ctx, x - 6, y, x + 6, y, 2, '#FFFFFF');
          pxLine(ctx, x, y - 6, x, y + 6, 2, '#FFFFFF');
        });
      },
    },
    {
      id: 'white',
      name: 'Clean White',
      draw(ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 256, 256);
      },
    },
    {
      id: 'comic-red',
      name: 'Comic Red',
      draw(ctx) {
        ctx.fillStyle = '#E84838';
        ctx.fillRect(0, 0, 256, 256);
        for (let y = 12; y < 256; y += 22) {
          for (let x = 12; x < 256; x += 22) {
            pxEllipse(ctx, x + (y % 44 === 12 ? 0 : 11), y, 3, 3, '#FF7566');
          }
        }
      },
    },
    {
      id: 'night-mode',
      name: 'Night Mode',
      draw(ctx) {
        ctx.fillStyle = '#121712';
        ctx.fillRect(0, 0, 256, 256);
        [[32, 38], [212, 54], [64, 210], [224, 198], [148, 26]].forEach(([x, y]) => {
          pxLine(ctx, x - 5, y, x + 5, y, 2, '#FFD43B');
          pxLine(ctx, x, y - 5, x, y + 5, 2, '#FFD43B');
        });
      },
    },
    {
      id: 'transparent',
      name: 'Transparent',
      draw(ctx) {
        ctx.clearRect(0, 0, 256, 256);
      },
    },
  ];

  // =========================================================================
  // HATS / HEADWEAR (Calibrated to GEPE's skull slope: left (68,130) -> right (128,123))
  // Sandwiched: IN FRONT OF rear/right horn, BEHIND front/left horn!
  // =========================================================================

  const HATS = [
    { id: 'none', name: 'No Hat', draw() {} },
    {
      id: 'beanie',
      name: 'Alpine Beanie',
      draw(ctx) {
        // Knit terracotta beanie hugging skull curve cleanly
        pxPoly(
          ctx,
          [[66, 128], [64, 102], [78, 82], [100, 75], [120, 82], [131, 100], [129, 124]],
          '#D94B2B',
          '#6E1E0F',
          2,
          1.1,
          11
        );
        // Knit rib squiggles
        pxLine(ctx, 82, 81, 79, 118, 2, '#F07152', 1.0, 12);
        pxLine(ctx, 99, 77, 99, 116, 2, '#A83219', 1.0, 13);
        pxLine(ctx, 115, 82, 117, 115, 2, '#F07152', 1.0, 14);
        // Folded brim cuff following skull angle (left lower, right slightly higher)
        pxPoly(
          ctx,
          [[63, 120], [131, 114], [132, 126], [64, 133]],
          '#B8371B',
          '#59160A',
          2,
          0.9,
          15
        );
        for (let x = 70; x <= 125; x += 9) {
          const t = (x - 64) / 68;
          const yTop = 120 - t * 6;
          pxLine(ctx, x, yTop, x + 1, yTop + 11, 2, '#7D200E', 0.4, x);
        }
        // Pom-pom
        pxEllipse(ctx, 100, 69, 10, 9, '#F6F1E3', '#6E1E0F', 2);
        stamp(ctx, 97, 67, 3, '#FFFFFF');
        stamp(ctx, 104, 71, 2, '#D8CEB8');
      },
    },
    {
      id: 'crown',
      name: 'King Crown',
      draw(ctx) {
        // Tilted gold crown seated firmly onto GEPE's hairline (left y=130 -> right y=124)
        pxPoly(
          ctx,
          [[72, 130], [68, 92], [86, 107], [99, 84], [112, 105], [128, 88], [125, 124]],
          '#FFD23F',
          '#8A5A00',
          2,
          1.0,
          21
        );
        // Base band hugging head slope
        pxLine(ctx, 74, 122, 123, 117, 3, '#FFF29C', 0.6, 22);
        pxLine(ctx, 73, 127, 124, 122, 2, '#C78A00', 0.5, 23);
        // Jewels
        pxRect(ctx, 95, 110, 7, 7, '#E62E2D', '#5C0B0B', 1);
        stamp(ctx, 97, 112, 2, '#FF9E9E');
        pxRect(ctx, 80, 113, 5, 5, '#2B8CFF', '#0D3B75', 1);
        pxRect(ctx, 113, 110, 5, 5, '#22B14C', '#0B4D1E', 1);
        // Tip pearls
        pxEllipse(ctx, 68, 90, 3, 3, '#FFF5C0', '#8A5A00', 1);
        pxEllipse(ctx, 99, 82, 4, 4, '#FFF5C0', '#8A5A00', 1);
        pxEllipse(ctx, 128, 86, 3, 3, '#FFF5C0', '#8A5A00', 1);
      },
    },
    {
      id: 'cowboy',
      name: 'Rodeo Hat',
      draw(ctx) {
        // Brim angled to rest snugly on GEPE's head
        pxPoly(
          ctx,
          [[46, 125], [70, 115], [128, 110], [156, 114], [148, 126], [102, 129], [54, 133]],
          '#B57B42',
          '#4F3013',
          2,
          1.1,
          31
        );
        // Crown dome
        pxPoly(
          ctx,
          [[72, 120], [76, 86], [95, 92], [114, 83], [126, 116]],
          '#C98E52',
          '#4F3013',
          2,
          1.0,
          32
        );
        // Red hatband
        pxPoly(ctx, [[72, 112], [126, 108], [127, 116], [71, 120]], '#D62828', '#5E0E0E', 1);
        pxLine(ctx, 82, 96, 92, 100, 2, '#E6B67E', 0.9, 33);
        pxLine(ctx, 112, 93, 119, 103, 2, '#E6B67E', 0.9, 34);
      },
    },
    {
      id: 'propeller',
      name: 'Propeller Cap',
      draw(ctx) {
        // Dome seated right onto hairline (y=129 left -> y=124 right)
        pxPoly(ctx, [[69, 129], [71, 100], [88, 87], [99, 87], [99, 126]], '#E63946', '#1D1D1D', 2, 0.8, 41);
        pxPoly(ctx, [[99, 87], [116, 88], [128, 100], [128, 124], [99, 126]], '#2A9D8F', '#1D1D1D', 2, 0.8, 42);
        // Yellow front bill extending cleanly over GEPE's brow
        pxPoly(ctx, [[104, 121], [146, 118], [150, 126], [104, 129]], '#F4D35E', '#1D1D1D', 2, 0.8, 43);
        // Propeller stem & blades
        pxLine(ctx, 99, 87, 99, 77, 3, '#444444');
        pxEllipse(ctx, 85, 76, 14, 4, '#FFBE0B', '#1D1D1D', 2);
        pxEllipse(ctx, 113, 76, 14, 4, '#3A86FF', '#1D1D1D', 2);
        pxEllipse(ctx, 99, 76, 4, 4, '#E63946', '#1D1D1D', 1);
      },
    },
    {
      id: 'bucket',
      name: 'Bucket Hat',
      draw(ctx) {
        // Olive bucket hat sitting snugly on head
        pxPoly(ctx, [[72, 120], [76, 89], [122, 86], [127, 117]], '#6B8E55', '#273B1C', 2, 1.0, 51);
        pxPoly(ctx, [[56, 129], [72, 116], [127, 113], [144, 124], [136, 131], [64, 135]], '#587844', '#273B1C', 2, 1.0, 52);
        pxLine(ctx, 64, 127, 136, 122, 1, '#9CC282', 0.7, 53);
        pxLine(ctx, 75, 112, 124, 109, 2, '#E5B23E', 0.6, 54);
      },
    },
    {
      id: 'halo',
      name: 'Saint Halo',
      overFrontHorn: true,
      draw(ctx) {
        pxEllipse(ctx, 92, 68, 34, 10, null, '#D49A00', 5);
        pxEllipse(ctx, 92, 68, 34, 10, null, '#FFE94A', 3);
        pxLine(ctx, 68, 63, 114, 62, 2, '#FFFBE0', 0.8, 61);
      },
    },
  ];

  // =========================================================================
  // GLASSES / EYEWEAR (Anchored to GEPE's Pepe eye at center (104, 150))
  // =========================================================================

  const GLASSES = [
    { id: 'none', name: 'No Glasses', draw() {} },
    {
      id: 'deal',
      name: 'Pixel Shades',
      draw(ctx) {
        // Classic Deal-With-It MS Paint sunglasses
        // Temple arm back toward ear
        pxLine(ctx, 62, 146, 90, 146, 4, '#111111');
        // Main lens block
        pxRect(ctx, 88, 141, 34, 17, '#111111', '#000000', 2);
        pxRect(ctx, 122, 144, 10, 5, '#111111');
        // White pixel glare diagonal
        pxRect(ctx, 94, 144, 4, 4, '#FFFFFF');
        pxRect(ctx, 98, 148, 4, 4, '#FFFFFF');
        pxRect(ctx, 104, 144, 4, 4, '#FFFFFF');
        pxRect(ctx, 108, 148, 4, 4, '#FFFFFF');
      },
    },
    {
      id: 'laser',
      name: 'Laser Eye',
      draw(ctx) {
        // Blazing crude MS Paint laser beam firing out of GEPE's pupil (107, 150)!
        pxPoly(ctx, [[105, 147], [256, 128], [256, 174], [105, 153]], '#FF2A00');
        pxPoly(ctx, [[106, 148], [256, 138], [256, 164], [106, 152]], '#FF8C00');
        pxPoly(ctx, [[107, 149], [256, 146], [256, 156], [107, 151]], '#FFF252');
        // Core flare at eye
        pxEllipse(ctx, 107, 150, 9, 9, '#FF2A00');
        pxEllipse(ctx, 107, 150, 6, 6, '#FF9E00');
        pxEllipse(ctx, 107, 150, 3, 3, '#FFFFFF');
        // Stray MS Paint sparks
        pxLine(ctx, 96, 138, 118, 162, 2, '#FFE600', 1.2, 71);
        pxLine(ctx, 118, 138, 96, 162, 2, '#FF5100', 1.2, 72);
      },
    },
    {
      id: 'monocle',
      name: 'Gold Monocle',
      draw(ctx) {
        // Brass monocle rim + subtle blue glass tint + dangling gold chain
        pxEllipse(ctx, 104, 150, 14, 13, 'rgba(180, 232, 255, 0.28)', '#8A5A00', 4);
        pxEllipse(ctx, 104, 150, 14, 13, null, '#FFD23F', 2);
        pxLine(ctx, 96, 144, 101, 142, 2, '#FFFFFF');
        // Dangling pixel chain down cheek
        const chain = [[91, 156], [86, 168], [84, 182], [87, 196], [82, 210]];
        pxPolyline(ctx, chain, 2, '#E5B23E', false, 1.0, 75);
      },
    },
    {
      id: 'visor',
      name: 'Speed Shades',
      draw(ctx) {
        // Sporty alpine wrap-around red/orange visor shades
        pxLine(ctx, 64, 145, 88, 146, 3, '#1C1C1C');
        pxPoly(ctx, [[86, 142], [126, 139], [130, 152], [116, 158], [88, 156]], '#FF4D1A', '#1A1A1A', 2, 0.8, 81);
        pxPoly(ctx, [[92, 145], [122, 143], [124, 148], [92, 150]], '#FFE14D');
        pxLine(ctx, 96, 145, 114, 144, 2, '#FFFFFF');
      },
    },
    {
      id: 'hearts',
      name: 'Heart Frames',
      draw(ctx) {
        pxLine(ctx, 64, 146, 90, 147, 2, '#9E1444');
        // Heart lens around (105, 150)
        pxEllipse(ctx, 98, 147, 8, 7, '#FF4D8D', '#8C0D3B', 2);
        pxEllipse(ctx, 112, 147, 8, 7, '#FF4D8D', '#8C0D3B', 2);
        pxPoly(ctx, [[90, 149], [120, 149], [105, 164]], '#FF4D8D');
        pxLine(ctx, 91, 150, 105, 164, 2, '#8C0D3B');
        pxLine(ctx, 119, 150, 105, 164, 2, '#8C0D3B');
        stamp(ctx, 96, 146, 3, '#FFD1E3');
        stamp(ctx, 110, 146, 3, '#FFD1E3');
      },
    },
    {
      id: '3d',
      name: '3D Retro',
      draw(ctx) {
        pxLine(ctx, 62, 146, 87, 146, 3, '#F6F1E3');
        pxLine(ctx, 62, 144, 87, 144, 1, '#222222');
        pxRect(ctx, 86, 140, 38, 19, '#F6F1E3', '#222222', 2);
        pxRect(ctx, 90, 144, 14, 11, '#E62E2D', '#222222', 1);
        pxRect(ctx, 106, 144, 14, 11, '#00C8FF', '#222222', 1);
        stamp(ctx, 93, 146, 2, '#FFFFFF');
        stamp(ctx, 109, 146, 2, '#FFFFFF');
      },
    },
  ];

  // =========================================================================
  // CHAINS / NECKWEAR (Anchored across neck (50,196) -> (82,224) -> (108,206))
  // =========================================================================

  const CHAINS = [
    { id: 'none', name: 'No Chain', draw() {} },
    {
      id: 'gold-chain',
      name: 'Gold "G" Chain',
      draw(ctx) {
        // Chunky MS Paint Cuban links draping across the neck
        const links = [
          [53, 198], [59, 206], [66, 213], [74, 219],
          [84, 222], [94, 219], [102, 212], [109, 204],
        ];
        links.forEach(([x, y], i) => {
          pxEllipse(ctx, x, y, 6, 4, '#FFD23F', '#7A4D00', 2);
          stamp(ctx, x - 1, y - 1, 2, '#FFF8C4');
        });
        // Chunky Gold "G" Medallion hanging at (86, 234)
        pxEllipse(ctx, 86, 234, 13, 13, '#FFD23F', '#7A4D00', 2);
        pxEllipse(ctx, 86, 234, 9, 9, '#E5A91E');
        // Pixel "G" letter
        pxPolyline(
          ctx,
          [[91, 229], [82, 229], [80, 234], [82, 239], [91, 239], [91, 234], [86, 234]],
          2,
          '#593600'
        );
        // Sparkle
        pxLine(ctx, 96, 225, 102, 225, 1, '#FFFFFF');
        pxLine(ctx, 99, 222, 99, 228, 1, '#FFFFFF');
      },
    },
    {
      id: 'cowbell',
      name: 'Alpine Bell',
      draw(ctx) {
        // Thick red leather alpine collar strap
        pxPolyline(
          ctx,
          [[51, 197], [65, 212], [84, 220], [102, 213], [110, 205]],
          7,
          '#6B1B10',
          false,
          0.6,
          91
        );
        pxPolyline(
          ctx,
          [[51, 197], [65, 212], [84, 220], [102, 213], [110, 205]],
          4,
          '#C9331E',
          false,
          0.6,
          92
        );
        // Brass alpine goat bell hanging at (88, 234)
        pxPoly(
          ctx,
          [[80, 222], [96, 222], [101, 244], [75, 244]],
          '#E5B23E',
          '#5C3D00',
          2,
          0.9,
          93
        );
        pxLine(ctx, 82, 226, 80, 240, 2, '#FFF0A6');
        pxEllipse(ctx, 88, 245, 4, 3, '#5C3D00');
      },
    },
    {
      id: 'bandana',
      name: 'Red Kerchief',
      draw(ctx) {
        // Classic tied red alpine bandana
        pxPoly(
          ctx,
          [[51, 195], [76, 209], [108, 204], [102, 220], [82, 242], [56, 222]],
          '#D9362B',
          '#5E110C',
          2,
          1.1,
          101
        );
        // White pixel paisley dots
        [[66, 212], [80, 220], [92, 214], [76, 230], [86, 228]].forEach(([x, y]) => {
          stamp(ctx, x, y, 3, '#F6F1E3');
        });
        pxLine(ctx, 56, 202, 98, 212, 2, '#F26B5E', 0.8, 102);
      },
    },
    {
      id: 'iced',
      name: 'Iced Cuban',
      draw(ctx) {
        const links = [
          [53, 198], [60, 207], [68, 215], [78, 221],
          [89, 221], [99, 216], [107, 207],
        ];
        links.forEach(([x, y]) => {
          pxEllipse(ctx, x, y, 6, 4, '#D9F4FF', '#3A586B', 2);
          stamp(ctx, x, y, 2, '#FFFFFF');
          stamp(ctx, x + 2, y + 1, 2, '#73D7FF');
        });
        // Diamond pendant
        pxPoly(ctx, [[86, 223], [96, 233], [86, 246], [76, 233]], '#A8EDFF', '#284C63', 2);
        pxLine(ctx, 82, 232, 90, 232, 2, '#FFFFFF');
        pxLine(ctx, 86, 227, 86, 241, 2, '#FFFFFF');
      },
    },
    {
      id: 'scarf',
      name: 'Alpine Scarf',
      draw(ctx) {
        pxPoly(
          ctx,
          [[48, 194], [112, 200], [110, 216], [52, 214]],
          '#174A2E',
          '#0A2416',
          2,
          1.0,
          111
        );
        // Hanging scarf tail
        pxPoly(
          ctx,
          [[82, 210], [100, 210], [106, 246], [84, 246]],
          '#174A2E',
          '#0A2416',
          2,
          1.0,
          112
        );
        // Gold stripes
        pxLine(ctx, 58, 203, 104, 207, 3, '#E5B23E');
        pxLine(ctx, 85, 224, 102, 224, 3, '#E5B23E');
        pxLine(ctx, 86, 236, 104, 236, 3, '#D94B2B');
      },
    },
    {
      id: 'spiked',
      name: 'Spiked Collar',
      draw(ctx) {
        pxPolyline(ctx, [[51, 198], [67, 212], [85, 220], [105, 210]], 8, '#1A1A1A', false, 0.5, 121);
        // Silver MS Paint spikes
        const spikes = [
          [[56, 206], [48, 214], [62, 212]],
          [[70, 216], [68, 228], [78, 220]],
          [[86, 222], [88, 235], [95, 220]],
          [[100, 214], [109, 222], [107, 210]],
        ];
        spikes.forEach((pts) => {
          pxPoly(ctx, pts, '#D8DEE3', '#222222', 2);
        });
      },
    },
  ];

  // =========================================================================
  // HORN ACCESSORIES — SPLIT INTO REAR-HORN (drawBack) & FRONT-HORN (drawFront)
  // Front (Left) Horn exact chords:
  //   lower-mid (72,116)->(90,110), upper-mid (59,105)->(73,98), near-tip (49,101)->(56,95), tip (40,99)
  // Rear (Right) Horn exact chords:
  //   lower-mid (100,111)->(115,108), upper-mid (91,99)->(104,94), near-tip (83,93)->(92,88), tip (74,90)
  // =========================================================================

  const HORNS = [
    { id: 'none', name: 'Natural Horns', drawBack() {}, drawFront() {} },
    {
      id: 'gold-rings',
      name: 'Gold Horn Rings',
      drawBack(ctx) {
        // Rear (right) horn rings — tuck behind hats!
        pxLine(ctx, 99, 111, 116, 108, 5, '#7A4D00');
        pxLine(ctx, 99, 111, 116, 108, 3, '#FFD23F');
        pxLine(ctx, 90, 99, 105, 94, 5, '#7A4D00');
        pxLine(ctx, 90, 99, 105, 94, 3, '#FFD23F');
        stamp(ctx, 108, 109, 2, '#FFFFFF');
        stamp(ctx, 98, 96, 2, '#FFFFFF');
      },
      drawFront(ctx) {
        // Front (left) horn rings — sit cleanly in front of hats!
        pxLine(ctx, 71, 116, 91, 110, 5, '#7A4D00');
        pxLine(ctx, 71, 116, 91, 110, 3, '#FFD23F');
        pxLine(ctx, 58, 105, 74, 98, 5, '#7A4D00');
        pxLine(ctx, 58, 105, 74, 98, 3, '#FFD23F');
        stamp(ctx, 81, 113, 2, '#FFFFFF');
        stamp(ctx, 66, 101, 2, '#FFFFFF');
      },
    },
    {
      id: 'fire-tips',
      name: 'Fire Horn Tips',
      drawBack(ctx) {
        // Rear horn tip (74, 90) — flame hugs the tip tightly
        pxPoly(ctx, [[90, 91], [74, 93], [59, 85], [70, 81], [62, 72], [83, 79], [92, 86]], '#FF2A00', '#9E0B00', 1);
        pxPoly(ctx, [[86, 89], [74, 90], [67, 84], [79, 81]], '#FF8C00');
        pxPoly(ctx, [[82, 88], [75, 88], [73, 84]], '#FFF04A');
        stamp(ctx, 56, 68, 3, '#FFE135');
      },
      drawFront(ctx) {
        // Front horn tip (40, 99) — flame hugs the tip tightly
        pxPoly(ctx, [[56, 98], [39, 103], [24, 95], [34, 89], [23, 81], [44, 86], [56, 93]], '#FF2A00', '#9E0B00', 1);
        pxPoly(ctx, [[52, 97], [39, 100], [31, 93], [43, 89]], '#FF8C00');
        pxPoly(ctx, [[48, 96], [40, 98], [38, 93]], '#FFF04A');
        stamp(ctx, 20, 74, 3, '#FF6A00');
        stamp(ctx, 43, 77, 2, '#FF2A00');
      },
    },
    {
      id: 'flowers',
      name: 'Horn Daisies',
      drawBack(ctx) {
        // Vine tightly hugging rear horn edges
        pxPolyline(ctx, [[115, 116], [103, 109], [108, 100], [94, 95], [84, 91]], 2, '#1B7A34', false, 0.7, 132);
        [[108, 106], [93, 94]].forEach(([x, y]) => {
          pxEllipse(ctx, x - 4, y, 3, 3, '#FFFFFF', '#7E917B', 1);
          pxEllipse(ctx, x + 4, y, 3, 3, '#FFFFFF', '#7E917B', 1);
          pxEllipse(ctx, x, y - 4, 3, 3, '#FFFFFF', '#7E917B', 1);
          pxEllipse(ctx, x, y + 4, 3, 3, '#FFFFFF', '#7E917B', 1);
          pxEllipse(ctx, x, y, 3, 3, '#FFD23F');
        });
      },
      drawFront(ctx) {
        // Vine tightly hugging front horn edges
        pxPolyline(ctx, [[90, 120], [76, 113], [81, 105], [64, 101], [52, 98]], 2, '#1B7A34', false, 0.7, 131);
        [[78, 111], [57, 100]].forEach(([x, y]) => {
          pxEllipse(ctx, x - 4, y, 3, 3, '#FFFFFF', '#7E917B', 1);
          pxEllipse(ctx, x + 4, y, 3, 3, '#FFFFFF', '#7E917B', 1);
          pxEllipse(ctx, x, y - 4, 3, 3, '#FFFFFF', '#7E917B', 1);
          pxEllipse(ctx, x, y + 4, 3, 3, '#FFFFFF', '#7E917B', 1);
          pxEllipse(ctx, x, y, 3, 3, '#FFD23F');
        });
      },
    },
    {
      id: 'charms',
      name: 'Horn Charms',
      drawBack(ctx) {
        // Snug gold band wrapped around rear horn + hanging star charm
        pxLine(ctx, 89, 98, 103, 93, 4, '#7A4D00');
        pxLine(ctx, 89, 98, 103, 93, 2, '#FFD23F');
        pxLine(ctx, 91, 99, 91, 107, 2, '#FFD23F');
        pxPoly(ctx, [[91, 105], [94, 111], [99, 112], [94, 115], [96, 120], [91, 117], [86, 120], [88, 115], [83, 112], [88, 111]], '#FFE135', '#8A5A00', 1);
      },
      drawFront(ctx) {
        // Snug gold band wrapped around front horn + hanging emerald charm
        pxLine(ctx, 57, 104, 72, 98, 4, '#7A4D00');
        pxLine(ctx, 57, 104, 72, 98, 2, '#FFD23F');
        pxLine(ctx, 59, 105, 59, 115, 2, '#FFD23F');
        pxPoly(ctx, [[59, 113], [64, 120], [59, 127], [54, 120]], '#22B14C', '#0A4D1F', 1);
        stamp(ctx, 59, 118, 2, '#A8FFC0');
      },
    },
    {
      id: 'barbed',
      name: 'Barbed Wire',
      drawBack(ctx) {
        // Coils hugging rear horn
        const wraps = [
          [100, 116, 117, 110],
          [94, 105, 110, 98],
          [85, 95, 99, 89],
        ];
        wraps.forEach(([x0, y0, x1, y1], i) => {
          pxLine(ctx, x0, y0, x1, y1, 2, '#2B3036', 0.8, 145 + i);
          const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
          pxLine(ctx, mx - 4, my - 4, mx + 4, my + 4, 2, '#14171A');
          pxLine(ctx, mx + 4, my - 4, mx - 4, my + 4, 2, '#99A4AD');
        });
      },
      drawFront(ctx) {
        // Coils hugging front horn
        const wraps = [
          [75, 122, 93, 114],
          [66, 111, 83, 103],
          [53, 103, 66, 96],
        ];
        wraps.forEach(([x0, y0, x1, y1], i) => {
          pxLine(ctx, x0, y0, x1, y1, 2, '#2B3036', 0.8, 140 + i);
          const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
          pxLine(ctx, mx - 4, my - 4, mx + 4, my + 4, 2, '#14171A');
          pxLine(ctx, mx + 4, my - 4, mx - 4, my + 4, 2, '#99A4AD');
        });
      },
    },
    {
      id: 'pennants',
      name: 'Summit Flags',
      drawBack(ctx) {
        // Strap tied around rear horn near tip + pennant mast
        pxLine(ctx, 81, 93, 91, 88, 3, '#4A3219');
        pxLine(ctx, 84, 90, 79, 66, 2, '#4A3219');
        pxPoly(ctx, [[79, 66], [55, 72], [81, 79]], '#FFD43B', '#5C3D00', 2);
        stamp(ctx, 69, 72, 3, '#121712');
      },
      drawFront(ctx) {
        // Strap tied around front horn near tip + pennant mast
        pxLine(ctx, 47, 101, 56, 95, 3, '#4A3219');
        pxLine(ctx, 50, 97, 44, 74, 2, '#4A3219');
        pxPoly(ctx, [[44, 74], [21, 80], [46, 87]], '#E84838', '#59160A', 2);
        stamp(ctx, 35, 80, 3, '#FFFFFF');
      },
    },
  ];

  // =========================================================================
  // MOUTH / EXTRAS (Anchored INSIDE GEPE's mouth line (205..214, 198)
  // with a subtle upper-lip green grip stroke so items clearly come OUT of the mouth!)
  // =========================================================================

  function drawUpperLipGrip(ctx, x, y) {
    // Tiny Pepe-green upper lip + dark mouth crease overlapping the gripped base
    pxLine(ctx, x - 3, y - 2, x + 5, y - 1, 3, '#22B14C');
    pxLine(ctx, x - 4, y, x + 4, y + 1, 1, '#126B2B');
  }

  const EXTRAS = [
    { id: 'none', name: 'Nothing', draw() {} },
    {
      id: 'daisy',
      name: 'Daisy Stem',
      draw(ctx) {
        // Stem gripped inside mouth at (204, 197), extending out & down-right
        pxLine(ctx, 204, 197, 232, 211, 3, '#125924', 0.6, 151);
        pxLine(ctx, 204, 197, 232, 211, 2, '#3FE062', 0.6, 152);
        drawUpperLipGrip(ctx, 206, 197);
        const cx = 234, cy = 212;
        pxEllipse(ctx, cx - 6, cy, 4, 3, '#FFFFFF', '#596B59', 1);
        pxEllipse(ctx, cx + 6, cy, 4, 3, '#FFFFFF', '#596B59', 1);
        pxEllipse(ctx, cx, cy - 6, 3, 4, '#FFFFFF', '#596B59', 1);
        pxEllipse(ctx, cx, cy + 6, 3, 4, '#FFFFFF', '#596B59', 1);
        pxEllipse(ctx, cx, cy, 4, 4, '#FFD23F', '#8A5A00', 1);
      },
    },
    {
      id: 'wheat',
      name: 'Hay Stalk',
      draw(ctx) {
        // Stalk gripped firmly in mouth at (203, 197)
        pxLine(ctx, 203, 197, 240, 208, 3, '#7A4D00', 0.6, 160);
        pxLine(ctx, 203, 197, 240, 208, 2, '#F7CE5B', 0.6, 161);
        drawUpperLipGrip(ctx, 205, 197);
        for (let i = 0; i < 4; i++) {
          const x = 223 + i * 5;
          const y = 203 + i * 1.5;
          pxEllipse(ctx, x, y - 3, 3, 2, '#FFD84D', '#8A5A00', 1);
          pxEllipse(ctx, x - 1, y + 3, 3, 2, '#FFD84D', '#8A5A00', 1);
        }
      },
    },
    {
      id: 'bubblegum',
      name: 'Bubble Gum',
      draw(ctx) {
        pxEllipse(ctx, 224, 204, 15, 14, '#FF7EB6', '#A8245E', 2);
        pxEllipse(ctx, 219, 199, 4, 3, '#FFD6E8');
        stamp(ctx, 217, 198, 2, '#FFFFFF');
      },
    },
    {
      id: 'stogie',
      name: 'Meme Cigar',
      draw(ctx) {
        // Cigar butt tucked into mouth at (203, 197)
        pxPoly(ctx, [[202, 195], [233, 203], [231, 210], [201, 202]], '#7A4624', '#2B1406', 2);
        pxLine(ctx, 214, 200, 212, 205, 2, '#FFD23F'); // gold cigar band
        pxRect(ctx, 229, 203, 5, 7, '#555555');
        pxRect(ctx, 232, 204, 3, 5, '#FF4D1A');
        drawUpperLipGrip(ctx, 205, 197);
        // Rising smoke wisps
        pxPolyline(ctx, [[237, 197], [241, 189], [236, 181], [243, 172]], 2, '#D0D0D0', false, 1.1, 171);
        pxPolyline(ctx, [[243, 193], [248, 184], [245, 175]], 2, '#EBEBEB', false, 0.9, 172);
      },
    },
    {
      id: 'whistle',
      name: 'Trail Whistle',
      draw(ctx) {
        // Mouthpiece tucked inside lips at (204, 197)
        pxPoly(ctx, [[203, 196], [227, 195], [231, 204], [219, 208], [203, 201]], '#FFD23F', '#7A4D00', 2);
        pxEllipse(ctx, 223, 202, 4, 4, '#E5A91E', '#7A4D00', 1);
        stamp(ctx, 217, 198, 2, '#FFFFFF');
        drawUpperLipGrip(ctx, 206, 197);
      },
    },
  ];

  // Category Registry with thumbnail zoom boxes (in 256x256 space)
  const CATEGORIES = [
    { id: 'backgrounds', label: 'Background', items: BACKGROUNDS, crop: [0, 0, 256, 256] },
    { id: 'hats', label: 'Hats', items: HATS, crop: [36, 48, 128, 128] },
    { id: 'glasses', label: 'Glasses', items: GLASSES, crop: [58, 114, 120, 120] },
    { id: 'chains', label: 'Chains', items: CHAINS, crop: [38, 168, 96, 96] },
    { id: 'horns', label: 'Horn Gear', items: HORNS, crop: [16, 56, 124, 124] },
    { id: 'extras', label: 'Mouth', items: EXTRAS, crop: [176, 160, 80, 80] },
  ];

  global.GEPE_CATALOG = {
    CATEGORIES,
    BACKGROUNDS,
    HATS,
    GLASSES,
    CHAINS,
    HORNS,
    EXTRAS,
  };
})(window);
