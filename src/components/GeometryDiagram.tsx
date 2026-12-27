import React from 'react';

const DIAGRAM_IDS = new Set([
  'geo-v-200',
  'geo-v-300',
  'geo-v-400',
  'geo-v-500',
  'geo-c-100',
  'geo-c-200',
  'geo-c-300',
  'geo-c-400',
  'geo-c-500',
  'geo-t-200',
  'geo-t-300',
  'geo-t-400',
  'geo-t-500',
  'geo-th-200',
  'geo-th-300',
  'geo-th-400',
  'geo-th-500',
  'geo-pr-100',
  'geo-pr-200',
  'geo-pr-300',
  'geo-pr-400',
  'geo-pr-500',
  'geo-f1',
  'geo-f2',
  'geo-f3',
  'geo-f4',
  'geo-f5',
]);

export function hasGeometryDiagram(id: string): boolean {
  return DIAGRAM_IDS.has(id);
}

const ACCENT = 'var(--accent)';
const TERTIARY = 'var(--tertiary)';
const TEXT = 'var(--text-primary)';
const MUTED = 'var(--text-secondary)';
const GRID = 'var(--border-subtle)';
const AXIS = 'var(--border-strong)';
const FILL_A = 'color-mix(in srgb, var(--primary-c) 45%, transparent)';
const FILL_B = 'color-mix(in srgb, var(--tertiary-c) 48%, transparent)';

function SvgGrid({ ox, oy, step = 36 }: { ox: number; oy: number; step?: number }) {
  const vLines: number[] = [];
  for (let x = ox % step; x < 440; x += step) vLines.push(x);
  const hLines: number[] = [];
  for (let y = oy % step; y < 320; y += step) hLines.push(y);

  return (
    <g>
      {vLines.map((x) => (
        <line key={`v${x}`} x1={x} y1={14} x2={x} y2={306} stroke={GRID} strokeWidth="1" />
      ))}
      {hLines.map((y) => (
        <line key={`h${y}`} x1={14} y1={y} x2={426} y2={y} stroke={GRID} strokeWidth="1" />
      ))}
      {/* Axes */}
      <line x1={16} y1={oy} x2={422} y2={oy} stroke={AXIS} strokeWidth="2" markerEnd="url(#geo-arrow-muted)" />
      <line x1={ox} y1={304} x2={ox} y2={18} stroke={AXIS} strokeWidth="2" markerEnd="url(#geo-arrow-muted)" />
      <text x={416} y={oy - 10} fill={MUTED} fontSize="14" fontWeight="700" textAnchor="end">x</text>
      <text x={ox + 12} y={28} fill={MUTED} fontSize="14" fontWeight="700">y</text>
      <text x={ox - 12} y={oy + 18} fill={MUTED} fontSize="13" fontWeight="600">0</text>
    </g>
  );
}

function Label({
  x,
  y,
  children,
  color = TEXT,
  size = 16,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  color?: string;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
}) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontSize={size}
      fontWeight="700"
      textAnchor={anchor}
      dominantBaseline="middle"
      style={{ fontFamily: 'var(--font-ui)' }}
    >
      {children}
    </text>
  );
}

function Point({ x, y, color = ACCENT }: { x: number; y: number; color?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="6.5" fill={color} />
      <circle cx={x} cy={y} r="2.6" fill="var(--bg-raised)" />
    </g>
  );
}

function renderDiagramBody(id: string): React.ReactNode {
  switch (id) {
    // ===== ВЕКТОРЫ =====
    case 'geo-v-200': {
      // A(2;5), B(6;2)
      const ox = 72;
      const oy = 258;
      const s = 40;
      const ax = ox + 2 * s;
      const ay = oy - 5 * s;
      const bx = ox + 6 * s;
      const by = oy - 2 * s;
      return (
        <g>
          <SvgGrid ox={ox} oy={oy} step={s} />
          <line x1={ax} y1={ay} x2={ax} y2={oy} stroke={AXIS} strokeDasharray="5 5" strokeWidth="1.5" />
          <line x1={bx} y1={by} x2={bx} y2={oy} stroke={AXIS} strokeDasharray="5 5" strokeWidth="1.5" />
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={ACCENT} strokeWidth="4" strokeLinecap="round" markerEnd="url(#geo-arrow-accent)" />
          <Point x={ax} y={ay} />
          <Point x={bx} y={by} color={TERTIARY} />
          <Label x={ax} y={ay - 20} color={TEXT}>A(2; 5)</Label>
          <Label x={bx + 12} y={by - 18} color={TEXT} anchor="start">B(6; 2)</Label>
          <Label x={(ax + bx) / 2 + 16} y={(ay + by) / 2 - 18} color={ACCENT}>AB = ?</Label>
        </g>
      );
    }

    case 'geo-v-300': {
      // a(3;-2), b(-1;6)
      const ox = 170;
      const oy = 230;
      const s = 32;
      const ax = ox + 3 * s;
      const ay = oy + 2 * s;
      const bx = ox - 1 * s;
      const by = oy - 6 * s;
      const sx = ox + 2 * s;
      const sy = oy - 4 * s;
      return (
        <g>
          <SvgGrid ox={ox} oy={oy} step={s} />
          <line x1={ax} y1={ay} x2={sx} y2={sy} stroke={AXIS} strokeDasharray="5 5" strokeWidth="1.6" />
          <line x1={bx} y1={by} x2={sx} y2={sy} stroke={AXIS} strokeDasharray="5 5" strokeWidth="1.6" />
          <line x1={ox} y1={oy} x2={ax} y2={ay} stroke={ACCENT} strokeWidth="3.8" markerEnd="url(#geo-arrow-accent)" />
          <line x1={ox} y1={oy} x2={bx} y2={by} stroke={TERTIARY} strokeWidth="3.8" markerEnd="url(#geo-arrow-tertiary)" />
          <line x1={ox} y1={oy} x2={sx} y2={sy} stroke={TEXT} strokeWidth="3.2" strokeDasharray="6 4" markerEnd="url(#geo-arrow-text)" />
          <Label x={ax + 12} y={ay + 4} color={ACCENT} anchor="start">a(3; −2)</Label>
          <Label x={bx - 12} y={by + 6} color={TERTIARY} anchor="end">b(−1; 6)</Label>
          <Label x={sx + 16} y={sy - 10} color={TEXT} anchor="start">a + b = ?</Label>
        </g>
      );
    }

    case 'geo-v-400': {
      // a(-3; 4), |2a| = ?
      const ox = 310;
      const oy = 256;
      const s = 30;
      const ax = ox - 3 * s;
      const ay = oy - 4 * s;
      const ax2 = ox - 6 * s;
      const ay2 = oy - 8 * s + 28;
      return (
        <g>
          <SvgGrid ox={ox} oy={oy} step={s} />
          <polygon points={`${ox},${oy} ${ax},${oy} ${ax},${ay}`} fill={FILL_A} />
          <line x1={ox} y1={oy} x2={ax2} y2={ay2} stroke={TERTIARY} strokeWidth="3.5" strokeDasharray="6 5" markerEnd="url(#geo-arrow-tertiary)" />
          <line x1={ox} y1={oy} x2={ax} y2={ay} stroke={ACCENT} strokeWidth="4.2" markerEnd="url(#geo-arrow-accent)" />
          <Point x={ax} y={ay} />
          <Label x={(ox + ax) / 2} y={oy + 18} color={MUTED} size={14}>−3</Label>
          <Label x={ax - 18} y={(oy + ay) / 2} color={MUTED} size={14}>4</Label>
          <Label x={ax + 16} y={ay - 10} color={ACCENT} anchor="start">a(−3; 4)</Label>
          <Label x={ax2 + 16} y={ay2 + 12} color={TERTIARY} anchor="start">|2a| = ?</Label>
        </g>
      );
    }

    case 'geo-v-500': {
      // Triangle ABC, M mid AB, N mid AC, MN = 1/2 BC
      return (
        <g>
          <polygon points="220,42 82,256 358,256" fill={FILL_A} stroke={TEXT} strokeWidth="2.8" strokeLinejoin="round" />
          <line x1="151" y1="149" x2="289" y2="149" stroke={ACCENT} strokeWidth="4.2" markerEnd="url(#geo-arrow-accent)" />
          <line x1="82" y1="256" x2="350" y2="256" stroke={TERTIARY} strokeWidth="3.5" markerEnd="url(#geo-arrow-tertiary)" />
          <Point x={151} y={149} />
          <Point x={289} y={149} />
          <Point x={82} y={256} color={TERTIARY} />
          <Point x={358} y={256} color={TERTIARY} />
          <Label x={220} y={24}>A</Label>
          <Label x={132} y={146} color={ACCENT}>M</Label>
          <Label x={308} y={146} color={ACCENT}>N</Label>
          <Label x={220} y={130} color={ACCENT}>MN = ?</Label>
          <Label x={82} y={282} color={TERTIARY}>B(−1; 7)</Label>
          <Label x={358} y={282} color={TERTIARY}>C(5; −1)</Label>
        </g>
      );
    }

    // ===== МЕТОД КООРДИНАТ =====
    case 'geo-c-100': {
      const ox = 58;
      const oy = 250;
      const s = 38;
      const ax = ox;
      const ay = oy - 4 * s;
      const bx = ox + 8 * s;
      const by = oy - 2 * s;
      const mx = (ax + bx) / 2;
      const my = (ay + by) / 2;
      return (
        <g>
          <SvgGrid ox={ox} oy={oy} step={s} />
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={ACCENT} strokeWidth="4" strokeLinecap="round" />
          <Point x={ax} y={ay} />
          <Point x={bx} y={by} />
          <Point x={mx} y={my} color={TERTIARY} />
          <Label x={ax + 12} y={ay - 18} anchor="start">A(0; 4)</Label>
          <Label x={bx} y={by - 20}>B(8; 2)</Label>
          <Label x={mx} y={my + 24} color={TERTIARY}>M(?; ?)</Label>
        </g>
      );
    }

    case 'geo-c-200': {
      const ox = 86;
      const oy = 264;
      const s = 42;
      const ax = ox + 1 * s;
      const ay = oy - 1 * s;
      const bx = ox + 4 * s;
      const by = oy - 5 * s;
      return (
        <g>
          <SvgGrid ox={ox} oy={oy} step={s} />
          <polygon points={`${ax},${ay} ${bx},${ay} ${bx},${by}`} fill={FILL_A} />
          <line x1={ax} y1={ay} x2={bx} y2={ay} stroke={AXIS} strokeDasharray="5 5" strokeWidth="1.8" />
          <line x1={bx} y1={ay} x2={bx} y2={by} stroke={AXIS} strokeDasharray="5 5" strokeWidth="1.8" />
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={ACCENT} strokeWidth="4.2" strokeLinecap="round" />
          <Point x={ax} y={ay} />
          <Point x={bx} y={by} />
          <Label x={ax - 10} y={ay + 20}>A(1; 1)</Label>
          <Label x={bx + 14} y={by - 12} anchor="start">B(4; 5)</Label>
          <Label x={(ax + bx) / 2 - 22} y={(ay + by) / 2 - 12} color={ACCENT}>AB = ?</Label>
        </g>
      );
    }

    case 'geo-c-300':
    case 'geo-c-500':
    case 'geo-f4': {
      const cx = 220;
      const cy = 160;
      const r = 104;
      return (
        <g>
          <SvgGrid ox={156} oy={196} step={36} />
          <circle cx={cx} cy={cy} r={r} fill={FILL_A} stroke={ACCENT} strokeWidth="3.6" />
          <line x1={cx} y1={cy} x2={cx + r * 0.78} y2={cy - r * 0.62} stroke={TERTIARY} strokeWidth="3.5" strokeLinecap="round" />
          <Point x={cx} y={cy} color={TERTIARY} />
          <Label x={cx - 10} y={cy + 22} color={TEXT}>O(x₀; y₀)</Label>
          <Label x={cx + 50} y={cy - 44} color={TERTIARY} size={18}>R = ?</Label>
        </g>
      );
    }

    case 'geo-c-400': {
      return (
        <g>
          <line x1="68" y1="226" x2="372" y2="94" stroke={ACCENT} strokeWidth="4.2" strokeLinecap="round" />
          {/* Equal ticks */}
          <line x1="138" y1="184" x2="150" y2="202" stroke={TERTIARY} strokeWidth="3" />
          <line x1="290" y1="118" x2="302" y2="136" stroke={TERTIARY} strokeWidth="3" />
          <Point x={68} y={226} />
          <Point x={220} y={160} color={TERTIARY} />
          <Point x={372} y={94} />
          <Label x={74} y={254}>M(−2; 3)</Label>
          <Label x={220} y={190} color={TERTIARY}>C(1; −1)</Label>
          <Label x={366} y={66} color={ACCENT}>N(?; ?)</Label>
          <Label x={220} y={288} color={MUTED} size={14}>MC = CN, найти N и MN</Label>
        </g>
      );
    }

    // ===== ТРИГОНОМЕТРИЯ УГЛА =====
    case 'geo-t-200':
    case 'geo-t-300':
    case 'geo-t-400':
    case 'geo-f1': {
      const cx = 220;
      const cy = 248;
      const r = 152;
      const angleDeg = id === 'geo-t-200' ? 150 : id === 'geo-t-300' ? 120 : 127;
      const rad = (angleDeg * Math.PI) / 180;
      const px = cx + r * Math.cos(rad);
      const py = cy - r * Math.sin(rad);
      const secondaryDeg = id === 'geo-t-200' ? 60 : id === 'geo-t-300' ? 45 : null;
      const sRad = secondaryDeg ? (secondaryDeg * Math.PI) / 180 : 0;
      const sx = cx + r * Math.cos(sRad);
      const sy = cy - r * Math.sin(sRad);

      return (
        <g>
          {/* Unit semicircle */}
          <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill={FILL_A} stroke={AXIS} strokeWidth="2.4" />
          <line x1={cx - r - 24} y1={cy} x2={cx + r + 24} y2={cy} stroke={AXIS} strokeWidth="2" markerEnd="url(#geo-arrow-muted)" />
          <line x1={cx} y1={cy + 26} x2={cx} y2={cy - r - 24} stroke={AXIS} strokeWidth="2" markerEnd="url(#geo-arrow-muted)" />
          <Label x={cx + r + 14} y={cy + 18} color={MUTED} size={13}>1</Label>
          <Label x={cx - r - 14} y={cy + 18} color={MUTED} size={13}>−1</Label>
          <Label x={cx + 14} y={cy - r - 10} color={MUTED} size={13}>1</Label>

          {/* Primary obtuse angle ray */}
          <line x1={px} y1={py} x2={px} y2={cy} stroke={ACCENT} strokeDasharray="5 5" strokeWidth="1.8" />
          <line x1={cx} y1={cy} x2={px} y2={py} stroke={ACCENT} strokeWidth="4" strokeLinecap="round" />
          <Point x={px} y={py} />
          <Label x={px - 14} y={py - 14} color={ACCENT} anchor="end">
            {id === 'geo-t-200' ? '150°' : id === 'geo-t-300' ? '120°' : 'α (тупой)'}
          </Label>

          {secondaryDeg && (
            <g>
              <line x1={cx} y1={cy} x2={sx} y2={sy} stroke={TERTIARY} strokeWidth="3.5" strokeLinecap="round" />
              <Point x={sx} y={sy} color={TERTIARY} />
              <Label x={sx + 12} y={sy - 12} color={TERTIARY} anchor="start">{secondaryDeg}°</Label>
            </g>
          )}

          {(id === 'geo-t-400' || id === 'geo-f1') && (
            <Label x={cx - 66} y={cy + 22} color={TERTIARY} size={14}>cos α &lt; 0</Label>
          )}
        </g>
      );
    }

    case 'geo-t-500':
    case 'geo-f2': {
      // Inscribed triangle ABC in circle
      const cx = 220;
      const cy = 162;
      const r = 114;
      const ax = cx - 96;
      const ay = cy + 62;
      const bx = cx + 96;
      const by = cy + 62;
      const vx = cx - 22;
      const vy = cy - 112;
      return (
        <g>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={AXIS} strokeWidth="2.4" strokeDasharray="6 5" />
          <polygon points={`${ax},${ay} ${bx},${by} ${vx},${vy}`} fill={FILL_A} stroke={TEXT} strokeWidth="2.8" strokeLinejoin="round" />
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={ACCENT} strokeWidth="4.4" strokeLinecap="round" />
          <Point x={cx} y={cy} color={TERTIARY} />
          <line x1={cx} y1={cy} x2={bx} y2={by} stroke={TERTIARY} strokeWidth="2.5" strokeDasharray="4 4" />
          <Label x={vx} y={vy - 18}>C</Label>
          <Label x={vx + 10} y={vy + 34} color={TERTIARY}>{id === 'geo-t-500' ? '45°' : '30°'}</Label>
          <Label x={ax - 18} y={ay + 12}>A</Label>
          <Label x={bx + 18} y={by + 12}>B</Label>
          <Label x={cx} y={ay + 24} color={ACCENT}>{id === 'geo-t-500' ? 'AB = 6√2' : 'AB = 10'}</Label>
          <Label x={cx + 58} y={cy + 22} color={TERTIARY} size={15}>{id === 'geo-t-500' ? '2R = ?' : 'R = ?'}</Label>
        </g>
      );
    }

    // ===== ТЕОРЕМЫ И ПЛОЩАДИ =====
    case 'geo-th-200': {
      return (
        <g>
          <polygon points="84,244 366,244 196,86" fill={FILL_A} stroke={TEXT} strokeWidth="3" strokeLinejoin="round" />
          <path d="M 132,244 A 48,48 0 0 0 119,211" fill="none" stroke={TERTIARY} strokeWidth="3" />
          <Label x={152} y={226} color={TERTIARY}>30°</Label>
          <Label x={126} y={154} color={ACCENT} size={18}>6</Label>
          <Label x={225} y={268} color={ACCENT} size={18}>10</Label>
          <Label x={232} y={188} color={TEXT} size={18}>S = ?</Label>
        </g>
      );
    }

    case 'geo-th-300': {
      return (
        <g>
          <polygon points="90,248 358,248 182,78" fill={FILL_A} stroke={TEXT} strokeWidth="3" strokeLinejoin="round" />
          <line x1="182" y1="78" x2="358" y2="248" stroke={TERTIARY} strokeWidth="4" strokeDasharray="7 5" />
          <path d="M 134,248 A 44,44 0 0 0 121,217" fill="none" stroke={ACCENT} strokeWidth="3" />
          <Label x={152} y={228} color={ACCENT}>60°</Label>
          <Label x={118} y={154} color={ACCENT} size={18}>5</Label>
          <Label x={224} y={272} color={ACCENT} size={18}>8</Label>
          <Label x={286} y={152} color={TERTIARY} size={18}>x = ?</Label>
        </g>
      );
    }

    case 'geo-th-400': {
      return (
        <g>
          <polygon points="74,238 302,238 368,94 140,94" fill={FILL_A} stroke={TEXT} strokeWidth="3" strokeLinejoin="round" />
          <path d="M 118,238 A 44,44 0 0 0 94,199" fill="none" stroke={TERTIARY} strokeWidth="3.2" />
          <Label x={132} y={216} color={TERTIARY} size={18}>α = ?</Label>
          <Label x={88} y={160} color={ACCENT} size={18}>6</Label>
          <Label x={188} y={262} color={ACCENT} size={18}>8</Label>
          <Label x={224} y={168} color={TEXT} size={19}>S = 24√3</Label>
        </g>
      );
    }

    case 'geo-th-500':
    case 'geo-f3': {
      return (
        <g>
          <polygon points="72,242 372,242 184,116" fill={FILL_A} stroke={TEXT} strokeWidth="3" strokeLinejoin="round" />
          <path d="M 156,135 A 34,34 0 0 0 212,135" fill="none" stroke={TERTIARY} strokeWidth="3.2" />
          <Label x={184} y={156} color={TERTIARY} size={17}>
            {id === 'geo-th-500' ? 'γ' : '∠C = ?'}
          </Label>
          <Label x={114} y={166} color={ACCENT} size={18}>{id === 'geo-th-500' ? '4' : 'a'}</Label>
          <Label x={294} y={166} color={ACCENT} size={18}>{id === 'geo-th-500' ? '5' : 'b'}</Label>
          <Label x={222} y={266} color={TERTIARY} size={18}>{id === 'geo-th-500' ? '7' : 'c'}</Label>
        </g>
      );
    }

    // ===== ПОВТОРЕНИЕ И ЗАДАЧИ =====
    case 'geo-pr-100': {
      return (
        <g>
          <polygon points="104,248 346,248 104,76" fill={FILL_A} stroke={TEXT} strokeWidth="3" strokeLinejoin="round" />
          <polyline points="104,224 128,224 128,248" fill="none" stroke={ACCENT} strokeWidth="2.5" />
          <Label x={82} y={162} color={ACCENT} size={19}>9</Label>
          <Label x={225} y={272} color={ACCENT} size={19}>12</Label>
          <Label x={246} y={146} color={TERTIARY} size={19}>c = ?</Label>
        </g>
      );
    }

    case 'geo-pr-200': {
      const cx = 220;
      const cy = 160;
      const r = 112;
      const ax = cx - 92;
      const ay = cy + 64;
      const bx = cx + 92;
      const by = cy + 64;
      const vx = cx - 18;
      const vy = cy - 110;
      return (
        <g>
          <circle cx={cx} cy={cy} r={r} fill={FILL_A} stroke={AXIS} strokeWidth="2.4" />
          {/* Highlighted bottom arc */}
          <path d={`M ${ax} ${ay} A ${r} ${r} 0 0 0 ${bx} ${by}`} fill="none" stroke={TERTIARY} strokeWidth="5.5" strokeLinecap="round" />
          <line x1={vx} y1={vy} x2={ax} y2={ay} stroke={ACCENT} strokeWidth="3.2" />
          <line x1={vx} y1={vy} x2={bx} y2={by} stroke={ACCENT} strokeWidth="3.2" />
          <Point x={vx} y={vy} />
          <Point x={ax} y={ay} color={TERTIARY} />
          <Point x={bx} y={by} color={TERTIARY} />
          <Label x={vx + 8} y={vy + 38} color={ACCENT} size={18}>α = ?</Label>
          <Label x={cx} y={cy + r + 20} color={TERTIARY} size={17}>Дуга 110°</Label>
        </g>
      );
    }

    case 'geo-pr-300': {
      // Isosceles trapezoid: bases 8 and 14, legs 5, dashed height h, S = ?
      return (
        <g>
          <polygon points="72,242 368,242 308,92 132,92" fill={FILL_A} stroke={TEXT} strokeWidth="3" strokeLinejoin="round" />
          <line x1="132" y1="92" x2="132" y2="242" stroke={TERTIARY} strokeWidth="3.2" strokeDasharray="6 4" />
          <polyline points="132,224 150,224 150,242" fill="none" stroke={TERTIARY} strokeWidth="2.4" />
          <Label x={220} y={70} color={ACCENT} size={19}>8</Label>
          <Label x={220} y={268} color={ACCENT} size={19}>14</Label>
          <Label x={84} y={164} color={ACCENT} size={19}>5</Label>
          <Label x={356} y={164} color={ACCENT} size={19}>5</Label>
          <Label x={152} y={168} color={TERTIARY} size={17}>h</Label>
          <Label x={242} y={168} color={TEXT} size={20}>S = ?</Label>
        </g>
      );
    }

    case 'geo-pr-400': {
      // Triangle ABC with DE || AC, BD:DA = 2:1, S(BDE) = 24, S(ADEC) = ?
      return (
        <g>
          <polygon points="220,40 124,186 316,186" fill={FILL_A} />
          <polygon points="124,186 316,186 364,258 76,258" fill={FILL_B} />
          <polygon points="220,40 76,258 364,258" fill="none" stroke={TEXT} strokeWidth="3" strokeLinejoin="round" />
          <line x1="124" y1="186" x2="316" y2="186" stroke={ACCENT} strokeWidth="3.6" />
          <Point x={124} y={186} />
          <Point x={316} y={186} />
          <Label x={220} y={22}>B</Label>
          <Label x={58} y={266}>A</Label>
          <Label x={382} y={266}>C</Label>
          <Label x={102} y={184} color={ACCENT}>D</Label>
          <Label x={338} y={184} color={ACCENT}>E</Label>
          <Label x={144} y={108} color={ACCENT} size={15}>2x</Label>
          <Label x={82} y={220} color={TERTIARY} size={15}>1x</Label>
          <Label x={220} y={142} color={ACCENT} size={18}>S = 24</Label>
          <Label x={220} y={226} color={TERTIARY} size={19}>S = ?</Label>
        </g>
      );
    }

    case 'geo-pr-500': {
      // Right triangle legs 6, 8, hyp 10, altitude h to hypotenuse
      const ax = 76;
      const ay = 236;
      const bx = 364;
      const by = 236;
      // Right angle vertex C at (76 + 3.6*28.8, 236 - 4.8*28.8) -> (180, 98)
      const cx = 180;
      const cy = 98;
      const hx = 180;
      const hy = 236;
      return (
        <g>
          <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill={FILL_A} stroke={TEXT} strokeWidth="3" strokeLinejoin="round" />
          <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={TERTIARY} strokeWidth="3.8" strokeDasharray="6 4" />
          {/* Right angle at H */}
          <polyline points={`${hx},${hy - 18} ${hx + 18},${hy - 18} ${hx + 18},${hy}`} fill="none" stroke={TERTIARY} strokeWidth="2.4" />
          <Point x={hx} y={hy} color={TERTIARY} />
          <Label x={110} y={154} color={ACCENT} size={19}>6</Label>
          <Label x={220} y={264} color={ACCENT} size={19}>10</Label>
          <Label x={hx + 28} y={176} color={TERTIARY} size={19}>h = ?</Label>
        </g>
      );
    }

    case 'geo-f5': {
      // Collinear vectors m(-4;2) and n(12;y)
      return (
        <g>
          <line x1="52" y1="118" x2="388" y2="218" stroke={GRID} strokeWidth="2" strokeDasharray="6 6" />
          <line x1="220" y1="168" x2="118" y2="138" stroke={ACCENT} strokeWidth="4.4" markerEnd="url(#geo-arrow-accent)" />
          <line x1="220" y1="168" x2="366" y2="212" stroke={TERTIARY} strokeWidth="4.4" markerEnd="url(#geo-arrow-tertiary)" />
          <Point x={220} y={168} color={TEXT} />
          <Label x={156} y={120} color={ACCENT}>m(−4; 2)</Label>
          <Label x={306} y={228} color={TERTIARY}>n(12; y)</Label>
          <Label x={220} y={278} color={MUTED} size={14}>Векторы коллинеарны (на одной прямой)</Label>
        </g>
      );
    }

    default:
      return null;
  }
}

export const GeometryDiagram: React.FC<{ id: string }> = ({ id }) => {
  if (!hasGeometryDiagram(id)) return null;

  return (
    <div className="geo-diagram-card" aria-label="Чертёж к задаче">
      <svg
        viewBox="0 0 440 320"
        className="geo-diagram-svg"
        role="img"
        aria-label="Геометрический чертёж"
      >
        <defs>
          <marker id="geo-arrow-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={ACCENT} />
          </marker>
          <marker id="geo-arrow-tertiary" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={TERTIARY} />
          </marker>
          <marker id="geo-arrow-text" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={TEXT} />
          </marker>
          <marker id="geo-arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={AXIS} />
          </marker>
        </defs>
        {renderDiagramBody(id)}
      </svg>
    </div>
  );
};
