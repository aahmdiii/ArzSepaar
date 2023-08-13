import React, { useState } from 'react';
import {
  Menu,
  MenuItem,
  SvgIcon,
} from '@mui/material';
import {
  ReactComponent as Language,
} from '../../media/svg/language.svg';
import { GeneralSettings } from '../../configs/consts';

export default function IconedLangMenu({ lang, setLang }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = (event) => {
    setAnchorEl(null);
    setLang(
      (
        event.currentTarget.textContent !== ''
      && event.currentTarget.textContent
      ) || lang,
    );
  };
  return (
    <>
      <SvgIcon
        onClick={handleClick}
        component={Language}
        sx={{ fill: 'none' }}
      />

      <Menu
        size="small"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        {GeneralSettings.General.langList.map((item) => (
          <MenuItem
            onClick={handleClose}
          >
            {item}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
