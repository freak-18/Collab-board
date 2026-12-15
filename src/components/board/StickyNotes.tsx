import { useState, useRef, useCallback, memo, useEffect } from 'react';
import { X } from 'lucide-react';

interface Note {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  width?: number;
  height?: number;
}

interface StickyNoteProps {
  note: Note;
  onUpdate: (noteId: string, updates: Partial<Note>) => void;
  onDelete: (noteId: string) => void;
}

const StickyNote = memo(({ note, onUpdate, onDelete }: StickyNoteProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(!note.text);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const noteRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).tagName === 'TEXTAREA') return;
    setIsDragging(true);
    const rect = noteRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      onUpdate(note.id, { x: newX, y: newY });
    }
  }, [isDragging, dragOffset, note.id, onUpdate]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate(note.id, { text: e.target.value });
  }, [note.id, onUpdate]);

  return (
    <div
      ref={noteRef}
      className="absolute shadow-lg rounded-lg p-3 cursor-move select-none"
      style={{
        left: note.x,
        top: note.y,
        width: note.width || 200,
        height: note.height || 150,
        backgroundColor: note.color || '#FFF9C4',
        zIndex: 20,
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={() => setIsEditing(true)}
    >
      <div className="flex justify-end mb-1">
        <button
          onClick={() => onDelete(note.id)}
          className="text-gray-600 hover:text-red-600 transition-colors p-1"
          title="Delete note"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {isEditing ? (
        <textarea
          value={note.text}
          onChange={handleTextChange}
          onBlur={() => note.text.trim() && setIsEditing(false)}
          autoFocus
          className="w-full h-[calc(100%-28px)] bg-transparent border-none outline-none resize-none text-sm"
          placeholder="Type your note..."
        />
      ) : (
        <div className="w-full h-[calc(100%-28px)] overflow-auto text-sm whitespace-pre-wrap">
          {note.text}
        </div>
      )}
    </div>
  );
});

interface StickyNotesProps {
  notes: Note[];
  onUpdateNote: (noteId: string, updates: Partial<Note>) => void;
  onDeleteNote: (noteId: string) => void;
}

export default memo(function StickyNotes({ notes, onUpdateNote, onDeleteNote }: StickyNotesProps) {
  return (
    <>
      {notes.map((note) => (
        <StickyNote
          key={note.id}
          note={note}
          onUpdate={onUpdateNote}
          onDelete={onDeleteNote}
        />
      ))}
    </>
  );
});
