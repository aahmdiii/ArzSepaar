const NotFound = () => {
  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <img src={require("../media/svg/error_img.svg").default} width={200} height={300} alt={"error"} />
      <div className="font-24-b" style={{ marginTop: 40, textAlign: "center" }}>
        This page doesn't exist
      </div>
      <div className="font-16-m" style={{ marginTop: 10, color: "#94A3B8" }}>
        Error 404
      </div>
    </div>
  );
};
export default NotFound;
