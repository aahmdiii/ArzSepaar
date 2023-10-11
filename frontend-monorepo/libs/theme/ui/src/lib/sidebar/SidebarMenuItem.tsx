import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import {NavLink as RouterLink} from 'react-router-dom';
import SvgIcon from '@mui/material/SvgIcon';
import {FC, ReactNode} from 'react';
import Box from '@mui/material/Box';
import {StyledNavItemIcon} from './styled';
import ListItemButton from '@mui/material/ListItemButton';

export interface INavItem {
    path: string,
    icon: ReactNode,
    title: string
}

export const NavItem: FC<INavItem> = ({path, icon, title}) => {
  return (
    <ListItemButton
      component={RouterLink}
      to={path}
      disableRipple
      alignItems="center"
    >
      <StyledNavItemIcon>
        <SvgIcon>
          {icon}
        </SvgIcon>
      </StyledNavItemIcon>
      <ListItemText
        disableTypography
        primary={title}
      />
    </ListItemButton>
  );
}

export interface ISidebarMenuItem {
  listItem: INavItem[]
}

const SidebarMenuItem: FC<ISidebarMenuItem> = ({listItem}) => {
  return (
    <MenuItem disableRipple>
      <Box display="flex" flexDirection="column" width='100%'>
        {listItem.map((items) => {
          return <NavItem path={items.path} icon={items.icon} title={items.title}/>
        })}
      </Box>
    </MenuItem>
  );
};

export default SidebarMenuItem;
