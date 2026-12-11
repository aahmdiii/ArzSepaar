import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, {FC} from 'react';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';

type NotFound = {
  img: string;
}
const NotFoundData:FC<NotFound> = ({img}) => {
  const {t} = useTranslation();
  return (
    <Box display="flex" flexDirection="column" alignItems="center" padding="0 0 20px 20px">
      <Box>
        <img src={img} alt="baggage" width="314px" height="240px" />
      </Box>
      <Typography
        variant="smallMedium"
        color={(theme) => (theme.palette.primary as ArzSepaarColor)['contrastText']}
        marginRight="87px"
      >
        {t('global.notFoundData')}
      </Typography>
    </Box>
  );
}

export default NotFoundData;
