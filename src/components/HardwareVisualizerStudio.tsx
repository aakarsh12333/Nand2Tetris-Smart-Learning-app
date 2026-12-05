import { useEffect, useState } from 'react';
import {
  Activity,
  Cpu,
  Keyboard,
  Layers,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Terminal,
} from 'lucide-react';

interface HardwareVisualizerStudioProps {
  initialTab?: 1 | 2 | 3 | 4;
  compact?: boolean;
  onSimulationStep?: () => void;
}

type GateName = 'Nand' | 'Not' | 'And' | 'Or' | 'Xor' | 'Mux';

function toSigned16(n: number): number {
  const masked = n & 0xffff;
  return masked >= 0x8000 ? masked - 0x10000 : masked;
}

function toBinary16(n: number): string {
  return (n & 0xffff).toString(2).padStart(16, '0');
}

function wireColor(high: boolean): string {
  return high ? '#6341D5' : '#CAC4D7';
}

/* -------------------------------------------------------------------------- */
/* 1. Logic Gate Circuit Visualizer & Synchronized Truth Table (Chapter 1)     */
/* -------------------------------------------------------------------------- */
function LogicCircuitVisualizer({ onInteract }: { onInteract?: () => void }) {
  const [gate, setGate] = useState<GateName>('Xor');
  const [a, setA] = useState<0 | 1>(1);
  const [b, setB] = useState<0 | 1>(0);
  const [sel, setSel] = useState<0 | 1>(0);

  const evalGate = (g: GateName, va: 0 | 1, vb: 0 | 1, vs: 0 | 1): 0 | 1 => {
    switch (g) {
      case 'Nand':
        return va === 1 && vb === 1 ? 0 : 1;
      case 'Not':
        return va === 1 ? 0 : 1;
      case 'And':
        return va === 1 && vb === 1 ? 1 : 0;
      case 'Or':
        return va === 1 || vb === 1 ? 1 : 0;
      case 'Xor':
        return va !== vb ? 1 : 0;
      case 'Mux':
        return vs === 0 ? va : vb;
    }
  };

  const out = evalGate(gate, a, b, sel);
  // Intermediate signals for educational Nand-to-Gate internal visualization
  const mid1: 0 | 1 =
    gate === 'And'
      ? a === 1 && b === 1
        ? 0
        : 1
      : gate === 'Or'
        ? a === 1
          ? 0
          : 1
        : gate === 'Xor'
          ? a === 1 && b === 0
            ? 1
            : 0
          : gate === 'Mux'
            ? sel === 0 && a === 1
              ? 1
              : 0
            : out;

  const mid2: 0 | 1 =
    gate === 'Or'
      ? b === 1
        ? 0
        : 1
      : gate === 'Xor'
        ? a === 0 && b === 1
          ? 1
          : 0
        : gate === 'Mux'
          ? sel === 1 && b === 1
            ? 1
            : 0
          : out;

  const truthRows: Array<{ a: 0 | 1; b?: 0 | 1; sel?: 0 | 1; out: 0 | 1 }> =
    gate === 'Not'
      ? [
          { a: 0, out: 1 },
          { a: 1, out: 0 },
        ]
      : gate === 'Mux'
        ? ([0, 1] as const).flatMap((vs) =>
            ([0, 1] as const).flatMap((va) =>
              ([0, 1] as const).map((vb) => ({
                a: va,
                b: vb,
                sel: vs,
                out: evalGate('Mux', va, vb, vs),
              }))
            )
          )
        : ([0, 1] as const).flatMap((va) =>
            ([0, 1] as const).map((vb) => ({
              a: va,
              b: vb,
              out: evalGate(gate, va, vb, 0),
            }))
          );

  const toggleBit = (setter: (fn: (prev: 0 | 1) => 0 | 1) => void) => {
    setter((p) => (p === 1 ? 0 : 1));
    onInteract?.();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left: Live Animated SVG Circuit Schematic */}
      <div className="lg:col-span-8 rounded-[20px] bg-light-surface-container-low p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-title text-base font-semibold text-light-on-surface">
              Logic Gate Signal Flow Visualizer
            </h4>
            <p className="font-body text-xs text-light-on-surface-variant">
              Click input pads or gate tabs to trace live high (1) and low (0) voltage paths.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['Nand', 'Not', 'And', 'Or', 'Xor', 'Mux'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGate(g);
                  onInteract?.();
                }}
                className={`px-3 py-1.5 rounded-full font-mono text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  gate === g
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant/50 p-4 overflow-x-auto">
          <svg
            viewBox="0 0 600 220"
            className="w-full min-w-[460px] h-52"
            role="img"
            aria-label={`${gate} gate schematic diagram with live signal values`}
          >
            {/* Subtle engineering grid */}
            <defs>
              <pattern
                id="circuit-grid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="#ECE6F3"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>
            <rect width="600" height="220" rx="12" fill="url(#circuit-grid)" />

            {/* Input A wire */}
            <path
              d={gate === 'Not' ? 'M 90 110 L 245 110' : 'M 90 65 L 220 65'}
              stroke={wireColor(a === 1)}
              strokeWidth={a === 1 ? 4 : 2.5}
              fill="none"
              strokeLinecap="round"
            />

            {/* Input B wire */}
            {gate !== 'Not' && (
              <path
                d="M 90 155 L 220 155"
                stroke={wireColor(b === 1)}
                strokeWidth={b === 1 ? 4 : 2.5}
                fill="none"
                strokeLinecap="round"
              />
            )}

            {/* Selector wire for Mux */}
            {gate === 'Mux' && (
              <path
                d="M 290 198 L 290 165"
                stroke={wireColor(sel === 1)}
                strokeWidth={sel === 1 ? 4 : 2.5}
                fill="none"
                strokeLinecap="round"
              />
            )}

            {/* Internal stage 1 -> stage 2 wires */}
            {gate === 'Xor' || gate === 'Mux' || gate === 'Or' ? (
              <>
                <path
                  d="M 310 70 L 380 95"
                  stroke={wireColor(mid1 === 1)}
                  strokeWidth={mid1 === 1 ? 4 : 2.5}
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M 310 150 L 380 125"
                  stroke={wireColor(mid2 === 1)}
                  strokeWidth={mid2 === 1 ? 4 : 2.5}
                  fill="none"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <path
                d="M 320 110 L 395 110"
                stroke={wireColor(mid1 === 1)}
                strokeWidth={mid1 === 1 ? 4 : 2.5}
                fill="none"
                strokeLinecap="round"
              />
            )}

            {/* Output wire */}
            <path
              d="M 455 110 L 520 110"
              stroke={wireColor(out === 1)}
              strokeWidth={out === 1 ? 4.5 : 2.5}
              fill="none"
              strokeLinecap="round"
            />

            {/* Clickable Input A Node */}
            <g
              onClick={() => toggleBit(setA)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Toggle input a, currently ${a}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') toggleBit(setA);
              }}
            >
              <rect
                x="24"
                y={gate === 'Not' ? 88 : 43}
                width="68"
                height="44"
                rx="14"
                fill={a === 1 ? '#6341D5' : '#FFFFFF'}
                stroke={a === 1 ? '#6341D5' : '#CAC4D7'}
                strokeWidth="2"
              />
              <text
                x="58"
                y={gate === 'Not' ? 115 : 70}
                textAnchor="middle"
                fill={a === 1 ? '#FFFFFF' : '#1C1A23'}
                fontFamily="Fira Code, monospace"
                fontSize="13"
                fontWeight="600"
              >
                a = {a}
              </text>
            </g>

            {/* Clickable Input B Node */}
            {gate !== 'Not' && (
              <g
                onClick={() => toggleBit(setB)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Toggle input b, currently ${b}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') toggleBit(setB);
                }}
              >
                <rect
                  x="24"
                  y="133"
                  width="68"
                  height="44"
                  rx="14"
                  fill={b === 1 ? '#6341D5' : '#FFFFFF'}
                  stroke={b === 1 ? '#6341D5' : '#CAC4D7'}
                  strokeWidth="2"
                />
                <text
                  x="58"
                  y="160"
                  textAnchor="middle"
                  fill={b === 1 ? '#FFFFFF' : '#1C1A23'}
                  fontFamily="Fira Code, monospace"
                  fontSize="13"
                  fontWeight="600"
                >
                  b = {b}
                </text>
              </g>
            )}

            {/* Clickable Sel Node for Mux */}
            {gate === 'Mux' && (
              <g
                onClick={() => toggleBit(setSel)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Toggle selector sel, currently ${sel}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') toggleBit(setSel);
                }}
              >
                <rect
                  x="248"
                  y="182"
                  width="84"
                  height="30"
                  rx="12"
                  fill={sel === 1 ? '#FDE68A' : '#FFFFFF'}
                  stroke="#6341D5"
                  strokeWidth="1.5"
                />
                <text
                  x="290"
                  y="201"
                  textAnchor="middle"
                  fill="#1C1A23"
                  fontFamily="Fira Code, monospace"
                  fontSize="12"
                  fontWeight="600"
                >
                  sel = {sel}
                </text>
              </g>
            )}

            {/* Gate Stage 1 Visual Block */}
            {gate === 'Xor' || gate === 'Mux' || gate === 'Or' ? (
              <>
                <rect
                  x="215"
                  y="44"
                  width="96"
                  height="48"
                  rx="14"
                  fill={mid1 === 1 ? '#F1EBF8' : '#FFFFFF'}
                  stroke={mid1 === 1 ? '#6341D5' : '#CAC4D7'}
                  strokeWidth="2"
                />
                <text
                  x="263"
                  y="65"
                  textAnchor="middle"
                  fill="#1C1A23"
                  fontFamily="Fira Code, monospace"
                  fontSize="11"
                  fontWeight="600"
                >
                  {gate === 'Or' ? 'Not(a)' : gate === 'Xor' ? 'a · ¬b' : 'a · ¬sel'}
                </text>
                <text
                  x="263"
                  y="81"
                  textAnchor="middle"
                  fill="#6341D5"
                  fontFamily="Fira Code, monospace"
                  fontSize="11"
                >
                  = {mid1}
                </text>

                <rect
                  x="215"
                  y="126"
                  width="96"
                  height="48"
                  rx="14"
                  fill={mid2 === 1 ? '#F1EBF8' : '#FFFFFF'}
                  stroke={mid2 === 1 ? '#6341D5' : '#CAC4D7'}
                  strokeWidth="2"
                />
                <text
                  x="263"
                  y="147"
                  textAnchor="middle"
                  fill="#1C1A23"
                  fontFamily="Fira Code, monospace"
                  fontSize="11"
                  fontWeight="600"
                >
                  {gate === 'Or' ? 'Not(b)' : gate === 'Xor' ? '¬a · b' : 'b · sel'}
                </text>
                <text
                  x="263"
                  y="163"
                  textAnchor="middle"
                  fill="#6341D5"
                  fontFamily="Fira Code, monospace"
                  fontSize="11"
                >
                  = {mid2}
                </text>
              </>
            ) : (
              <g>
                <rect
                  x="215"
                  y="74"
                  width="112"
                  height="72"
                  rx="18"
                  fill="#F7F1FE"
                  stroke="#6341D5"
                  strokeWidth="2"
                />
                <text
                  x="271"
                  y="106"
                  textAnchor="middle"
                  fill="#1C1A23"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontSize="14"
                  fontWeight="700"
                >
                  {gate === 'And' ? 'Nand(a,b)' : gate === 'Not' ? 'Nand(a,a)' : 'Nand(a,b)'}
                </text>
                <text
                  x="271"
                  y="128"
                  textAnchor="middle"
                  fill="#6341D5"
                  fontFamily="Fira Code, monospace"
                  fontSize="12"
                >
                  stage = {mid1}
                </text>
              </g>
            )}

            {/* Final Output Combiner Gate */}
            <rect
              x="375"
              y="78"
              width="86"
              height="64"
              rx="16"
              fill={out === 1 ? '#FDE68A' : '#FFFFFF'}
              stroke={out === 1 ? '#884E00' : '#CAC4D7'}
              strokeWidth="2"
            />
            <text
              x="418"
              y="107"
              textAnchor="middle"
              fill="#1C1A23"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="13"
              fontWeight="700"
            >
              {gate === 'And'
                ? 'Not'
                : gate === 'Or'
                  ? 'Nand'
                  : gate === 'Xor' || gate === 'Mux'
                    ? 'Or'
                    : gate}
            </text>
            <text
              x="418"
              y="126"
              textAnchor="middle"
              fill="#484554"
              fontFamily="Fira Code, monospace"
              fontSize="11"
            >
              {gate}.hdl
            </text>

            {/* Output LED Badge */}
            <circle
              cx="546"
              cy="110"
              r="26"
              fill={out === 1 ? '#6341D5' : '#ECE6F3'}
              stroke={out === 1 ? '#6341D5' : '#CAC4D7'}
              strokeWidth="2.5"
            />
            <text
              x="546"
              y="106"
              textAnchor="middle"
              fill={out === 1 ? '#FFFFFF' : '#484554'}
              fontFamily="Rubik, sans-serif"
              fontSize="10"
              fontWeight="500"
            >
              OUT
            </text>
            <text
              x="546"
              y="123"
              textAnchor="middle"
              fill={out === 1 ? '#FFFFFF' : '#1C1A23'}
              fontFamily="Fira Code, monospace"
              fontSize="15"
              fontWeight="700"
            >
              {out}
            </text>
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-light-on-surface-variant">
          <span className="font-mono text-light-primary">
            Active: {gate}({a}
            {gate !== 'Not' ? `, ${b}` : ''}
            {gate === 'Mux' ? `, sel=${sel}` : ''}) = {out}
          </span>
          <span className="font-label">
            Signal HIGH = Violet · Signal LOW = Neutral
          </span>
        </div>
      </div>

      {/* Right: Synchronized Truth Table */}
      <div className="lg:col-span-4 rounded-[20px] bg-light-surface-container-low p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h4 className="font-title text-sm font-semibold text-light-on-surface">
            Live Truth Table ({gate})
          </h4>
          <span className="font-mono text-xs text-light-primary">
            {truthRows.length} states
          </span>
        </div>

        <div className="overflow-y-auto max-h-64 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant/50">
          <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
            <thead>
              <tr className="border-b border-light-surface-container-high text-light-on-surface-variant">
                <th className="py-2 px-3">a</th>
                {gate !== 'Not' && <th className="py-2 px-3">b</th>}
                {gate === 'Mux' && <th className="py-2 px-3">sel</th>}
                <th className="py-2 px-3 text-right">out</th>
              </tr>
            </thead>
            <tbody>
              {truthRows.map((row, idx) => {
                const isActive =
                  row.a === a &&
                  (gate === 'Not' || row.b === b) &&
                  (gate !== 'Mux' || row.sel === sel);
                return (
                  <tr
                    key={idx}
                    onClick={() => {
                      setA(row.a);
                      if (row.b !== undefined) setB(row.b);
                      if (row.sel !== undefined) setSel(row.sel);
                      onInteract?.();
                    }}
                    className={`cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-accent-yellow/60 font-semibold text-light-on-surface'
                        : 'hover:bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    <td className="py-2 px-3">{row.a}</td>
                    {gate !== 'Not' && <td className="py-2 px-3">{row.b}</td>}
                    {gate === 'Mux' && <td className="py-2 px-3">{row.sel}</td>}
                    <td className="py-2 px-3 text-right text-light-primary font-semibold">
                      {row.out}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. 16-Bit Hack ALU Datapath Visualizer (Chapter 2)                         */
/* -------------------------------------------------------------------------- */
function AluDatapathVisualizer({ onInteract }: { onInteract?: () => void }) {
  const [x, setX] = useState(10);
  const [y, setY] = useState(4);
  const [flags, setFlags] = useState({
    zx: false,
    nx: false,
    zy: false,
    ny: false,
    f: true,
    no: false,
  });

  const presets = [
    { label: 'x + y', f: { zx: false, nx: false, zy: false, ny: false, f: true, no: false } },
    { label: 'x - y', f: { zx: false, nx: true, zy: false, ny: false, f: true, no: true } },
    { label: 'y - x', f: { zx: false, nx: false, zy: false, ny: true, f: true, no: true } },
    { label: 'x & y', f: { zx: false, nx: false, zy: false, ny: false, f: false, no: false } },
    { label: 'x | y', f: { zx: false, nx: true, zy: false, ny: true, f: false, no: true } },
    { label: '!x', f: { zx: false, nx: false, zy: true, ny: true, f: false, no: true } },
    { label: '0', f: { zx: true, nx: false, zy: true, ny: false, f: true, no: false } },
    { label: '-1', f: { zx: true, nx: true, zy: true, ny: false, f: true, no: false } },
  ];

  const x0 = x & 0xffff;
  const x1 = flags.zx ? 0 : x0;
  const x2 = flags.nx ? ~x1 & 0xffff : x1;

  const y0 = y & 0xffff;
  const y1 = flags.zy ? 0 : y0;
  const y2 = flags.ny ? ~y1 & 0xffff : y1;

  const fOut = flags.f ? (x2 + y2) & 0xffff : x2 & y2 & 0xffff;
  const finalOut = flags.no ? ~fOut & 0xffff : fOut;
  const signedOut = toSigned16(finalOut);
  const zr = finalOut === 0 ? 1 : 0;
  const ng = (finalOut & 0x8000) !== 0 ? 1 : 0;

  const toggleFlag = (key: keyof typeof flags) => {
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
    onInteract?.();
  };

  return (
    <div className="rounded-[20px] bg-light-surface-container-low p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-title text-base font-semibold text-light-on-surface">
            16-Bit Hack ALU Datapath Visualizer
          </h4>
          <p className="font-body text-xs text-light-on-surface-variant">
            Click any control block directly in the pipeline or choose an instruction preset.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setFlags(p.f);
                onInteract?.();
              }}
              className="px-2.5 py-1 rounded-full bg-light-surface-container-lowest hover:bg-accent-mint/70 font-mono text-xs font-medium text-light-on-surface transition-colors cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex items-center justify-between gap-3 rounded-2xl bg-light-surface-container-lowest px-4 py-2.5 border border-light-outline-variant/60">
          <span className="font-mono text-xs text-light-on-surface-variant">
            x[16] ({toBinary16(x0).slice(8)})
          </span>
          <input
            type="number"
            min={-32768}
            max={32767}
            value={x}
            onChange={(e) => {
              setX(Number(e.target.value) || 0);
              onInteract?.();
            }}
            className="w-24 text-right font-mono text-sm font-semibold text-light-on-surface bg-transparent focus:outline-none tabular-nums"
          />
        </label>
        <label className="flex items-center justify-between gap-3 rounded-2xl bg-light-surface-container-lowest px-4 py-2.5 border border-light-outline-variant/60">
          <span className="font-mono text-xs text-light-on-surface-variant">
            y[16] ({toBinary16(y0).slice(8)})
          </span>
          <input
            type="number"
            min={-32768}
            max={32767}
            value={y}
            onChange={(e) => {
              setY(Number(e.target.value) || 0);
              onInteract?.();
            }}
            className="w-24 text-right font-mono text-sm font-semibold text-light-on-surface bg-transparent focus:outline-none tabular-nums"
          />
        </label>
      </div>

      {/* Interactive SVG 6-Stage Datapath Pipeline */}
      <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant/50 p-4 overflow-x-auto">
        <svg
          viewBox="0 0 760 215"
          className="w-full min-w-[640px] h-52"
          role="img"
          aria-label="Interactive 6-stage Hack ALU datapath"
        >
          {/* Wires X path */}
          <line x1="80" y1="55" x2="140" y2="55" stroke="#6341D5" strokeWidth="3" />
          <line x1="220" y1="55" x2="275" y2="55" stroke="#6341D5" strokeWidth="3" />
          <path d="M 355 55 L 410 55 L 430 88" stroke="#6341D5" strokeWidth="3" fill="none" />

          {/* Wires Y path */}
          <line x1="80" y1="155" x2="140" y2="155" stroke="#0D9488" strokeWidth="3" />
          <line x1="220" y1="155" x2="275" y2="155" stroke="#0D9488" strokeWidth="3" />
          <path d="M 355 155 L 410 155 L 430 122" stroke="#0D9488" strokeWidth="3" fill="none" />

          {/* Core -> Post-neg -> Output */}
          <line x1="515" y1="105" x2="565" y2="105" stroke="#6341D5" strokeWidth="3.5" />
          <line x1="645" y1="105" x2="675" y2="105" stroke="#6341D5" strokeWidth="3.5" />

          {/* Input labels */}
          <rect x="14" y="34" width="66" height="42" rx="12" fill="#F1EBF8" />
          <text x="47" y="52" textAnchor="middle" fill="#484554" fontSize="10" fontFamily="Fira Code, monospace">
            x
          </text>
          <text x="47" y="68" textAnchor="middle" fill="#1C1A23" fontSize="13" fontWeight="700" fontFamily="Fira Code, monospace">
            {toSigned16(x0)}
          </text>

          <rect x="14" y="134" width="66" height="42" rx="12" fill="#CCFBF1" />
          <text x="47" y="152" textAnchor="middle" fill="#484554" fontSize="10" fontFamily="Fira Code, monospace">
            y
          </text>
          <text x="47" y="168" textAnchor="middle" fill="#1C1A23" fontSize="13" fontWeight="700" fontFamily="Fira Code, monospace">
            {toSigned16(y0)}
          </text>

          {/* Clickable Stage: zx */}
          <g onClick={() => toggleFlag('zx')} className="cursor-pointer">
            <rect
              x="140"
              y="32"
              width="80"
              height="46"
              rx="14"
              fill={flags.zx ? '#6341D5' : '#FFFFFF'}
              stroke="#6341D5"
              strokeWidth="2"
            />
            <text x="180" y="51" textAnchor="middle" fill={flags.zx ? '#FFFFFF' : '#1C1A23'} fontSize="12" fontWeight="700" fontFamily="Fira Code, monospace">
              zx={flags.zx ? 1 : 0}
            </text>
            <text x="180" y="68" textAnchor="middle" fill={flags.zx ? '#E7DEFF' : '#484554'} fontSize="11" fontFamily="Fira Code, monospace">
              → {toSigned16(x1)}
            </text>
          </g>

          {/* Clickable Stage: nx */}
          <g onClick={() => toggleFlag('nx')} className="cursor-pointer">
            <rect
              x="275"
              y="32"
              width="80"
              height="46"
              rx="14"
              fill={flags.nx ? '#6341D5' : '#FFFFFF'}
              stroke="#6341D5"
              strokeWidth="2"
            />
            <text x="315" y="51" textAnchor="middle" fill={flags.nx ? '#FFFFFF' : '#1C1A23'} fontSize="12" fontWeight="700" fontFamily="Fira Code, monospace">
              nx={flags.nx ? 1 : 0}
            </text>
            <text x="315" y="68" textAnchor="middle" fill={flags.nx ? '#E7DEFF' : '#484554'} fontSize="11" fontFamily="Fira Code, monospace">
              → {toSigned16(x2)}
            </text>
          </g>

          {/* Clickable Stage: zy */}
          <g onClick={() => toggleFlag('zy')} className="cursor-pointer">
            <rect
              x="140"
              y="132"
              width="80"
              height="46"
              rx="14"
              fill={flags.zy ? '#0D9488' : '#FFFFFF'}
              stroke="#0D9488"
              strokeWidth="2"
            />
            <text x="180" y="151" textAnchor="middle" fill={flags.zy ? '#FFFFFF' : '#1C1A23'} fontSize="12" fontWeight="700" fontFamily="Fira Code, monospace">
              zy={flags.zy ? 1 : 0}
            </text>
            <text x="180" y="168" textAnchor="middle" fill={flags.zy ? '#CCFBF1' : '#484554'} fontSize="11" fontFamily="Fira Code, monospace">
              → {toSigned16(y1)}
            </text>
          </g>

          {/* Clickable Stage: ny */}
          <g onClick={() => toggleFlag('ny')} className="cursor-pointer">
            <rect
              x="275"
              y="132"
              width="80"
              height="46"
              rx="14"
              fill={flags.ny ? '#0D9488' : '#FFFFFF'}
              stroke="#0D9488"
              strokeWidth="2"
            />
            <text x="315" y="151" textAnchor="middle" fill={flags.ny ? '#FFFFFF' : '#1C1A23'} fontSize="12" fontWeight="700" fontFamily="Fira Code, monospace">
              ny={flags.ny ? 1 : 0}
            </text>
            <text x="315" y="168" textAnchor="middle" fill={flags.ny ? '#CCFBF1' : '#484554'} fontSize="11" fontFamily="Fira Code, monospace">
              → {toSigned16(y2)}
            </text>
          </g>

          {/* Clickable Stage: f (Add / And) */}
          <g onClick={() => toggleFlag('f')} className="cursor-pointer">
            <rect
              x="422"
              y="72"
              width="94"
              height="66"
              rx="18"
              fill={flags.f ? '#99F6E4' : '#FDE68A'}
              stroke="#1C1A23"
              strokeWidth="1.8"
            />
            <text x="469" y="96" textAnchor="middle" fill="#1C1A23" fontSize="12" fontWeight="700" fontFamily="Fira Code, monospace">
              f={flags.f ? '1 (ADD)' : '0 (AND)'}
            </text>
            <text x="469" y="118" textAnchor="middle" fill="#1C1A23" fontSize="12" fontWeight="600" fontFamily="Fira Code, monospace">
              = {toSigned16(fOut)}
            </text>
          </g>

          {/* Clickable Stage: no */}
          <g onClick={() => toggleFlag('no')} className="cursor-pointer">
            <rect
              x="565"
              y="80"
              width="80"
              height="50"
              rx="14"
              fill={flags.no ? '#6341D5' : '#FFFFFF'}
              stroke="#6341D5"
              strokeWidth="2"
            />
            <text x="605" y="102" textAnchor="middle" fill={flags.no ? '#FFFFFF' : '#1C1A23'} fontSize="12" fontWeight="700" fontFamily="Fira Code, monospace">
              no={flags.no ? 1 : 0}
            </text>
            <text x="605" y="119" textAnchor="middle" fill={flags.no ? '#E7DEFF' : '#484554'} fontSize="10" fontFamily="Fira Code, monospace">
              {flags.no ? '~out' : 'pass'}
            </text>
          </g>

          {/* Output Register Box */}
          <rect x="675" y="72" width="74" height="66" rx="16" fill="#1C1A23" />
          <text x="712" y="95" textAnchor="middle" fill="#CBBEFF" fontSize="10" fontFamily="Rubik, sans-serif">
            OUT
          </text>
          <text x="712" y="120" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700" fontFamily="Fira Code, monospace">
            {signedOut}
          </text>
        </svg>
      </div>

      {/* Binary output + zr/ng status readout */}
      <div className="rounded-2xl bg-light-surface-container-lowest p-4 border border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-label text-xs text-light-on-surface-variant">
            16-Bit Two&apos;s Complement Bus
          </div>
          <div className="font-mono text-sm font-semibold text-light-primary tracking-wider tabular-nums">
            {toBinary16(finalOut).replace(/(.{4})/g, '$1 ').trim()}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full font-mono text-xs font-medium tabular-nums ${
              zr === 1
                ? 'bg-accent-mint text-light-on-surface'
                : 'bg-light-surface-container text-light-on-surface-variant'
            }`}
          >
            zr = {zr} {zr === 1 ? '(ZERO)' : ''}
          </span>
          <span
            className={`px-3 py-1 rounded-full font-mono text-xs font-medium tabular-nums ${
              ng === 1
                ? 'bg-accent-yellow text-light-on-surface'
                : 'bg-light-surface-container text-light-on-surface-variant'
            }`}
          >
            ng = {ng} {ng === 1 ? '(NEG)' : ''}
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Sequential Clock & Waveform Visualizer (Chapter 3)                      */
/* -------------------------------------------------------------------------- */
interface ClockSample {
  t: number;
  reset: boolean;
  load: boolean;
  inc: boolean;
  out: number;
}

function ClockWaveformVisualizer({ onInteract }: { onInteract?: () => void }) {
  const [inputVal, setInputVal] = useState(16);
  const [inc, setInc] = useState(true);
  const [load, setLoad] = useState(false);
  const [reset, setReset] = useState(false);
  const [autoClock, setAutoClock] = useState(false);
  const [history, setHistory] = useState<ClockSample[]>([
    { t: 0, reset: false, load: false, inc: true, out: 0 },
  ]);

  const latest = history[history.length - 1];

  const stepClock = () => {
    setHistory((prev) => {
      const last = prev[prev.length - 1];
      let nextOut = last.out;
      if (reset) nextOut = 0;
      else if (load) nextOut = toSigned16(inputVal);
      else if (inc) nextOut = toSigned16(last.out + 1);
      const next: ClockSample = {
        t: last.t + 1,
        reset,
        load,
        inc,
        out: nextOut,
      };
      return [...prev.slice(-7), next];
    });
    onInteract?.();
  };

  useEffect(() => {
    if (!autoClock) return;
    const id = window.setInterval(() => {
      stepClock();
    }, 900);
    return () => window.clearInterval(id);
  }, [autoClock, reset, load, inc, inputVal]);

  const handleResetAll = () => {
    setAutoClock(false);
    setHistory([{ t: 0, reset: false, load: false, inc: true, out: 0 }]);
  };

  const slotW = 76;

  return (
    <div className="rounded-[20px] bg-light-surface-container-low p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-title text-base font-semibold text-light-on-surface">
            Sequential Clock &amp; PC Timing Waveform Visualizer
          </h4>
          <p className="font-body text-xs text-light-on-surface-variant">
            Step or run the clock oscillator to observe edge-triggered state updates (reset &gt; load &gt; inc).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoClock((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-xs font-medium transition-colors cursor-pointer ${
              autoClock
                ? 'bg-accent-sky text-light-on-surface'
                : 'bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container'
            }`}
          >
            {autoClock ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoClock ? 'Pause Clock' : 'Auto Clock'}
          </button>
          <button
            type="button"
            onClick={stepClock}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-medium hover:bg-light-secondary transition-colors cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            Tick / Tock
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            aria-label="Reset waveform"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <label className="flex items-center justify-between gap-2 rounded-2xl bg-light-surface-container-lowest px-3.5 py-2 border border-light-outline-variant/60">
          <span className="font-mono text-xs text-light-on-surface-variant">in[16]</span>
          <input
            type="number"
            value={inputVal}
            onChange={(e) => setInputVal(Number(e.target.value) || 0)}
            className="w-16 text-right font-mono text-xs font-semibold text-light-on-surface bg-transparent focus:outline-none tabular-nums"
          />
        </label>
        <button
          type="button"
          onClick={() => setInc((v) => !v)}
          className={`px-3 py-2 rounded-2xl font-mono text-xs font-medium cursor-pointer transition-colors ${
            inc
              ? 'bg-accent-sky text-light-on-surface'
              : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant/60'
          }`}
        >
          inc = {inc ? 1 : 0}
        </button>
        <button
          type="button"
          onClick={() => setLoad((v) => !v)}
          className={`px-3 py-2 rounded-2xl font-mono text-xs font-medium cursor-pointer transition-colors ${
            load
              ? 'bg-accent-mint text-light-on-surface'
              : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant/60'
          }`}
        >
          load = {load ? 1 : 0}
        </button>
        <button
          type="button"
          onClick={() => setReset((v) => !v)}
          className={`px-3 py-2 rounded-2xl font-mono text-xs font-medium cursor-pointer transition-colors ${
            reset
              ? 'bg-accent-yellow text-light-on-surface'
              : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant/60'
          }`}
        >
          reset = {reset ? 1 : 0}
        </button>
      </div>

      {/* Live Multi-Channel SVG Timing Waveform */}
      <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant/50 p-4 overflow-x-auto">
        <svg
          viewBox="0 0 680 185"
          className="w-full min-w-[560px] h-44"
          role="img"
          aria-label="Clock and Program Counter timing waveform diagram"
        >
          {/* Channel Labels */}
          <text x="12" y="34" fill="#484554" fontSize="11" fontWeight="600" fontFamily="Fira Code, monospace">
            CLK
          </text>
          <text x="12" y="84" fill="#484554" fontSize="11" fontWeight="600" fontFamily="Fira Code, monospace">
            CTRL
          </text>
          <text x="12" y="142" fill="#6341D5" fontSize="11" fontWeight="700" fontFamily="Fira Code, monospace">
            out(t)
          </text>

          {history.map((sample, idx) => {
            const x = 68 + idx * slotW;
            const half = slotW / 2;
            const modeLabel = sample.reset
              ? 'RST'
              : sample.load
                ? 'LOAD'
                : sample.inc
                  ? 'INC'
                  : 'HOLD';
            const modeBg = sample.reset
              ? '#FDE68A'
              : sample.load
                ? '#99F6E4'
                : sample.inc
                  ? '#BAE6FD'
                  : '#ECE6F3';

            return (
              <g key={sample.t}>
                {/* Vertical clock grid */}
                <line
                  x1={x}
                  y1="14"
                  x2={x}
                  y2="168"
                  stroke="#ECE6F3"
                  strokeDasharray="3 3"
                />
                {/* Square wave pulse for CLK */}
                <path
                  d={`M ${x} 42 L ${x} 20 L ${x + half} 20 L ${x + half} 42 L ${x + slotW} 42`}
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="2.5"
                />
                {/* Control mode pill */}
                <rect x={x + 8} y="66" width={slotW - 16} height="26" rx="8" fill={modeBg} />
                <text
                  x={x + slotW / 2}
                  y="83"
                  textAnchor="middle"
                  fill="#1C1A23"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="Fira Code, monospace"
                >
                  {modeLabel}
                </text>

                {/* Stored Register Bus Value */}
                <rect
                  x={x + 6}
                  y="118"
                  width={slotW - 12}
                  height="36"
                  rx="10"
                  fill={idx === history.length - 1 ? '#6341D5' : '#F7F1FE'}
                  stroke="#6341D5"
                  strokeWidth="1.5"
                />
                <text
                  x={x + slotW / 2}
                  y="141"
                  textAnchor="middle"
                  fill={idx === history.length - 1 ? '#FFFFFF' : '#1C1A23'}
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="Fira Code, monospace"
                >
                  {sample.out}
                </text>

                {/* Cycle timestamp */}
                <text
                  x={x + slotW / 2}
                  y="176"
                  textAnchor="middle"
                  fill="#797586"
                  fontSize="10"
                  fontFamily="Fira Code, monospace"
                >
                  t={sample.t}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-light-on-surface-variant">
        <span>
          Current Cycle: <strong className="text-light-primary">t={latest.t}</strong>
        </span>
        <span>
          PC Register: <strong className="text-light-on-surface">{latest.out}</strong> (
          {toBinary16(latest.out)})
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Hack CPU & Memory-Mapped Screen Simulator (Chapter 4)                   */
/* -------------------------------------------------------------------------- */
const MULT_PROGRAM = [
  { line: '@R2', desc: 'A = 2 (result register)' },
  { line: 'M=0', desc: 'RAM[2] = 0' },
  { line: '@R1', desc: 'A = 1 (multiplier)' },
  { line: 'D=M', desc: 'D = RAM[1]' },
  { line: '@count', desc: 'A = 16 (loop counter)' },
  { line: 'M=D', desc: 'count = RAM[1]' },
  { line: '(LOOP) @count', desc: 'Check remaining iterations' },
  { line: 'D=M; JEQ END', desc: 'If count == 0 jump to END' },
  { line: '@R0 -> R2+=R0', desc: 'RAM[2] = RAM[2] + RAM[0]' },
  { line: 'count=count-1', desc: 'Decrement counter & loop' },
  { line: '(END) 0;JMP', desc: 'Program halted' },
];

function HackCpuScreenSimulator({ onInteract }: { onInteract?: () => void }) {
  const [r0, setR0] = useState(4);
  const [r1, setR1] = useState(3);
  const [r2, setR2] = useState(0);
  const [count, setCount] = useState(0);
  const [regA, setRegA] = useState(0);
  const [regD, setRegD] = useState(0);
  const [pc, setPc] = useState(0);

  const [kbdActive, setKbdActive] = useState(false);
  const [pixels, setPixels] = useState<boolean[]>(() => Array(96).fill(false));

  const stepMult = () => {
    onInteract?.();
    if (pc === 0) {
      setRegA(2);
      setPc(1);
    } else if (pc === 1) {
      setR2(0);
      setPc(2);
    } else if (pc === 2) {
      setRegA(1);
      setPc(3);
    } else if (pc === 3) {
      setRegD(r1);
      setPc(4);
    } else if (pc === 4) {
      setRegA(16);
      setPc(5);
    } else if (pc === 5) {
      setCount(r1);
      setPc(6);
    } else if (pc === 6) {
      setRegA(16);
      setPc(7);
    } else if (pc === 7) {
      setRegD(count);
      if (count <= 0) {
        setPc(10);
      } else {
        setPc(8);
      }
    } else if (pc === 8) {
      setRegD(r0);
      setR2((v) => v + r0);
      setPc(9);
    } else if (pc === 9) {
      setCount((c) => c - 1);
      setPc(6);
    }
  };

  const resetCpu = () => {
    setR2(0);
    setCount(0);
    setRegA(0);
    setRegD(0);
    setPc(0);
  };

  const toggleKeyboardFill = () => {
    const next = !kbdActive;
    setKbdActive(next);
    setPixels(Array(96).fill(next));
    onInteract?.();
  };

  const togglePixel = (idx: number) => {
    setPixels((prev) => prev.map((v, i) => (i === idx ? !v : v)));
    onInteract?.();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left: Mult.asm Step-Through CPU Emulator */}
      <div className="lg:col-span-7 rounded-[20px] bg-light-surface-container-low p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-title text-base font-semibold text-light-on-surface">
              Hack CPU Step-Through (Mult.asm)
            </h4>
            <p className="font-body text-xs text-light-on-surface-variant">
              Step through instructions to compute RAM[2] = RAM[0] × RAM[1].
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={stepMult}
              disabled={pc === 10}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-medium hover:bg-light-secondary disabled:opacity-50 transition-colors cursor-pointer"
            >
              <StepForward className="w-3.5 h-3.5" />
              Step CPU
            </button>
            <button
              type="button"
              onClick={resetCpu}
              aria-label="Reset CPU"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Editable R0 / R1 + Live Register Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          <label className="rounded-xl bg-light-surface-container-lowest px-2.5 py-2 border border-light-outline-variant/60 flex flex-col">
            <span className="font-mono text-[10px] text-light-on-surface-variant">RAM[0]</span>
            <input
              type="number"
              min={0}
              max={20}
              value={r0}
              onChange={(e) => {
                setR0(Math.max(0, Math.min(20, Number(e.target.value) || 0)));
                resetCpu();
              }}
              className="font-mono text-sm font-bold text-light-on-surface bg-transparent focus:outline-none tabular-nums"
            />
          </label>
          <label className="rounded-xl bg-light-surface-container-lowest px-2.5 py-2 border border-light-outline-variant/60 flex flex-col">
            <span className="font-mono text-[10px] text-light-on-surface-variant">RAM[1]</span>
            <input
              type="number"
              min={0}
              max={20}
              value={r1}
              onChange={(e) => {
                setR1(Math.max(0, Math.min(20, Number(e.target.value) || 0)));
                resetCpu();
              }}
              className="font-mono text-sm font-bold text-light-on-surface bg-transparent focus:outline-none tabular-nums"
            />
          </label>
          <div className="rounded-xl bg-accent-lilac/70 px-2.5 py-2 flex flex-col">
            <span className="font-mono text-[10px] text-light-on-surface-variant">RAM[2]</span>
            <span className="font-mono text-sm font-bold text-light-on-surface tabular-nums">
              {r2}
            </span>
          </div>
          <div className="rounded-xl bg-light-surface-container-lowest px-2.5 py-2 border border-light-outline-variant/50 flex flex-col">
            <span className="font-mono text-[10px] text-light-on-surface-variant">A / D</span>
            <span className="font-mono text-sm font-bold text-light-primary tabular-nums">
              {regA} / {regD}
            </span>
          </div>
          <div className="rounded-xl bg-light-surface-container-lowest px-2.5 py-2 border border-light-outline-variant/50 flex flex-col">
            <span className="font-mono text-[10px] text-light-on-surface-variant">PC</span>
            <span className="font-mono text-sm font-bold text-light-on-surface tabular-nums">
              {pc}
            </span>
          </div>
        </div>

        {/* Instruction Listing */}
        <div className="rounded-2xl bg-light-inverse-surface text-light-inverse-on-surface p-3 max-h-48 overflow-y-auto font-mono text-xs flex flex-col gap-1">
          {MULT_PROGRAM.map((inst, idx) => (
            <div
              key={idx}
              className={`px-2.5 py-1 rounded-lg flex items-center justify-between gap-2 ${
                pc === idx
                  ? 'bg-light-primary text-light-on-primary font-semibold'
                  : 'text-light-inverse-on-surface/75'
              }`}
            >
              <span>
                <span className="opacity-60 mr-2 tabular-nums">
                  {String(idx).padStart(2, '0')}
                </span>
                {inst.line}
              </span>
              <span className="text-[10px] opacity-80 truncate">{inst.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Memory-Mapped Pixel Screen (@SCREEN) & Keyboard (@KBD) */}
      <div className="lg:col-span-5 rounded-[20px] bg-light-surface-container-low p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="font-title text-sm font-semibold text-light-on-surface">
              @SCREEN Memory-Mapped Display
            </h4>
            <p className="font-body text-xs text-light-on-surface-variant">
              Click pixels or toggle @KBD (24576) to run Fill.asm.
            </p>
          </div>
          <span className="font-mono text-xs text-light-primary tabular-nums">
            KBD={kbdActive ? 65 : 0}
          </span>
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest p-3 border border-light-outline-variant/60">
          <div className="grid grid-cols-12 gap-1">
            {pixels.map((on, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Toggle screen pixel ${idx}`}
                onClick={() => togglePixel(idx)}
                className={`aspect-square rounded-[4px] transition-colors cursor-pointer ${
                  on
                    ? 'bg-light-on-surface'
                    : 'bg-light-surface-container-high hover:bg-accent-lavender/50'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleKeyboardFill}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full font-label text-xs font-medium transition-colors cursor-pointer ${
              kbdActive
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-accent-lilac text-light-on-surface hover:bg-accent-lavender'
            }`}
          >
            <Keyboard className="w-4 h-4" aria-hidden="true" />
            {kbdActive ? 'Release Key (Fill White)' : 'Hold Key (Fill Black)'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Unified Studio Wrapper                                                     */
/* -------------------------------------------------------------------------- */
export function HardwareVisualizerStudio({
  initialTab = 1,
  compact = false,
  onSimulationStep,
}: HardwareVisualizerStudioProps) {
  const [activeTab, setActiveTab] = useState<1 | 2 | 3 | 4>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const tabs: Array<{ id: 1 | 2 | 3 | 4; label: string; chip: string; icon: typeof Cpu }> = [
    { id: 1, label: 'Logic Gates', chip: 'Ch 1', icon: Layers },
    { id: 2, label: '16-Bit ALU', chip: 'Ch 2', icon: Cpu },
    { id: 3, label: 'Clock & PC', chip: 'Ch 3', icon: Activity },
    { id: 4, label: 'CPU & Screen', chip: 'Ch 4', icon: Terminal },
  ];

  return (
    <section
      id={compact ? undefined : 'simulations'}
      aria-label="Interactive hardware visualizers and simulations"
      className={
        compact
          ? 'flex flex-col gap-3 min-w-0'
          : 'rounded-[24px] bg-light-surface-container-lowest p-4 sm:p-6 shadow-sm flex flex-col gap-5 min-w-0'
      }
    >
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-headline text-xl sm:text-[22px] leading-[28px] font-semibold text-light-on-surface">
              Interactive Visualizers &amp; Hardware Simulations
            </h2>
            <p className="font-body text-xs sm:text-[14px] leading-[20px] text-light-on-surface-variant">
              Experiment directly with live logic gates, the 16-bit Hack ALU datapath, clock waveforms, and Hack assembly execution.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Hardware simulation layers"
            className="flex flex-wrap items-center gap-1 p-1 rounded-[20px] sm:rounded-full bg-light-surface-container-low w-full sm:w-auto"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 1 && <LogicCircuitVisualizer onInteract={onSimulationStep} />}
      {activeTab === 2 && <AluDatapathVisualizer onInteract={onSimulationStep} />}
      {activeTab === 3 && <ClockWaveformVisualizer onInteract={onSimulationStep} />}
      {activeTab === 4 && <HackCpuScreenSimulator onInteract={onSimulationStep} />}
    </section>
  );
}
