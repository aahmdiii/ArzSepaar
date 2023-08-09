import React, { useState } from 'react';
import {
  Box,
  Button,
  Menu,
  MenuItem,
} from '@mui/material';
import { GeneralSettings } from '../../configs/consts';

export default function LanguageMenu({ lang, setLang }) {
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
    <Box>
      <Button
        variant="outlined"
        size="small"
        onClick={handleClick}
      >
        {lang}
      </Button>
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
    </Box>
  );
}
