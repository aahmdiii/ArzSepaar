import React, { useEffect, useMemo, useState } from "react";

const ToggleSwitch = ({ item, id, checked, onClick }) => {
  return (
    <div className="toggle-switch-wrapper" onChange={() => onClick(item)}>
      <input type="checkbox" id={id} checked={checked} />
      <label for={id}>Toggle</label>
    </div>
  );
};

export default ToggleSwitch;
