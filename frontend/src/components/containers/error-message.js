import { ErrorNumbers } from "../../configs/consts";

const ErrorScreen = (props) => {
  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <img src={require("../../media/svg/error_img.svg").default} width={200} height={300} alt={"error"} />
      <div className="font-24-b" style={{ marginTop: 40 }}>
        {ErrorNumbers[props?.status]?.title || props?.title}
      </div>
      <div className="font-16-m" style={{ marginTop: 10, color: "#94A3B8" }}>
        {ErrorNumbers[props?.status]?.subTitle || props?.subTitle}
      </div>
    </div>
  );
};

export default ErrorScreen;
