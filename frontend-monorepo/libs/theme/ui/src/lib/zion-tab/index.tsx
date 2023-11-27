import React, { FC, SyntheticEvent } from 'react';
import Tabs from '@mui/material/Tabs';
import Box from '@mui/material/Box';
import { TabItem } from './styled';

export interface IListTansItem {
  label: string;
  value: string;
  isDisable: boolean;
}

export interface IZionTabProps {
  listTabsItem: Array<IListTansItem>;
  value?: string;
  callback: (event: SyntheticEvent, newValue: string) => void;
}

const ZionTab: FC<IZionTabProps> = ({ listTabsItem, value, callback }) => {
  return (
    <Box sx={{ width: '100%' }}>
      <Tabs
        value={value}
        onChange={callback}
        variant="scrollable"
        scrollButtons="auto"
      >
        {listTabsItem.map((tabValue: IListTansItem, index) => (
          <TabItem
            key={index}
            value={tabValue.value}
            label={tabValue.label}
            disabled={tabValue.isDisable}
          />
        ))}
      </Tabs>
    </Box>
  );
};

export default ZionTab;
