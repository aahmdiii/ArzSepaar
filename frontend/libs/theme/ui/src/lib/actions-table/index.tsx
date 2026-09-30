import {useState, FC} from 'react';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import {IList, IOption} from './model';
import {useNavigate} from 'react-router-dom';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';


const ITEM_HEIGHT = 48;

const ActionsTable: FC<IList> = ({list}) => {
  const options = list?.map((item: IOption) => ({
    label: item.label,
    link: item.link,
  }));
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: any) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const navigate = useNavigate();
  return (
    <Box>
      <Button
        variant="text"
        size="small"
        onClick={handleClick}
      >
        <Typography variant="largeBold" color='success.main'>
          ...
        </Typography>
      </Button>
      <Menu
        id="long-menu"
        MenuListProps={{
          'aria-labelledby': 'long-button',
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          style: {
            maxHeight: ITEM_HEIGHT * 4.5,
            width: '23ch',
          },
        }}
      >
        {options.map((option: IOption) => (
          <MenuItem key={option.label} onClick={() => navigate(option.link)}>
            <Box sx={{cursor: 'pointer'}}>
              <Typography
                variant="smallSemiBold"
                // @ts-ignore
                color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
              >
                {option.label}
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
}

export default ActionsTable;
