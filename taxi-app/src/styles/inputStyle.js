export const inputStyle = (active, hasVal, align = "right") => ({
  background: active ? "#1e3a5f" : "transparent",
  border: active ? "1px solid #3b82f6" : "1px solid transparent",
  borderRadius: 6,
  color: hasVal ? "#f1f5f9" : "#475569",
  fontSize: 13,
  padding: "7px 8px",
  textAlign: align,
  width: "100%",
  boxSizing: "border-box",
  outline: "none",
  transition: "all 0.15s",
});
