import React, { useState } from 'react';
import {
  Box,
  Button,
  Menu,
  MenuItem,
} from '@mui/material';

export default function LanguageMenu({ lang, setLang }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = (event) => {
    setAnchorEl(null);
    setLang(event.currentTarget.textContent);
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
        <MenuItem
          onClick={handleClose}
        >
          English
        </MenuItem>
        <MenuItem
          onClick={handleClose}
        >
          Russian
        </MenuItem>
      </Menu>
    </Box>
  );
}
