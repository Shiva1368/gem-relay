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
    name: 'Ember',
  },
  1: {
    face: 'linear-gradient(145deg, #7dd3fc 0%, #0ea5e9 55%, #0c6da3 100%)',
    edge: '#8fd9ff',
    glow: 'rgba(14, 165, 233, 0.55)',
    name: 'Tide',
  },
  2: {
    face: 'linear-gradient(145deg, #86efac 0%, #22c55e 55%, #15803d 100%)',
    edge: '#9df3bb',
    glow: 'rgba(34, 197, 94, 0.55)',
    name: 'Leaf',
  },
  3: {
    face: 'linear-gradient(145deg, #fde047 0%, #f5b301 55%, #b97e09 100%)',
    edge: '#fce65c',
    glow: 'rgba(245, 179, 1, 0.55)',
    name: 'Sun',
  },
  4: {
    face: 'linear-gradient(145deg, #f9a8d4 0%, #ec4899 55%, #a8216b 100%)',
    edge: '#fbb2dd',
    glow: 'rgba(236, 72, 153, 0.55)',
    name: 'Bloom',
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
      className={`relative h-full w-full ${animClass} ${pulseClass}`}
      style={{ filter: `drop-shadow(0 3px 4px rgba(0,0,0,.55)) drop-shadow(0 0 ${hint ? 9 : 4}px ${style.glow})` }}
    >
      <div
        className="absolute inset-[5%]"
        style={{
          clipPath: 'polygon(50% 0%, 88% 17%, 100% 50%, 82% 86%, 50% 100%, 16% 84%, 0% 50%, 14% 16%)',
          background: style.face,
          boxShadow: selected
            ? `0 0 0 3px rgba(255,255,255,.95), 0 0 18px 5px ${style.glow}, inset 0 2px 5px rgba(255,255,255,.7), inset 0 -5px 9px rgba(0,0,0,.4)`
            : `0 0 12px 1px ${style.glow}, inset 0 2px 5px rgba(255,255,255,.65), inset 0 -5px 9px rgba(0,0,0,.4)`,
          border: `1px solid ${style.edge}`,
        }}
      >
        <span className="absolute inset-[12%] opacity-35" style={{ clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)', background: 'linear-gradient(135deg, rgba(255,255,255,.9), transparent 60%)' }} />
        <span className="absolute left-[22%] top-[13%] h-[18%] w-[35%] rounded-full bg-white/80 blur-[2px]" />
      </div>
    </div>
  );
}
