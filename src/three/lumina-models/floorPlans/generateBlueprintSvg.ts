/**
 * ============================================================================
 * THE LUMINA — 2D BLUEPRINT SVG GENERATOR
 * ============================================================================
 * Generates an architectural SVG blueprint directly from TypeA1FloorPlanData.
 * Coordinates are 1:1 with physical centimetres (1 unit = 1 cm).
 * ============================================================================
 */

import type { RoomSpaceSpec, TypeA1FloorPlanData, WallOpeningSpec, WallSegmentSpec } from './typeA1Plan';

export interface BlueprintSvgOptions {
  width?: number | string;
  height?: number | string;
  showGrid?: boolean;
  showDimensions?: boolean;
  showLabels?: boolean;
  showDoorSwings?: boolean;
  showFurnitureOutlines?: boolean;
  theme?: 'blueprint-dark' | 'cad-white';
}

const CATEGORY_COLORS_DARK: Record<string, { fill: string; stroke: string; text: string }> = {
  living: { fill: 'rgba(245, 158, 11, 0.08)', stroke: '#F59E0B', text: '#FDE68A' },
  dining: { fill: 'rgba(217, 119, 6, 0.08)', stroke: '#D97706', text: '#FCD34D' },
  bedroom: { fill: 'rgba(59, 130, 246, 0.08)', stroke: '#3B82F6', text: '#93C5FD' },
  kitchen: { fill: 'rgba(16, 185, 129, 0.08)', stroke: '#10B981', text: '#6EE7B7' },
  utility: { fill: 'rgba(20, 184, 166, 0.08)', stroke: '#14B8A6', text: '#5EEAD4' },
  toilet: { fill: 'rgba(99, 102, 241, 0.08)', stroke: '#6366F1', text: '#A5B4FC' },
  dressing: { fill: 'rgba(168, 85, 247, 0.08)', stroke: '#A855F7', text: '#D8B4FE' },
  balcony: { fill: 'rgba(34, 197, 94, 0.10)', stroke: '#22C55E', text: '#86EFAC' },
};

export function generateBlueprintSvg(
  data: TypeA1FloorPlanData,
  options: BlueprintSvgOptions = {}
): string {
  const {
    showGrid = true,
    showDimensions = true,
    showLabels = true,
    showDoorSwings = true,
  } = options;

  const bbox = data.boundary.boundingBox;
  const padLeft = 140;
  const padRight = 140;
  const padTop = 140;
  const padBottom = 220; // Extra room for title block

  const minX = bbox.x - padLeft;
  const minY = bbox.y - padTop;
  const totalW = bbox.width + padLeft + padRight;
  const totalH = bbox.length + padTop + padBottom;

  const svgParts: string[] = [];

  // Header & Definitions
  svgParts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${totalW} ${totalH}" width="100%" height="100%" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">`
  );

  // Style sheet
  svgParts.push(`
  <defs>
    <!-- Drafting grid pattern -->
    <pattern id="grid-minor" width="50" height="50" patternUnits="userSpaceOnUse">
      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#1E293B" stroke-width="0.75" stroke-opacity="0.5"/>
    </pattern>
    <pattern id="grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
      <rect width="100" height="100" fill="url(#grid-minor)" />
      <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#334155" stroke-width="1.2" stroke-opacity="0.6"/>
    </pattern>

    <!-- Wall hatch pattern for structural walls -->
    <pattern id="wall-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="8" stroke="#475569" stroke-width="1.5" />
    </pattern>

    <!-- Drop shadow for title block -->
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <!-- Deep Slate Blueprint Background -->
  <rect x="${minX}" y="${minY}" width="${totalW}" height="${totalH}" fill="#090E17"/>
`);

  // Drafting grid
  if (showGrid) {
    svgParts.push(
      `  <rect x="${minX}" y="${minY}" width="${totalW}" height="${totalH}" fill="url(#grid-major)"/>`
    );
  }

  // Apartment Boundary Outline (dashed guide)
  const boundaryPoints = data.boundary.polygon.map((p) => `${p.x},${p.y}`).join(' ');
  svgParts.push(`
  <!-- Outer Apartment Envelope -->
  <polygon points="${boundaryPoints}" fill="none" stroke="#38BDF8" stroke-width="1" stroke-dasharray="8 4" stroke-opacity="0.35"/>
`);

  // Rooms Layer
  svgParts.push(`  <!-- 15 Individual Room Spaces -->\n  <g id="rooms-layer">`);
  for (const room of data.rooms) {
    const pts = room.polygon.map((p) => `${p.x},${p.y}`).join(' ');
    const colors = CATEGORY_COLORS_DARK[room.category] || {
      fill: 'rgba(148, 163, 184, 0.08)',
      stroke: '#94A3B8',
      text: '#E2E8F0',
    };
    const isProvisional = room.status === 'provisional-requires-verification';
    const strokeDash = isProvisional ? 'stroke-dasharray="4 3"' : '';

    svgParts.push(`    <g id="${room.id}" class="room-group">
      <polygon points="${pts}" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="${isProvisional ? '1.5' : '1'}" stroke-opacity="0.8" ${strokeDash}/>`);

    // Room Label & Number Pill
    if (showLabels) {
      const isNarrow = room.bounds.width < 180 || room.bounds.length < 180;
      const titleSize = isNarrow ? 12 : 15;
      const pillW = 24;
      const pillH = 16;

      svgParts.push(`      <!-- Room Title & Identifier -->
      <g transform="translate(${room.labelPosition.x}, ${room.labelPosition.y - (isNarrow ? 6 : 14)})">
        <!-- Number pill -->
        <rect x="${-pillW / 2}" y="-20" width="${pillW}" height="${pillH}" rx="3" fill="${colors.stroke}" fill-opacity="0.25" stroke="${colors.stroke}" stroke-width="1"/>
        <text x="0" y="-8" text-anchor="middle" fill="${colors.text}" font-size="10" font-weight="700">${room.number}</text>
        <text x="0" y="2" text-anchor="middle" fill="#F8FAFC" font-size="${titleSize}" font-weight="600" letter-spacing="0.4">${room.name.toUpperCase()}</text>
      </g>`);
    }

    if (isProvisional) {
      svgParts.push(`      <!-- Provisional badge -->
      <g transform="translate(${room.labelPosition.x}, ${room.labelPosition.y - 38})">
        <rect x="-65" y="-12" width="130" height="15" rx="3" fill="#EAB308" fill-opacity="0.2" stroke="#EAB308" stroke-width="0.8"/>
        <text x="0" y="-1" text-anchor="middle" fill="#FDE047" font-size="8" font-weight="700" letter-spacing="0.3">ARCHITECTURAL VERIFICATION</text>
      </g>`);
    }

    // Dimension tags inside rooms
    if (showDimensions && room.dimensions.printedLabel) {
      const isNarrow = room.bounds.width < 180 || room.bounds.length < 180;
      const dimY = room.labelPosition.y + (isNarrow ? 18 : 22);
      const areaY = room.labelPosition.y + (isNarrow ? 32 : 38);
      const dimSize = isNarrow ? 11 : 13;
      const areaSize = isNarrow ? 10 : 11;

      svgParts.push(`      <!-- Dimension Callout -->
      <text x="${room.labelPosition.x}" y="${dimY}" text-anchor="middle" fill="#94A3B8" font-size="${dimSize}" font-weight="500">${room.dimensions.printedLabel}</text>
      <text x="${room.labelPosition.x}" y="${areaY}" text-anchor="middle" fill="#64748B" font-size="${areaSize}" font-weight="400">${room.dimensions.areaSqM.toFixed(2)} sq.m (${(room.dimensions.areaSqM * 10.7639).toFixed(1)} sq.ft)</text>`);
    }

    svgParts.push(`    </g>`);
  }
  svgParts.push(`  </g>`);

  // Walls Layer
  svgParts.push(`\n  <!-- Wall Segments Layer -->\n  <g id="walls-layer">`);
  for (const wall of data.walls) {
    const strokeWidth = wall.thicknessCm;
    const strokeColor = wall.isExterior ? '#0284C7' : '#475569';
    const cap = 'round';
    svgParts.push(
      `    <line id="${wall.id}" x1="${wall.start.x}" y1="${wall.start.y}" x2="${wall.end.x}" y2="${wall.end.y}" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="${cap}" stroke-opacity="0.95"/>`
    );
  }
  svgParts.push(`  </g>`);

  // Wall Openings Layer (Doors, Windows, Sliding Doors, Archways)
  svgParts.push(`\n  <!-- Wall Openings & Windows Layer -->\n  <g id="openings-layer">`);
  for (const wall of data.walls) {
    for (const op of wall.openings) {
      renderOpening(op, svgParts, showDoorSwings);
    }
  }
  svgParts.push(`  </g>`);

  // Compass Rose (North Arrow)
  const compassX = minX + totalW - 100;
  const compassY = minY + 90;
  svgParts.push(`
  <!-- North Arrow Compass -->
  <g id="compass" transform="translate(${compassX}, ${compassY})">
    <circle cx="0" cy="0" r="32" fill="#0B132B" stroke="#38BDF8" stroke-width="1.5" stroke-opacity="0.6"/>
    <!-- North Arrow Needle -->
    <polygon points="0,-26 7,-4 0,0" fill="#EF4444"/>
    <polygon points="0,-26 -7,-4 0,0" fill="#DC2626"/>
    <!-- South Arrow Needle -->
    <polygon points="0,26 7,4 0,0" fill="#94A3B8"/>
    <polygon points="0,26 -7,4 0,0" fill="#64748B"/>
    <!-- Cardinal Labels -->
    <text x="0" y="-30" text-anchor="middle" fill="#EF4444" font-size="12" font-weight="800">N</text>
    <text x="0" y="38" text-anchor="middle" fill="#94A3B8" font-size="10" font-weight="600">S</text>
    <text x="36" y="4" text-anchor="start" fill="#94A3B8" font-size="10" font-weight="600">E</text>
    <text x="-36" y="4" text-anchor="end" fill="#94A3B8" font-size="10" font-weight="600">W</text>
  </g>
`);

  // Metric Scale Bar
  const scaleX = minX + 60;
  const scaleY = minY + 90;
  svgParts.push(`
  <!-- Metric Scale Bar (1:50) -->
  <g id="scale-bar" transform="translate(${scaleX}, ${scaleY})">
    <text x="0" y="-12" fill="#94A3B8" font-size="11" font-weight="600" letter-spacing="0.5">METRIC SCALE (1 unit = 1 cm)</text>
    <!-- 0 to 5 metres (0 to 500 cm) -->
    <rect x="0" y="0" width="500" height="6" fill="#1E293B" stroke="#38BDF8" stroke-width="1"/>
    <rect x="0" y="0" width="100" height="6" fill="#38BDF8"/>
    <rect x="200" y="0" width="100" height="6" fill="#38BDF8"/>
    <rect x="400" y="0" width="100" height="6" fill="#38BDF8"/>
    <!-- Ticks -->
    <line x1="0" y1="0" x2="0" y2="12" stroke="#38BDF8" stroke-width="1"/>
    <line x1="100" y1="0" x2="100" y2="12" stroke="#38BDF8" stroke-width="1"/>
    <line x1="200" y1="0" x2="200" y2="12" stroke="#38BDF8" stroke-width="1"/>
    <line x1="300" y1="0" x2="300" y2="12" stroke="#38BDF8" stroke-width="1"/>
    <line x1="400" y1="0" x2="400" y2="12" stroke="#38BDF8" stroke-width="1"/>
    <line x1="500" y1="0" x2="500" y2="12" stroke="#38BDF8" stroke-width="1"/>
    <!-- Tick labels -->
    <text x="0" y="24" text-anchor="middle" fill="#94A3B8" font-size="10">0</text>
    <text x="100" y="24" text-anchor="middle" fill="#94A3B8" font-size="10">1m</text>
    <text x="200" y="24" text-anchor="middle" fill="#94A3B8" font-size="10">2m</text>
    <text x="300" y="24" text-anchor="middle" fill="#94A3B8" font-size="10">3m</text>
    <text x="400" y="24" text-anchor="middle" fill="#94A3B8" font-size="10">4m</text>
    <text x="500" y="24" text-anchor="middle" fill="#94A3B8" font-size="10">5m</text>
  </g>
`);

  // Blueprint Title Block at Bottom
  const titleX = minX + 50;
  const titleY = minY + totalH - 180;
  const titleW = totalW - 100;
  const titleH = 150;

  svgParts.push(`
  <!-- Architectural Title Block -->
  <g id="title-block" transform="translate(${titleX}, ${titleY})" filter="url(#shadow)">
    <rect x="0" y="0" width="${titleW}" height="${titleH}" rx="8" fill="#0B132B" stroke="#1E3A8A" stroke-width="1.5"/>
    <rect x="0" y="0" width="${titleW}" height="4" fill="#38BDF8"/>

    <!-- Left: Project & Unit Brand -->
    <text x="28" y="36" fill="#38BDF8" font-size="11" font-weight="700" letter-spacing="1.5">PNR HOMES PVT. LTD. · ARCHITECTURAL REPOSITORY</text>
    <text x="28" y="64" fill="#F8FAFC" font-size="22" font-weight="700" letter-spacing="0.5">THE LUMINA — TYPE A(1) 3-BHK APARTMENT</text>
    <text x="28" y="88" fill="#94A3B8" font-size="13" font-weight="400">Verified Architectural 2D Coordinate Data · Typical Floors 04 to 12 · 15 Documented Spaces</text>

    <!-- Divider Line -->
    <line x1="${titleW - 460}" y1="18" x2="${titleW - 460}" y2="${titleH - 18}" stroke="#1E293B" stroke-width="1.5"/>

    <!-- Right: Certified RERA Schedule of Areas -->
    <text x="${titleW - 435}" y="36" fill="#38BDF8" font-size="11" font-weight="700" letter-spacing="1">CERTIFIED RERA STATS (CAD DRAWING):</text>

    <text x="${titleW - 435}" y="60" fill="#E2E8F0" font-size="13" font-weight="500">RERA Carpet Area:</text>
    <text x="${titleW - 275}" y="60" fill="#38BDF8" font-size="13" font-weight="700">${data.boundary.reraCarpetSqFt.toLocaleString()} sq. ft.</text>
    <text x="${titleW - 190}" y="60" fill="#64748B" font-size="11">(106.00 sq.m)</text>

    <text x="${titleW - 435}" y="82" fill="#E2E8F0" font-size="13" font-weight="500">Exclusive Balcony Area:</text>
    <text x="${titleW - 275}" y="82" fill="#38BDF8" font-size="13" font-weight="700">${data.boundary.exclusiveBalconySqFt} sq. ft.</text>
    <text x="${titleW - 190}" y="82" fill="#64748B" font-size="11">(4.92 sq.m · Balcony 1)</text>

    <text x="${titleW - 435}" y="104" fill="#E2E8F0" font-size="13" font-weight="500">Plinth Area:</text>
    <text x="${titleW - 275}" y="104" fill="#E2E8F0" font-size="13" font-weight="700">${data.boundary.plinthSqFt.toLocaleString()} sq. ft.</text>
    <text x="${titleW - 190}" y="104" fill="#64748B" font-size="11">(119.57 sq.m)</text>

    <text x="${titleW - 435}" y="126" fill="#E2E8F0" font-size="13" font-weight="500">Super Built-Up Area:</text>
    <text x="${titleW - 275}" y="126" fill="#FCD34D" font-size="13" font-weight="700">${data.boundary.superBuiltUpSqFt.toLocaleString()} sq. ft.</text>
    <text x="${titleW - 190}" y="126" fill="#64748B" font-size="11">(149.57 sq.m)</text>
  </g>
`);

  svgParts.push(`</svg>`);

  return svgParts.join('\n');
}

function renderOpening(op: WallOpeningSpec, svgParts: string[], showDoorSwings: boolean) {
  const dx = op.end.x - op.start.x;
  const dy = op.end.y - op.start.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  const midX = (op.start.x + op.end.x) / 2;
  const midY = (op.start.y + op.end.y) / 2;
  const isHorizontal = Math.abs(dx) > Math.abs(dy);

  if (op.kind === 'window' || op.kind === 'ventilator') {
    // Window: Clear wall opening with cyan double glazing lines
    const isVent = op.kind === 'ventilator';
    const glassColor = isVent ? '#A5B4FC' : '#38BDF8';
    const frameColor = '#E2E8F0';

    if (isHorizontal) {
      const x1 = Math.min(op.start.x, op.end.x);
      const x2 = Math.max(op.start.x, op.end.x);
      const y = op.start.y;
      svgParts.push(`    <!-- Window / Vent ${op.id} -->
      <rect x="${x1}" y="${y - 8}" width="${x2 - x1}" height="16" fill="#090E17" stroke="none"/>
      <line x1="${x1}" y1="${y - 4}" x2="${x2}" y2="${y - 4}" stroke="${glassColor}" stroke-width="2.5"/>
      <line x1="${x1}" y1="${y + 4}" x2="${x2}" y2="${y + 4}" stroke="${glassColor}" stroke-width="2.5"/>
      <line x1="${x1}" y1="${y - 8}" x2="${x1}" y2="${y + 8}" stroke="${frameColor}" stroke-width="2"/>
      <line x1="${x2}" y1="${y - 8}" x2="${x2}" y2="${y + 8}" stroke="${frameColor}" stroke-width="2"/>`);
    } else {
      const y1 = Math.min(op.start.y, op.end.y);
      const y2 = Math.max(op.start.y, op.end.y);
      const x = op.start.x;
      svgParts.push(`    <!-- Window / Vent ${op.id} -->
      <rect x="${x - 8}" y="${y1}" width="16" height="${y2 - y1}" fill="#090E17" stroke="none"/>
      <line x1="${x - 4}" y1="${y1}" x2="${x - 4}" y2="${y2}" stroke="${glassColor}" stroke-width="2.5"/>
      <line x1="${x + 4}" y1="${y1}" x2="${x + 4}" y2="${y2}" stroke="${glassColor}" stroke-width="2.5"/>
      <line x1="${x - 8}" y1="${y1}" x2="${x + 8}" y2="${y1}" stroke="${frameColor}" stroke-width="2"/>
      <line x1="${x - 8}" y1="${y2}" x2="${x + 8}" y2="${y2}" stroke="${frameColor}" stroke-width="2"/>`);
    }
  } else if (op.kind === 'sliding-door') {
    // Sliding door: double overlapping glazed lines
    if (!isHorizontal) {
      const y1 = Math.min(op.start.y, op.end.y);
      const y2 = Math.max(op.start.y, op.end.y);
      const x = op.start.x;
      const hHalf = (y2 - y1) / 2;
      svgParts.push(`    <!-- Sliding Door ${op.id} -->
      <rect x="${x - 7}" y="${y1}" width="14" height="${y2 - y1}" fill="#090E17" stroke="none"/>
      <line x1="${x - 3}" y1="${y1}" x2="${x - 3}" y2="${y1 + hHalf + 10}" stroke="#38BDF8" stroke-width="3"/>
      <line x1="${x + 3}" y1="${y1 + hHalf - 10}" x2="${x + 3}" y2="${y2}" stroke="#38BDF8" stroke-width="3"/>`);
    }
  } else if (op.kind === 'archway') {
    // Archway: open threshold with dashed threshold lines
    if (isHorizontal) {
      const x1 = Math.min(op.start.x, op.end.x);
      const x2 = Math.max(op.start.x, op.end.x);
      const y = op.start.y;
      svgParts.push(`    <!-- Archway ${op.id} -->
      <rect x="${x1}" y="${y - 6}" width="${x2 - x1}" height="12" fill="#090E17" stroke="none"/>
      <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#64748B" stroke-width="1.2" stroke-dasharray="3 3"/>`);
    } else {
      const y1 = Math.min(op.start.y, op.end.y);
      const y2 = Math.max(op.start.y, op.end.y);
      const x = op.start.x;
      svgParts.push(`    <!-- Archway ${op.id} -->
      <rect x="${x - 6}" y="${y1}" width="12" height="${y2 - y1}" fill="#090E17" stroke="none"/>
      <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#64748B" stroke-width="1.2" stroke-dasharray="3 3"/>`);
    }
  } else if (op.kind === 'door') {
    // Door: Clear wall opening + door leaf line + dashed swing arc
    const width = op.widthCm;
    const hinge = op.start;

    if (isHorizontal) {
      const x1 = Math.min(op.start.x, op.end.x);
      const x2 = Math.max(op.start.x, op.end.x);
      const y = op.start.y;
      const isSwingUp = op.swingDirection?.startsWith('inward');
      const r = width;
      const arcEndY = isSwingUp ? y - r : y + r;

      svgParts.push(`    <!-- Door ${op.id} -->
      <rect x="${x1}" y="${y - 8}" width="${x2 - x1}" height="16" fill="#090E17" stroke="none"/>
      <!-- Door Leaf -->
      <line x1="${x1}" y1="${y}" x2="${x1}" y2="${arcEndY}" stroke="#E2E8F0" stroke-width="2.5"/>`);

      if (showDoorSwings) {
        // SVG Arc: A rx ry x-axis-rotation large-arc-flag sweep-flag x y
        const sweep = isSwingUp ? 1 : 0;
        svgParts.push(
          `      <!-- Swing Arc -->
      <path d="M ${x2} ${y} A ${r} ${r} 0 0 ${sweep} ${x1} ${arcEndY}" fill="none" stroke="#64748B" stroke-width="1" stroke-dasharray="3 3"/>`
        );
      }
    } else {
      const y1 = Math.min(op.start.y, op.end.y);
      const y2 = Math.max(op.start.y, op.end.y);
      const x = op.start.x;
      const isSwingLeft = op.swingDirection?.includes('left');
      const r = width;
      const arcEndX = isSwingLeft ? x - r : x + r;

      svgParts.push(`    <!-- Door ${op.id} -->
      <rect x="${x - 8}" y="${y1}" width="16" height="${y2 - y1}" fill="#090E17" stroke="none"/>
      <!-- Door Leaf -->
      <line x1="${x}" y1="${y1}" x2="${arcEndX}" y2="${y1}" stroke="#E2E8F0" stroke-width="2.5"/>`);

      if (showDoorSwings) {
        const sweep = isSwingLeft ? 0 : 1;
        svgParts.push(
          `      <!-- Swing Arc -->
      <path d="M ${x} ${y2} A ${r} ${r} 0 0 ${sweep} ${arcEndX} ${y1}" fill="none" stroke="#64748B" stroke-width="1" stroke-dasharray="3 3"/>`
        );
      }
    }
  }
}
