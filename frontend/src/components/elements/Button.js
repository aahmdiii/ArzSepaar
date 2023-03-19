export default function Button({ title, fill = false, onClick, style }) {
  return (
    <div className={`button ${fill ? "button-fill-blue" : ""}`} style={style} onClick={onClick}>
      <div className="button-title">{title}</div>
    </div>
  );
};
