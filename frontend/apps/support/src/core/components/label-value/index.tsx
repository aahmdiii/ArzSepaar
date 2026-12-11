import { FC } from 'react';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { ILabelValue } from '../label-value/model';
import Button from '@mui/material/Button';

const LabelValue: FC<ILabelValue> = ({
  label,
  value,
  isEdit,
  setOpen,
  isLoading,
  network_explorer_url
}) => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      mb="15px"
      justifyContent="space-between"
    >
      <Box
        display="flex"
        width={{ xs: '100%', lg: '60%' }}
        flexDirection={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        marginTop="15px"
      >
        <Box>
          <Typography
            variant="xxSmallBold"
            color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
          >
            {label}
          </Typography>
        </Box>
        <Box
          display="flex"
          justifyContent="start"
          width="70%"
          marginLeft={{ xs: 0, md: '15px' }}
          alignItems="center"
          gap={1}
        >
          {label === 'Address' || label === 'Transaction hash' ? (
            <Link
              href={`${network_explorer_url}/${value}`}
            >
              <Typography
                variant="xxSmallMedium"
                color={(theme) =>
                  (theme.palette.primary as ArzSepaarColor)['contrastText']
                }
                sx={{ lineBreak: 'anywhere' }}
              >
              {isLoading ? <Skeleton width="150px" /> : value}
              </Typography>
            </Link>
            ) : (
            <Typography
              variant="xxSmallMedium"
              color={(theme) =>
                (theme.palette.primary as ArzSepaarColor)['contrastText']
              }
              sx={{ lineBreak: 'anywhere' }}
            >
              {isLoading ? <Skeleton width="150px" /> : value}
            </Typography>
          )}
          {isEdit && setOpen && (
            <Box>
              <Button sx={{ marginTop: 0 }} onClick={() => setOpen(true)}>
                Edit
              </Button>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default LabelValue;
