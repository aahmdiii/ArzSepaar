import styles from "./Button.module.scss";

export default function Button({ title, fill = false, onClick, style }) {
  return (
    <div className={`${styles.button} ${fill ? styles.buttonFillBlue : ""}`} style={style} onClick={onClick}>
      <div className={styles.buttonTitle}>{title}</div>
    </div>
  );
};
