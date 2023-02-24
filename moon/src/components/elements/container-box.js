import React from "react";

const ContainerBox = (props) => {
  return (
    <div className="container-box" id={props.id || "noId"}>
      <div className="title-style-1">{props.title}</div>
      <div className="title-style-3">{props.subTitle}</div>
      {props.children}
    </div>
  );
};

export default ContainerBox;
