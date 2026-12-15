import { Handle, Position, NodeResizer } from "reactflow";
import { useState } from "react";
import { handleStyle } from './handleStyles';

function UseCaseNode({ data, id, selected }) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label || "Use Case");

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (data.onLabelChange) {
      data.onLabelChange(id, label);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.target.blur();
    }
    e.stopPropagation();
  };

  return (
    <>
      <NodeResizer isVisible={selected} minWidth={120} minHeight={80} />
      
      <div
        style={{
          width: "100%",
          height: "100%",
          border: selected ? "3px solid hsl(var(--primary))" : "2px solid hsl(var(--foreground))",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          background: "hsl(var(--card))",
          padding: "10px",
        }}
        onDoubleClick={handleDoubleClick}
      >
        <Handle id="left" type="source" position={Position.Left} style={{ ...handleStyle, left: "0%" }} isConnectable={true} />
        <Handle id="right" type="source" position={Position.Right} style={{ ...handleStyle, left: "100%" }} isConnectable={true} />
        <Handle id="top" type="source" position={Position.Top} style={{ ...handleStyle, top: "0%" }} isConnectable={true} />
        <Handle id="bottom" type="source" position={Position.Bottom} style={{ ...handleStyle, top: "100%" }} isConnectable={true} />
        {isEditing ? (
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            autoFocus
            style={{
              width: "90%",
              border: "none",
              outline: "none",
              textAlign: "center",
              background: "transparent",
              fontSize: "14px",
            }}
          />
        ) : (
          label
        )}
      </div>
    </>
  );
}

export default UseCaseNode;


