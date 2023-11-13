import {ReactNode} from 'react';
import {BoxProps} from '@mui/material/Box';

export interface INavItem {
  path: string,
  icon: ReactNode,
  title: string
}

export interface ISidebarMenuItem {
  menuItem: INavItem[]
}

export interface ILanguageSelect {
  title: string,
  value: string
  icon: ReactNode,
}

export interface IUserShopSelect {
  shopSelectData: {
    [key: string]: string
  },
  isShow: boolean,
  isMoreOne: boolean
}

export interface ILanguageMenu {
  miniSidebar: boolean,
}

export interface StyledPropsSidebarContent extends BoxProps {
  isminisidebar: string;
  isopensidebar: string;
}

export interface StylePropsUserShop extends BoxProps {
  ismoreone: string;
  isminisidebar: string;
}

export interface IShopListDefault {
  name: string,
  id: string
}
