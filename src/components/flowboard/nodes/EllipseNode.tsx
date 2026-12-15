import { useState } from "react";
import { Handle, Position, NodeResizer } from "reactflow";
import { handleStyle } from './handleStyles';

function EllipseNode({ data, id, selected }) {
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
      <NodeResizer isVisible={selected} minWidth={100} minHeight={70} />
      <div
        style={{
          width: "100%",
          height: "100%",
          background: data.fillColor || "hsl(var(--card))",
          border: "2px solid hsl(var(--foreground))",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "5px",
        }}
        onDoubleClick={handleDoubleClick}
      >
        <Handle type="source" position={Position.Top} id="top" style={handleStyle} />
        <Handle type="source" position={Position.Bottom} id="bottom" style={handleStyle} />
        <Handle type="source" position={Position.Left} id="left" style={handleStyle} />
        <Handle type="source" position={Position.Right} id="right" style={handleStyle} />
        {isEditing ? (
          <input
            style={{
              border: "none",
              background: "transparent",
              textAlign: "center",
              width: "90%",
              outline: "none",
            }}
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
    </>
  );
}

export default EllipseNode;


