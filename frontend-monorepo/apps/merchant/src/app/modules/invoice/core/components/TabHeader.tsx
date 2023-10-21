import {ZionTab} from '@new-zion/theme-ui';
import {IListTabsItem, listTabsItem} from '@merchant/src/app/modules/invoice/core/constant';
import Box from '@mui/material/Box';
import React, {FC} from 'react';


export interface  ITab{
  listItemTab: IListTabsItem[],
  val: string,
  callback: (event: React.SyntheticEvent, newValue: string) => void
}


const TabHeader:FC<ITab> = ({ listItemTab, val, callback }) => {
  return (
    <>
      <Box paddingX={2}>
        <ZionTab listTabsItem={listTabsItem} value={val} callback={callback} />
      </Box>
    </>
  )
}


export default TabHeader;
