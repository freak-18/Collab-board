import { Handle, Position, NodeResizer } from "reactflow";
import { useState } from "react";
import { handleStyle } from './handleStyles';

function ActorNode({ data, id, selected }) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label || "Actor");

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
      <NodeResizer isVisible={selected} minWidth={60} minHeight={100} />
      
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
          border: selected ? "2px solid hsl(var(--primary))" : "2px solid transparent",
          borderRadius: "8px",
          background: "transparent",
        }}
      >
        <svg
          viewBox="0 0 100 120"
          style={{
            width: "100%",
            height: "calc(100% - 30px)",
          }}
        >
          <circle cx="50" cy="15" r="15" fill="hsl(var(--card))" stroke="hsl(var(--foreground))" strokeWidth="2" />
          <line x1="20" y1="45" x2="80" y2="45" stroke="hsl(var(--foreground))" strokeWidth="2" />
          <line x1="50" y1="30" x2="50" y2="70" stroke="hsl(var(--foreground))" strokeWidth="2" />
          <line x1="50" y1="70" x2="30" y2="110" stroke="hsl(var(--foreground))" strokeWidth="2" />
          <line x1="50" y1="70" x2="70" y2="110" stroke="hsl(var(--foreground))" strokeWidth="2" />
        </svg>

        <div
          style={{
            textAlign: "center",
            fontSize: "12px",
            marginTop: "5px",
          }}
          onDoubleClick={handleDoubleClick}
        >
          {isEditing ? (
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              autoFocus
              style={{
                width: "80px",
                border: "1px solid hsl(var(--border))",
                outline: "none",
                textAlign: "center",
                fontSize: "12px",
              }}
            />
          ) : (
            label
          )}
        </div>

        <Handle id="left" type="source" position={Position.Left} style={{ ...handleStyle, top: "30%" }} isConnectable={true} />
        <Handle id="right" type="source" position={Position.Right} style={{ ...handleStyle, top: "30%" }} isConnectable={true} />
        <Handle id="bottom-left" type="source" position={Position.Bottom} style={{ ...handleStyle, left: "30%" }} isConnectable={true} />
        <Handle id="bottom-right" type="source" position={Position.Bottom} style={{ ...handleStyle, left: "70%" }} isConnectable={true} />
      </div>
    </>
  );
}

export default ActorNode;

