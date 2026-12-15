import { Handle, Position, NodeResizer } from "reactflow";
import { useState } from "react";
import { handleStyle } from './handleStyles';

function SystemBoundaryNode({ data, id, selected }) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label || "System");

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
      <NodeResizer 
        isVisible={selected} 
        minWidth={200} 
        minHeight={150} 
        keepAspectRatio={false}
      />
      
      <div
        style={{
          width: "100%",
          height: "100%",
          border: "2px solid hsl(var(--foreground))",
          background: "transparent",
          position: "relative",
        }}
      >
        <Handle id="left" type="source" position={Position.Left} style={{ ...handleStyle, top: "50%" }} isConnectable={true} />
        <Handle id="right" type="source" position={Position.Right} style={{ ...handleStyle, top: "50%" }} isConnectable={true} />
        <Handle id="top" type="source" position={Position.Top} style={{ ...handleStyle, left: "50%" }} isConnectable={true} />
        <Handle id="bottom" type="source" position={Position.Bottom} style={{ ...handleStyle, left: "50%" }} isConnectable={true} />
        
        <div
          style={{
            position: "absolute",
            top: -15,
            left: 10,
            background: "hsl(var(--card))",
            padding: "0 5px",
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
                border: "none",
                outline: "none",
                background: "hsl(var(--card))",
                fontSize: "14px",
              }}
            />
          ) : (
            label
          )}
        </div>
      </div>
    </>
  );
}

export default SystemBoundaryNode;

