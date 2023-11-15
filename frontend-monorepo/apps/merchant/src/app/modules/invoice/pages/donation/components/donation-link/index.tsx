import {useEffect, useState} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import TableSection from '../donation-link/components/TableSection';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {useMutation} from '@tanstack/react-query';
import {donationLink} from '../../../../core/service';
import {IListDonationLink} from '../../../../core/model';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import {ZionColor} from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';

const DonationLink = () => {
  const {currentShop} = useShopContext();
  const [donationLinkList, setDonationLinkList] = useState<IListDonationLink[]>();
  const {mutate: getDonationLink, data, isLoading} =
    useMutation(donationLink.useDonationLink);

  useEffect(() => {
    getDonationLink({id: currentShop?.id}, {
      onSuccess: ({data}) => {
        setDonationLinkList(data?.results);
      }
    })
  }, []);
  const {t} = useTranslation();
  return (
    <ZionBaseCard
      title="Donation link"
      labelButton="Create"
      description="You can create a donation link here. When a user clicks on such a link they will be redirected to a payment page where they can donate you money."
      moreDescription="How to create payment link?"
    >
      <TableSection listDonationLink={donationLinkList}/>
      {
        data?.data.count === 0 && !isLoading && (
          <Box
            textAlign="left"
            padding="0 0 20px 20px"
          >
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )
      }
    </ZionBaseCard>
  )
}

export default DonationLink;
