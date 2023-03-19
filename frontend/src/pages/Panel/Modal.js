import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
export default function Modal(props) {
  return (
    <>
      <div className={"darkBG"} onClick={() => props.setIsOpen(false)} />
      <div className={"centered"}>
        <div className={"modal"} style={{ maxWidth: props.maxWidth || null, minWidth: props.minWidth }}>
          <FontAwesomeIcon className={"closeBtn"} icon={faXmark} onClick={() => props.setIsOpen(false)} />
          {props.children}
        </div>
      </div>
    </>
  );
};
