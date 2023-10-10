import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
// import ContentCut from '@mui/material/ContentCut';

const SidebarMenuItem = () => {
  return (
    <MenuItem>
      <ListItemIcon>{/* <ContentCut fontSize="small" />*/}</ListItemIcon>
      <ListItemText>Cut</ListItemText>
    </MenuItem>
  );
};

export default SidebarMenuItem;
