import React, { useState } from "react";
import { HiOutlineEyeOff, HiOutlineEye } from "react-icons/hi";

const InputField = ({ title = "", placeholder = "Shop Example", value, setValue, style, isPassword, isNumber, readOnly }) => {
  const [isHidden, setHidden] = useState(true);
  return (
    <div className={`input-field-wrapper`} style={style}>
      <div className="title-style-11">{title}</div>
      <div className="input-wrapper">
        <input
          className="title-style-input"
          defaultValue={value}
          readOnly={readOnly}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          type={isNumber ? "number" : isPassword && isHidden ? "password" : "text"}
        />
        {isPassword && isHidden && <HiOutlineEyeOff size={20} onClick={() => setHidden(false)} className={"cursor-pointer"} />}
        {isPassword && !isHidden && <HiOutlineEye size={20} onClick={() => setHidden(true)} className={"cursor-pointer"} />}
      </div>
    </div>
  );
};

export default InputField;
