import React, { FC, SyntheticEvent } from 'react';
import Tabs from '@mui/material/Tabs';
import Box from '@mui/material/Box';
import { TabItem } from './styled';

export interface IZionTabProps {
  listTabsItem: string[];
  value: string;
  callback: (event: SyntheticEvent, newValue: string) => void;
}

const ZionTab: FC<IZionTabProps> = ({ listTabsItem, value, callback }) => {
  return (
    <Box sx={{ width: '100%' }}>
      <Tabs value={value} onChange={callback}>
        {listTabsItem.map((tabValue, index) => (
          <TabItem key={index} value={tabValue} label={`Item ${index + 1}`} />
        ))}
      </Tabs>
    </Box>
  );
};

export default ZionTab;
