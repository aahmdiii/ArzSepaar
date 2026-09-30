import React, { FC, SyntheticEvent, useEffect } from 'react';
import Tabs from '@mui/material/Tabs';
import Box from '@mui/material/Box';
import { TabItem } from './styled';
import {useTranslation} from 'react-i18next';

export interface IListTansItem {
  label: string;
  value: string;
  isDisable: boolean;
}

export interface IArzSepaarTabProps {
  listTabsItem: Array<IListTansItem>;
  value?: string;
  callback: (newValue: string) => void;
}

const ArzSepaarTab: FC<IArzSepaarTabProps> = ({ listTabsItem, value, callback }) => {
  const onChange = (_event: SyntheticEvent, newValue: string) => {
    callback(newValue);
  };
  const {t} = useTranslation();
  return (
    <Box sx={{ width: '100%' }}>
      <Tabs
        value={value}
        onChange={onChange}
        variant="scrollable"
        scrollButtons="auto"
      >
        {listTabsItem.map((tabValue: IListTansItem, index) => (
          <TabItem
            key={index}
            value={tabValue.value}
            label={t(tabValue.label)}
            disabled={tabValue.isDisable}
          />
        ))}
      </Tabs>
    </Box>
  );
};

export default ArzSepaarTab;
