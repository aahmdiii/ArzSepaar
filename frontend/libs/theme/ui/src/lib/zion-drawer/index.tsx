import React, {FC} from 'react';
import Drawer from '@mui/material/Drawer';
import {IZionDrawerProps} from './model';

const ZionDrawer: FC<IZionDrawerProps> = ({ children, drawerPosition, setOpen, open }) => {
  return (
    <Drawer
      anchor={drawerPosition}
      open={open}
      onClose={() => setOpen(false)}
      sx={{ display: { md: 'none', xs: 'block' } }}
      PaperProps={{style: {borderRadius: '30px 30px 0 0' } }}
    >
      {children}
    </Drawer>
  );
};

export default ZionDrawer;
