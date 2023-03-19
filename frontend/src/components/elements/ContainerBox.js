import React from "react";

export default function ContainerBox (props) {
  return (
    <div className="container-box" id={props.id || "noId"}>
      <div className="title-style-1">{props.title}</div>
      <div className="title-style-3">{props.subTitle}</div>
      {props.children}
    </div>
  );
};

