import {ReactNode} from 'react';
import {BoxProps} from '@mui/material/Box';
import {LogoSidebar} from '../style/styled';

export interface INavItem {
  path: string,
  icon: string,
  permissionField?: string,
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
  shopName: string,
  isShow: boolean,
  isMoreOne: boolean,
  isShopWidget: boolean,
  linkDoc?: string,
  imageDoc?: string,
  kycIcon?: string,
  isKyc?: boolean
}

export interface ILanguageMenu {
  miniSidebar: boolean,
}

export interface StyledPropsSidebarContent extends BoxProps {
  isMiniSidebar: boolean;
  isOpenSidebar: boolean;
}
export interface StyledPropsWidgetShop extends BoxProps {
  isShopWidget: boolean
}

export interface IBoxSidebarLogo extends BoxProps {
  isTopScroll: boolean
}

export interface StylePropsUserShop extends BoxProps {
  isMoreOne: boolean;
  isMiniSidebar: boolean;
}

export interface IShopListDefault {
  name: string,
  id: string
}
