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
        {/* Soft leaf pair anchors the bloom and gives each piece a garden identity. */}
        <path d="M47 75 C34 68 20 73 17 88 C31 91 42 85 47 75Z" fill="#477d50" stroke="#b8dca0" strokeWidth="1.8" />
        <path d="M53 75 C66 68 80 73 83 88 C69 91 58 85 53 75Z" fill="#477d50" stroke="#b8dca0" strokeWidth="1.8" />
        <path d="M24 85 Q34 78 43 77 M76 85 Q66 78 57 77" fill="none" stroke="#d7efb8" strokeWidth="1.2" opacity=".8" />

        {/* Eight dimensional petals: dark rim, saturated body and a soft specular ridge. */}
        <g>
          {Array.from({ length: 8 }, (_, index) => (
            <g key={index} transform={`rotate(${index * 45} 50 50)`}>
              <ellipse cx="50" cy="27" rx="13.8" ry="22.5" fill="#173c2b" opacity=".62" />
              <ellipse
                cx="50"
                cy="26"
                rx="12.2"
                ry="20.5"
                fill={style.edge}
                stroke={selected ? '#fff8d8' : 'rgba(255,255,255,.62)'}
                strokeWidth={selected ? '2.8' : '1.5'}
              />
              <ellipse cx="47.5" cy="20" rx="4.1" ry="10.5" fill="#ffffff" opacity=".22" />
              <ellipse cx="53.5" cy="31" rx="5.8" ry="10.2" fill="#552c38" opacity=".12" />
            </g>
          ))}
        </g>

        {/* Raised golden nectar centre with concentric bevels and a bright catchlight. */}
        <circle cx="50" cy="50" r="17.5" fill="#9b6424" opacity=".55" />
        <circle cx="50" cy="48.5" r="15.8" fill="#e7b94f" stroke="#fff0b0" strokeWidth="2" />
        <circle cx="50" cy="48" r="11.5" fill="#fff0b5" opacity=".52" />
        <circle cx="50" cy="48" r="7.5" fill="#fff9df" opacity=".92" />
        <ellipse cx="44.5" cy="42.5" rx="4.2" ry="2.6" fill="#ffffff" opacity=".8" />
        <circle cx="56" cy="54" r="2" fill="#d89a35" opacity=".8" />

        {selected && (
          <>
            <circle cx="50" cy="50" r="46" fill="none" stroke="#fff8d8" strokeWidth="3" opacity=".95" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="#fff8d8" strokeWidth="1" opacity=".55" />
          </>
        )}
      </svg>
    </div>
  );
}
