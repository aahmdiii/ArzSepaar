import React, { FC, SyntheticEvent, Dispatch, SetStateAction } from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import {TabItem} from './styled';

interface IZionTabProps {
  listTabsItem: string[];
  value: string;
  callback: (event: SyntheticEvent, newValue: string) => void;
}

const ZionTab: FC<IZionTabProps> = ({ listTabsItem, value, callback }) => {

  return (
    <Box sx={{ width: '100%' }}>
      <Tabs
        value={value}
        onChange={callback}
      >
        {listTabsItem.map((tabValue, index) => (
          <TabItem key={index} value={tabValue} label={`Item ${index + 1}`} />
        ))}
      </Tabs>
    </Box>
  );
}

export default ZionTab;
