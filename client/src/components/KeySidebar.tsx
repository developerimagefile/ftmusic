import type { MusicKey } from '../types/music';

interface KeySidebarProps {
  keys: MusicKey[];
  selectedKeyId: number;
  onSelectKey: (keyId: number) => void;
}

export function KeySidebar({ keys, selectedKeyId, onSelectKey }: KeySidebarProps) {
  return (
    <aside className="key-sidebar" aria-label="Musical keys">
      <div className="key-list">
        {keys.map((k) => {
          const isActive = k.id === selectedKeyId;
          return (
            <button
              key={k.id}
              type="button"
              onClick={() => onSelectKey(k.id)}
              className={`key-btn ${isActive ? 'active' : ''}`}
              aria-pressed={isActive}
            >
              {k.name}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
