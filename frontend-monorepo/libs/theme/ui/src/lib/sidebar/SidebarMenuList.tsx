import Box from '@mui/material/Box';
import SidebarMenuItem from './SidebarMenuItem';
import ContentCut from '@new-zion/assets/svg/cog-outline.svg';

const configItem: Array<object> = [
  {
    icon: <ContentCut/>,
    title: 'Demo',
    path: '/'
  },
  {
    icon: <ContentCut/>,
    title: 'Demo1',
    path: '/demo1'
  }
]


const SidebarMenuList = () => {
  return (
    <Box display="flex" flexDirection="column">
      <SidebarMenuItem listItem={configItem}/>
    </Box>
  );
};

export default SidebarMenuList;
