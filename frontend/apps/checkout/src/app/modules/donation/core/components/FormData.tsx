import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import React, { FC } from 'react';
import {
  IDonation,
  IDonationDtoOut,
} from '@checkout/app/modules/donation/core/model';
import currencyInfo from '@checkout/core/constant/curency-info';
import { changeCoinCode } from '@new-zion/helper';

type Props = {
  donation: IDonation;
  formData: IDonationDtoOut;
  setFormData: React.Dispatch<React.SetStateAction<IDonationDtoOut>>;
  onSubmit: () => void;
};
const FormData: FC<Props> = ({ donation, formData, setFormData, onSubmit }) => {
  return (
    <Stack>
      <Stack mb={'20px'}>
        <Typography variant={'largeBold'} color={'primary.dark'} mb={'10px'}>
          Choose a cryptocurrency
        </Typography>
        <Select
          value={formData.currency}
          onChange={(event) =>
            setFormData({ ...formData, currency: event.target.value })
          }
        >
          {donation?.shop_currencies.map((item, index) => (
            <MenuItem value={item.name} key={index}>
              <Box display={'flex'} alignItems={'center'} gap={1}>
                  <img src={currencyInfo[item?.name]?.img} alt="" style={{  width: '28px', height: '28px', margin: 'auto' }}/>
                <Typography>
                  {changeCoinCode(item.coin_code as string)}
                  {item.network_token_standard && ` (${item.network_token_standard})`}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </Stack>
      <Stack mb={'20px'}>
        <Typography variant={'largeBold'} color={'primary.dark'} mb={'10px'}>
          Your amount
        </Typography>
        <TextField
          type={'number'}
          value={formData.amount}
          onChange={(event) =>
            setFormData({
              ...formData,
              amount: event.target.value as any,
            })
          }
        />
      </Stack>
      {donation.show_email && (
        <Stack mb={'20px'}>
          <Typography variant={'largeBold'} color={'primary.dark'} mb={'10px'}>
            Your email
          </Typography>
          <TextField
            error={donation.require_email}
            value={formData.donation_email}
            onChange={(event) =>
              setFormData({
                ...formData,
                donation_email: event.target.value,
              })
            }
          />
        </Stack>
      )}
      {donation.show_name && (
        <Stack mb={'20px'}>
          <Typography variant={'largeBold'} color={'primary.dark'} mb={'10px'}>
            Your name
          </Typography>
          <TextField
            error={donation.require_name}
            value={formData.donation_name}
            onChange={(event) =>
              setFormData({
                ...formData,
                donation_name: event.target.value,
              })
            }
          />
        </Stack>
      )}
      {donation.show_phone && (
        <Stack mb={'20px'}>
          <Typography variant={'largeBold'} color={'primary.dark'} mb={'10px'}>
            Your phone
          </Typography>
          <TextField
            error={donation.require_phone}
            value={formData.donation_phone}
            onChange={(event) =>
              setFormData({
                ...formData,
                donation_phone: event.target.value,
              })
            }
          />
        </Stack>
      )}
      {donation.show_social_link && (
        <Stack mb={'20px'}>
          <Typography variant={'largeBold'} color={'primary.dark'} mb={'10px'}>
            Your social link
          </Typography>
          <TextField
            error={donation.require_social_link}
            value={formData.donation_social_link}
            onChange={(event) =>
              setFormData({
                ...formData,
                donation_social_link: event.target.value,
              })
            }
          />
        </Stack>
      )}
      <Box mb={'20px'}>
        <Button
          variant={'contained'}
          sx={{ padding: '12px 21px', color: '#F1F5F9' }}
          onClick={onSubmit}
        >
          Proceed to payment
        </Button>
      </Box>
    </Stack>
  );
};
export default FormData;
