import type { GemType } from '@/game/engine';

export const GEM_COUNT = 5;

export const GEM_STYLES: Record<
  GemType,
  { face: string; edge: string; glow: string; name: string }
> = {
  0: {
    face: 'linear-gradient(145deg, #ff8f6b 0%, #f6491f 55%, #c22e0d 100%)',
    edge: '#ff9d7a',
    glow: 'rgba(246, 73, 31, 0.55)',
    name: 'Ember Bloom',
  },
  1: {
    face: 'linear-gradient(145deg, #7dd3fc 0%, #0ea5e9 55%, #0c6da3 100%)',
    edge: '#8fd9ff',
    glow: 'rgba(14, 165, 233, 0.55)',
    name: 'Moonflower',
  },
  2: {
    face: 'linear-gradient(145deg, #86efac 0%, #22c55e 55%, #15803d 100%)',
    edge: '#9df3bb',
    glow: 'rgba(34, 197, 94, 0.55)',
    name: 'Clover Bloom',
  },
  3: {
    face: 'linear-gradient(145deg, #fde047 0%, #f5b301 55%, #b97e09 100%)',
    edge: '#fce65c',
    glow: 'rgba(245, 179, 1, 0.55)',
    name: 'Sunflower',
  },
  4: {
    face: 'linear-gradient(145deg, #f9a8d4 0%, #ec4899 55%, #a8216b 100%)',
    edge: '#fbb2dd',
    glow: 'rgba(236, 72, 153, 0.55)',
    name: 'Rose Bloom',
  },
};

interface GemProps {
  type: GemType;
  selected?: boolean;
  hint?: boolean;
  popping?: boolean;
  landing?: boolean;
}

export default function Gem({ type, selected, hint, popping, landing }: GemProps) {
  const style = GEM_STYLES[type];
  const animClass = popping ? 'gem-pop' : landing ? 'gem-land' : '';
  const pulseClass = selected || hint ? 'hint-pulse' : '';

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center ${animClass} ${pulseClass}`}
      style={{
        filter: `drop-shadow(0 3px 4px rgba(0,0,0,.42)) drop-shadow(0 0 ${hint ? 12 : 5}px ${style.glow})`,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full overflow-visible"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id={`petal-shine-${type}`} cx="32%" cy="24%" r="80%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".96" />
            <stop offset="48%" stopColor={style.edge} />
            <stop offset="100%" stopColor="#173d2b" stopOpacity=".72" />
          </radialGradient>
        </defs>
        <g
          stroke={selected ? "#fff8d8" : "rgba(255,255,255,.55)"}
          strokeWidth={selected ? "2.8" : "1.5"}
          fill={`url(#petal-shine-${type})`}
        >
          {Array.from({ length: 8 }, (_, index) => (
            <ellipse
              key={index}
              cx="50"
              cy="27"
              rx="12.5"
              ry="21"
              transform={`rotate(${index * 45} 50 50)`}
            />
          ))}
        </g>
        <circle cx="50" cy="50" r="15.5" fill="#f6df91" stroke="#fff4c4" strokeWidth="2" />
        <circle cx="50" cy="50" r="8" fill="#fff8d9" opacity=".92" />
        <circle cx="45" cy="44" r="3" fill="#ffffff" opacity=".72" />
        <path d="M22 76 Q12 91 4 83 Q11 73 22 76Z" fill="#8bc58b" stroke="#d6edbb" strokeWidth="1.5" />
        <path d="M78 76 Q88 91 96 83 Q89 73 78 76Z" fill="#8bc58b" stroke="#d6edbb" strokeWidth="1.5" />
        {selected && <circle cx="50" cy="50" r="46" fill="none" stroke="#fff8d8" strokeWidth="3" opacity=".9" />}
      </svg>
    </div>
  );
}
