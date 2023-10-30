import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import {NavLink as RouterLink} from 'react-router-dom';
import SvgIcon from '@mui/material/SvgIcon';
import {FC} from 'react';
import Box from '@mui/material/Box';
import {StyledNavItemIcon} from './core/style/styled';
import ListItemButton from '@mui/material/ListItemButton';
import {INavItem, ISidebarMenuItem} from './core/model/model';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';

export const NavItem: FC<INavItem> = ({path, icon, title}) => {
  const {t} = useTranslation();
  return (
    <ListItemButton
      component={RouterLink}
      to={path}
      disableRipple
      alignItems="center"
      sx={{padding: '17px 0', '&:hover': {backgroundColor: 'transparent'}}}
    >
      <StyledNavItemIcon>
        <SvgIcon>
          {icon}
        </SvgIcon>
      </StyledNavItemIcon>
      <ListItemText
        disableTypography
      >
        <Typography variant="largeMedium">

          {t(`${title}`)}
        </Typography>
      </ListItemText>
    </ListItemButton>
  );
}


const SidebarMenuItem: FC<ISidebarMenuItem> = ({menuItem}) => {
  return (
    <MenuItem disableRipple sx={{padding: '0'}}>
      <Box display="flex" flexDirection="column" width='100%'>
        {menuItem.map((items) => {
          return <NavItem key={Math.random()} path={items.path} icon={items.icon} title={items.title}/>
        })}
      </Box>
    </MenuItem>
  );
};

export default SidebarMenuItem;
