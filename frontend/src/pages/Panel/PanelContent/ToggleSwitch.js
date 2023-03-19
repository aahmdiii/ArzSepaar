import React from "react";

export default function ToggleSwitch({ item, id, checked, onClick }) {
  return (
    <div className="toggle-switch-wrapper" onChange={() => onClick(item)}>
      <input type="checkbox" id={id} checked={checked} />
      <label for={id}>Toggle</label>
    </div>
  );
};
