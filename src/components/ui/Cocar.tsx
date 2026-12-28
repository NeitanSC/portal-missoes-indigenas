import { cn } from "@/lib/utils/cn";

/*
 * Cocar em leque inspirado na plumária dos Gavião (Ikolen) e dos Zoró de
 * Rondônia e Mato Grosso: penas de gavião-real (cinza com barras escuras),
 * penas vermelhas de arara com ponta azul e penas amarelas curtas na frente,
 * presas a um aro duplo de taquara amarrado com fio de algodão. Das pontas
 * do aro pendem fieiras de coquinhos de tucumã.
 * É uma ilustração livre, não a reprodução de uma peça específica.
 */

const CENTER_X = 300;
const CENTER_Y = 330;
const RING_RADIUS = 46;

interface FeatherRow {
  count: number;
  spread: number;
  length: number;
  width: number;
  fill: string;
  shaft: string;
  delay: number;
}

const ROWS: FeatherRow[] = [
  { count: 13, spread: 80, length: 236, width: 40, fill: "url(#cocar-gaviao)", shaft: "#efe9dc", delay: 0 },
  { count: 12, spread: 73, length: 182, width: 37, fill: "url(#cocar-arara)", shaft: "#f3c9b9", delay: 260 },
  { count: 11, spread: 68, length: 108, width: 34, fill: "url(#cocar-amarela)", shaft: "#fff3cf", delay: 520 },
];

/** Contorno de uma pena em pé, com a base na origem e a ponta para cima */
function featherPath(length: number, width: number) {
  const half = width / 2;
  return `M0 0 C ${half * 1.05} ${-length * 0.16} ${half * 1.1} ${-length * 0.82} 0 ${-length} C ${-half * 1.1} ${-length * 0.82} ${-half * 1.05} ${-length * 0.16} 0 0 Z`;
}

/** Ângulos distribuídos por igual entre -spread e +spread */
function anglesFor(count: number, spread: number) {
  return Array.from({ length: count }, (_, i) => -spread + (2 * spread * i) / (count - 1));
}

interface CocarProps {
  className?: string;
  /** Liga a abertura das penas e o balanço contínuo */
  animated?: boolean;
}

export function Cocar({ className, animated = true }: CocarProps) {
  return (
    <svg viewBox="0 30 600 340" className={cn("overflow-visible", className)} aria-hidden focusable="false">
      <defs>
        {/* Barras do gavião-real, no sentido da largura da pena */}
        <pattern id="cocar-gaviao" width="1" height="0.1" patternContentUnits="objectBoundingBox">
          <rect width="1" height="0.1" fill="#a9a59c" />
          <rect y="0.064" width="1" height="0.036" fill="#3a332d" />
        </pattern>
        {/* Arara-vermelha: corpo vermelho e ponta azul */}
        <linearGradient id="cocar-arara" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#7d2414" />
          <stop offset="0.25" stopColor="#c0391f" />
          <stop offset="0.72" stopColor="#d8462a" />
          <stop offset="0.86" stopColor="#2a5f8f" />
          <stop offset="1" stopColor="#1d4870" />
        </linearGradient>
        {/* Penas amarelas curtas, com a base puxando para o laranja */}
        <linearGradient id="cocar-amarela" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#c7742a" />
          <stop offset="0.45" stopColor="#e2b146" />
          <stop offset="1" stopColor="#f2d27a" />
        </linearGradient>
      </defs>

      <g
        className={animated ? "animate-[cocar-balanco_9s_ease-in-out_infinite]" : undefined}
        style={{ transformOrigin: `${CENTER_X}px ${CENTER_Y}px` }}
      >
        {/* Fieiras de tucumã pendendo das pontas do aro */}
        {[-1, 1].map((side) => (
          <g key={side} fill="#2b2622" stroke="#c9a85c" strokeOpacity=".7" strokeWidth="1">
            <path
              d={`M${CENTER_X + side * 56} ${CENTER_Y - 4} q ${side * 6} 22 ${side * 2} 44`}
              stroke="#c9a85c"
              strokeWidth="1.5"
              fill="none"
            />
            {[10, 20, 30, 40].map((dy) => (
              <circle key={dy} cx={CENTER_X + side * (58 + dy / 12)} cy={CENTER_Y - 4 + dy} r={dy === 40 ? 5 : 3.6} />
            ))}
            <circle cx={CENTER_X + side * 60} cy={CENTER_Y + 46} r="2.6" fill="#a8361e" />
          </g>
        ))}

        {ROWS.map((row, rowIndex) =>
          anglesFor(row.count, row.spread).map((angle, i) => (
            <g
              key={`${rowIndex}-${i}`}
              transform={`translate(${CENTER_X} ${CENTER_Y}) rotate(${angle}) translate(0 ${-RING_RADIUS + rowIndex * 4})`}
            >
              <g
                className={animated ? "animate-[pena-abre_1.1s_cubic-bezier(.2,.8,.2,1)_both]" : undefined}
                style={{ transformOrigin: "0 0", animationDelay: `${row.delay + Math.abs(angle) * 6}ms` }}
              >
                <path d={featherPath(row.length, row.width)} fill={row.fill} />
                <path d={`M0 0 L0 ${-row.length * 0.96}`} stroke={row.shaft} strokeOpacity=".55" strokeWidth="1.2" />
              </g>
            </g>
          ))
        )}

        {/* Aro duplo de taquara com amarrações de algodão */}
        <path
          d={`M${CENTER_X - 58} ${CENTER_Y} A 58 58 0 0 1 ${CENTER_X + 58} ${CENTER_Y}`}
          fill="none"
          stroke="#b8925a"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d={`M${CENTER_X - 58} ${CENTER_Y} A 58 58 0 0 1 ${CENTER_X + 58} ${CENTER_Y}`}
          fill="none"
          stroke="#f1e8d6"
          strokeWidth="9"
          strokeDasharray="2 9"
        />
        <path
          d={`M${CENTER_X - 44} ${CENTER_Y} A 44 44 0 0 1 ${CENTER_X + 44} ${CENTER_Y}`}
          fill="none"
          stroke="#8f6c3d"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
