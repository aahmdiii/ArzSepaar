const Button = ({ title, fill = false, onClick, style }) => {
  return (
    <div className={`button ${fill ? "button-fill-blue" : ""}`} style={style} onClick={onClick}>
      <div className="button-title">{title}</div>
    </div>
  );
};

export default Button;
