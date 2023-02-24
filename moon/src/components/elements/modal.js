import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
const Modal = (props) => {
  return (
    <>
      <div className={"darkBG"} onClick={() => props.setIsOpen(false)} />
      <div className={"centered"}>
        <div className={"modal"} style={{ maxWidth: props.maxWidth || null, minWidth: props.minWidth }}>
          <FontAwesomeIcon className={"closeBtn"} icon={faXmark} onClick={() => props.setIsOpen(false)} />
          {/* <div className={"modalHeader"}>
                        <h5 className={"heading"}>Dialog</h5>
                    </div>
                    <button className={"closeBtn"} onClick={() => setIsOpen(false)}>
                    </button>
                    <div className={"modalContent"}>
                        Are you sure you want to delete the item?
                    </div>
                    <div className={"modalActions"}>
                        <div className={"actionsContainer"}>
                            <button className={"deleteBtn"} onClick={() => setIsOpen(false)}>
                                Delete
                            </button>
                            <button
                                className={"cancelBtn"}
                                onClick={() => setIsOpen(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div> */}
          {props.children}
        </div>
      </div>
    </>
  );
};
export default Modal;
