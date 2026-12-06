import { GAME_ICONS } from '../data/gameIcons.js';

const ICON_ALIASES = {
  // Existing app aliases -> Game-Icons.net names
  'bar-chart': 'chart',
  'line-chart': 'chart',
  console: 'gamepad',
  joystick: 'gamepad',
  atom: 'atomic-slashes',
  laptop: 'pc',
  'windows-10': 'pc',
  target: 'bullseye',
  maintenance: 'gears',
  clipboard: 'scroll-unfurled',
  download: 'cloud-download',
  lock: 'padlock',
  star: 'star-formation',
  leaf: 'oak-leaf',
  medal: 'trophy',
  email: 'envelope',
  'waving-hand': 'hand',
  lightning: 'lightning-arc',
  checkmark: 'check-mark',
  book: 'book-cover',
  sword: 'broadsword',
  'moon-symbol': 'moon',
  backpack: 'knapsack',
  exit: 'exit-door',
  search: 'magnifying-glass',
  warning: 'hazard-sign',
  // Legacy emoji aliases -> Game-Icons.net names
  '🗺️': 'treasure-map',
  '🌄': 'mountains',
  '🦴': 'skeleton',
  '✨': 'sparkles',
  '📝': 'scroll-quill',
  '📦': 'chest',
  '📱': 'smartphone',
  '🗡️': 'broadsword',
  '⚔️': 'crossed-swords',
  '🔐': 'locked-chest',
  '🔒': 'padlock',
  '⚠️': 'hazard-sign',
  '💎': 'gems',
  '🔑': 'key',
  '⏳': 'hourglass',
  '👥': 'team-idea',
  '📬': 'envelope',
  '🎮': 'gamepad',
  '🔍': 'magnifying-glass',
};

const ICON_COLORS = {
  'check-mark': '#2ee6a6',
  'oak-leaf': '#34d399',
  'star-formation': '#43b1b1',
  crown: '#ffd700',
  trophy: '#ffd700',
  gems: '#38bdf8',
  'lightning-arc': '#ffd700',
  'hazard-sign': '#ffb02e',
  cancel: '#ff4d6d',
  'exit-door': '#fca5a5',
  'treasure-map': '#ffd700',
  mountains: '#43b1b1',
  skeleton: '#e2e8f0',
  sparkles: '#ffd700',
  'scroll-quill': '#43b1b1',
  chest: '#ffd700',
  broadsword: '#ffd700',
  'crossed-swords': '#ffd700',
  'locked-chest': '#9ca3af',
  padlock: '#9ca3af',
};

export default function Icon({ name, size = 48, className, style, color }) {
  const resolvedKey = ICON_ALIASES[name] || name;
  const paths = GAME_ICONS[resolvedKey];

  if (!paths) {
    return (
      <span
        className={className}
        style={{
          fontSize: `${size}px`,
          lineHeight: 1,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          verticalAlign: 'middle',
          ...style,
        }}
        aria-hidden="true"
      >
        {name}
      </span>
    );
  }

  const fillColor = color || ICON_COLORS[resolvedKey] || '#43b1b1';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill={fillColor}
      className={className}
      aria-hidden="true"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        verticalAlign: 'middle',
        display: 'inline-block',
        flexShrink: 0,
        filter: 'drop-shadow(0 0 6px rgba(67, 177, 177, 0.25))',
        ...style,
      }}
    >
      {paths.map((item, idx) =>
        typeof item === 'string' ? (
          <path key={idx} d={item} />
        ) : (
          <path key={idx} d={item.d} fillOpacity={item.opacity} />
        )
      )}
    </svg>
  );
}
