import { useState } from "react";
import { Handle, Position, NodeResizer } from "reactflow";
import { handleStyle } from './handleStyles';

function ParallelogramNode({ data, id, selected }) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label);

  const handleDoubleClick = () => setIsEditing(true);
  const handleBlur = () => {
    setIsEditing(false);
    if (data.onLabelChange) data.onLabelChange(id, label);
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter") e.target.blur();
    e.stopPropagation();
  };

  return (
    <>
      <NodeResizer isVisible={selected} minWidth={100} minHeight={60} />
      <div
        style={{
          width: "100%",
          height: "100%",
          background: data.fillColor || "hsl(var(--card))",
          border: "2px solid hsl(var(--foreground))",
          transform: "skewX(-20deg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        onDoubleClick={handleDoubleClick}
      >
        <Handle type="source" position={Position.Top} id="top" style={handleStyle} />
        <Handle type="source" position={Position.Bottom} id="bottom" style={handleStyle} />
        <Handle type="source" position={Position.Left} id="left" style={handleStyle} />
        <Handle type="source" position={Position.Right} id="right" style={handleStyle} />
        <div style={{ transform: "skewX(20deg)" }}>
          {isEditing ? (
            <input
              style={{ border: "none", background: "transparent", textAlign: "center", width: "90%", outline: "none" }}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              autoFocus
            />
          ) : (
            label
          )}
        </div>
      </div>
    </>
  );
}

export default ParallelogramNode;


