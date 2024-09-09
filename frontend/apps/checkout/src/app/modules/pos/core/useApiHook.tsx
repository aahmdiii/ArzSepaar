import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IShopCurrency } from '@checkout/core/models';
import { LoadingContext } from '@checkout/core/context/Loading';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import SuccessIcon from '@new-zion/assets/svg/check-icon.svg';
import { posApi } from '@checkout/app/modules/pos/core/service';
import { IPos, IPosDtoOut } from '@checkout/app/modules/pos/core/model';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Keyboard from '@checkout/app/modules/pos/core/components/Keyboard';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import SvgIcon from '@mui/material/SvgIcon';
import Button from '@mui/material/Button';
import { initialPos, posDtoOut } from '@checkout/app/modules/pos/core/constant';
import currencyInfo from '@checkout/core/constant/curency-info';
import { changeCoinCode } from '@new-zion/helper';

type Props = {
  setStep: React.Dispatch<React.SetStateAction<number>>;
};
const useApiHook = ({ setStep }: Props) => {
  // ------------------------- variables --------------------------------
  const { id } = useParams();
  const navigate = useNavigate();
  const { setLoading } = useContext(LoadingContext);
  const [price, setPrice] = useState<string>('');
  const [pos, setPos] = useState<IPos>(initialPos);
  const [formData, setFormData] = useState<IPosDtoOut>(posDtoOut);
  // ------------------------- methods --------------------------------
  const { mutate: getPos } = useMutation(posApi.getPosById);
  const { mutate: payment } = useMutation(posApi.generatePayment);
  const generatePayment = () => {
    setLoading(true);
    if (id) {
      payment(
        { id, data: formData },
        {
          onSuccess: ({ data }) => {
            setLoading(false);
            setInterval(() => {
              navigate(`/payment/${data.id}`);
            }, 1000);
          },
          onError: () => {
            setLoading(false);
          },
        }
      );
    }
  };

  const getPosApi = () => {
    if (id)
      getPos(
        { id },
        {
          onSuccess: ({ data }) => {
            setLoading(false);
            if (data.shop_active) {
              const currenciesActive = data.shop_currencies.filter(
                (item: IShopCurrency) => item.active
              );
              setPos({ ...data, shop_currencies: currenciesActive });
            } else {
              navigate(
                { pathname: '/error/503' },
                {
                  state: {
                    messageError: 'Shop in not Exist',
                    statusError: 503,
                  },
                }
              );
            }
          },
          onError: () => {
            setLoading(false);
          },
        }
      );
  };

  const actionButton = (numberVal: string | number) => {
    switch (numberVal) {
    case 'clear':
      setPrice('0');
      break;
    case 'backspace':
      if (price === '0' || price === '') setPrice('');
      else setPrice(price.slice(0, -1));
      break;
    case 'submit':
      setFormData({ ...formData, amount: +price });
      setStep(1);
      break;
    case '00':
      if (price === '0' || price === '') setPrice('0');
      else setPrice(price + numberVal);
      break;
    case '.':
      if (price === '0') setPrice('0' + numberVal);
      else setPrice(price.toString() + numberVal);
      break;
    default:
      if (price === '0') setPrice(numberVal.toString());
      else setPrice(price + numberVal.toString());
    }
  };

  const stepOne = () => (
    <Stack alignItems={'center'} gap={'30px'}>
      <Box width={'70%!important'} textAlign={'center'}>
        <Typography variant={'largeBold'} color={'tertiary.600'}>
          Crypto amount
        </Typography>
      </Box>
      <Box width={'70%!important'}>
        <TextField
          placeholder={'160'}
          value={price}
          onChange={(event) =>
            setPrice((event.target as HTMLInputElement).value)
          }
        ></TextField>
      </Box>
      <Keyboard onButtonClickKeyboard={actionButton} />
    </Stack>
  );
  const stepTwo = () => (
    <Stack height={'50dvh'} justifyContent={'space-between'} gap={'30px'}>
      <Stack gap={'30px'}>
        <Typography
          variant={'largeBold'}
          color={'primary.dark'}
          textAlign={'center'}
        >
         Select your coin
        </Typography>
        <Select
          value={formData.currency}
          onChange={(event) =>
            setFormData({ ...formData, currency: event.target.value })
          }
        >
          {pos?.shop_currencies.map((item, index) => (
            <MenuItem value={item.name} key={index}>
              <Box display={'flex'} alignItems={'center'} gap={2}>
                <img src={currencyInfo[item?.name]?.img} alt="" style={{  width: '28px', height: '28px', marginLeft: 0.5  }}/>
                {changeCoinCode(item.coin_code as string)}
                {item.network_token_standard && ` (${item.network_token_standard})`}
              </Box>
            </MenuItem>
          ))}
        </Select>
      </Stack>
      <Box width={'100%'} display={'flex'} alignItems={'center'} gap={'10px'}>
        <Button
          fullWidth
          variant={'contained'}
          color={'error'}
          onClick={() => setStep(0)}
        >
          Prev
        </Button>
        <Button
          fullWidth
          variant={'contained'}
          color={'primary'}
          onClick={generatePayment}
        >
          Next
        </Button>
      </Box>
    </Stack>
  );
  // ------------------------- useEffect --------------------------------
  useEffect(() => {
    setLoading(true);
    getPosApi();
  }, [id]);

  return { stepOne, stepTwo };
};

export default useApiHook;
