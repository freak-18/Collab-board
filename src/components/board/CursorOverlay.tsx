interface CursorState {
  x: number;
  y: number;
  name: string;
  color: string;
}

interface Props {
  cursors: Record<string, CursorState>;
  pan: { x: number; y: number };
  zoom: number;
}

export default function CursorOverlay({ cursors, pan, zoom }: Props) {
  return (
    <>
      {Object.entries(cursors).map(([id, cursor]) => (
        <div
          key={id}
          className="absolute pointer-events-none transition-all duration-75"
          style={{
            left: cursor.x * zoom + pan.x,
            top: cursor.y * zoom + pan.y,
            zIndex: 99999,
          }}
        >
          <svg width="16" height="20" viewBox="0 0 16 20" fill="none">
            <path d="M1 1L6 18L8.5 10.5L15 8.5L1 1Z" fill={cursor.color} stroke="white" strokeWidth="1" />
          </svg>
          <span
            className="ml-4 -mt-1 px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap"
            style={{ backgroundColor: cursor.color, color: '#000' }}
          >
            {cursor.name}
          </span>
        </div>
      ))}
    </>
  );
}
