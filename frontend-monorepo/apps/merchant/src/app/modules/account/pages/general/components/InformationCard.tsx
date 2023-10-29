import Box from '@mui/material/Box';
import {FC} from 'react';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';
import Skeleton from '@mui/material/Skeleton';

export interface IInformationCard {
  title: string,
  informationText?: string
}


const InformationCard:FC<IInformationCard> = ({ title, informationText }) => {
  const { t } = useTranslation();
  return (
    <>
      <Box display="flex" flexDirection="column" mt={5}>
        <Typography variant="largeBold">
          {title}
        </Typography>
        <Typography>
          {t('account.general.onlyVisible')}
        </Typography>
        {informationText ? (
          <Typography variant="xLarge" color="primary">
            {informationText ? informationText : <Skeleton />}
          </Typography>
        ) : (
          <Typography variant="xLarge" sx={{ opacity: .2 }}>
            {t('global.noData')}
          </Typography>
        )}
      </Box>
    </>
  )
}

export default InformationCard;
