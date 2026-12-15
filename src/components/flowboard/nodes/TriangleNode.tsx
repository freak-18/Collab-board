import { useState } from "react";
import { Handle, Position, NodeResizer } from "reactflow";
import { handleStyle } from './handleStyles';

function TriangleNode({ data, id, selected }) {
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
      <NodeResizer isVisible={selected} minWidth={100} minHeight={100} />
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        onDoubleClick={handleDoubleClick}
      >
        <svg width="100%" height="100%" viewBox="0 0 100 100" style={{ position: "absolute" }}>
          <polygon points="50,10 90,90 10,90" fill={data.fillColor || "hsl(var(--card))"} stroke="hsl(var(--foreground))" strokeWidth="2" />
        </svg>
        <div
          style={{
            position: "relative",
            zIndex: 1,
            textAlign: "center",
            marginTop: "20px",
          }}
        >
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
        <Handle type="source" position={Position.Top} id="top" style={{ ...handleStyle, top: "8%", left: "50%" }} />
        <Handle type="source" position={Position.Bottom} id="left" style={{ ...handleStyle, bottom: "10%", left: "18%", transform: 'translateX(-50%)' }} />
        <Handle type="source" position={Position.Bottom} id="right" style={{ ...handleStyle, bottom: "10%", left: "82%", transform: 'translateX(-50%)' }} />
      </div>
    </>
  );
}

export default TriangleNode;


