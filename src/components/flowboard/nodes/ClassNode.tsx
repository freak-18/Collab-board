import { Handle, Position, NodeResizer } from "reactflow";
import { useState } from "react";
import { handleStyle } from './handleStyles';

function ClassNode({ data, id, selected }) {
  const [className, setClassName] = useState(data.className || "Classname");
  const [attributes, setAttributes] = useState(
    data.attributes || ["+ field: type"]
  );
  const [methods, setMethods] = useState(
    data.methods || ["+ method(): type"]
  );
  const [isResizing, setIsResizing] = useState(false);

  const updateAttribute = (index, value) => {
    const updated = [...attributes];
    updated[index] = value;
    setAttributes(updated);
  };

  const updateMethod = (index, value) => {
    const updated = [...methods];
    updated[index] = value;
    setMethods(updated);
  };

  return (
    <>
      {/* Resize only when selected */}
      <NodeResizer
        isVisible={selected}
        minWidth={220}
        minHeight={150}
        onResizeStart={() => setIsResizing(true)}
        onResizeEnd={() => setIsResizing(false)}
        lineStyle={{ border: "1px solid hsl(var(--primary))" }}
        handleStyle={{
          width: 8,
          height: 8,
          backgroundColor: "hsl(var(--primary))",
        }}
      />

      <div
        style={{
          width: "100%",
          height: "100%",
          border: selected ? "3px solid hsl(var(--primary))" : "2px solid hsl(var(--foreground))",
          background: "hsl(var(--card))",
          fontSize: "13px",
          display: "flex",
          flexDirection: "column",

        }}
      >
        <Handle type="source" position={Position.Top} style={handleStyle} isConnectable={true} />
        <Handle type="source" position={Position.Right} style={handleStyle} isConnectable={true} />
        <Handle type="source" position={Position.Bottom} style={handleStyle} isConnectable={true} />
        <Handle type="source" position={Position.Left} style={handleStyle} isConnectable={true} />
        <Handle type="target" position={Position.Top} style={handleStyle} isConnectable={true} />
        <Handle type="target" position={Position.Right} style={handleStyle} isConnectable={true} />
        <Handle type="target" position={Position.Bottom} style={handleStyle} isConnectable={true} />
        <Handle type="target" position={Position.Left} style={handleStyle} isConnectable={true} />
        {/* CLASS NAME */}
        <div
          style={{
            background: "hsl(var(--muted))",
            borderBottom: "2px solid hsl(var(--foreground))",
            textAlign: "center",
            fontWeight: "bold",
            padding: "6px",
          }}
        >
          <input
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              border: "none",
              outline: "none",
              textAlign: "center",
              background: "transparent",
              fontWeight: "bold",
            }}
          />
        </div>

        {/* ATTRIBUTES */}
        <div
          style={{
            borderBottom: methods.length > 0 ? "2px solid hsl(var(--foreground))" : "none",
            padding: "6px",
            flex: 1,
            overflowY: "auto",
          }}
        >
          {attributes.map((attr, i) => (
            <input
              key={i}
              value={attr}
              onChange={(e) => updateAttribute(i, e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                background: "transparent",
              }}
            />
          ))}
        </div>

        {/* METHODS (only if exists) */}
        {methods.length > 0 && (
          <div style={{ padding: "6px", flex: 1, overflowY: "auto" }}>
            {methods.map((method, i) => (
              <input
                key={i}
                value={method}
                onChange={(e) => updateMethod(i, e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default ClassNode;


