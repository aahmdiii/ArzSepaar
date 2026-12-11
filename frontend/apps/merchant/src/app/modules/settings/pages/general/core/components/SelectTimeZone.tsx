import { FC } from 'react';
import Box from '@mui/material/Box';
import { ArzSepaarBaseCard, ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import Skeleton from '@mui/material/Skeleton';
import { useTranslation } from 'react-i18next';

interface SelectTimeZoneProps {
  timeZones: { label: string, value: string }[];
  selectTimeZone: string;
  changeSelectTimezone: (zone: string) => void;
  setSelectTimeZone: (zone: string) => void;
  isLoading: boolean
}

const SelectTimeZone: FC<SelectTimeZoneProps> = ({ timeZones, selectTimeZone, setSelectTimeZone, changeSelectTimezone, isLoading }) => {
  const { t } = useTranslation();

  return (
    <Box mt={3}>
      <ArzSepaarBaseCard
        isLine={false}
        title={t('Select Timezone')}
        description={t('Select your Timezone')}
        opacity="0.6"
      >
        <Box width={{ lg: '22%', xs: '100%' }} paddingBottom={3} paddingX={2}>
          {!isLoading ? (
            <ArzSepaarSelect
              options={timeZones}
              value={selectTimeZone}
              callback={(e) => {
                setSelectTimeZone(e as string);
                changeSelectTimezone(e as string);
              }}
            />
          ) : <Skeleton animation="wave" variant="rounded" />}
        </Box>
      </ArzSepaarBaseCard>
    </Box>
  );
};

export default SelectTimeZone;
