import { useNavigate, useParams } from 'react-router-dom';
import React, { useContext, useEffect } from 'react';
import {
  IDonation,
  IDonationDtoOut,
} from '@checkout/app/modules/donation/core/model';
import { LoadingContext } from '@checkout/core/context/Loading';
import { useMutation } from '@tanstack/react-query';
import { donationApi } from '@checkout/app/modules/donation/core/service';
import { toast } from 'react-toastify';
import SuccessIcon from '@new-zion/assets/svg/check-icon.svg';
import { IShopCurrency } from '@checkout/core/models';

type Props = {
  setDonation: React.Dispatch<React.SetStateAction<IDonation>>;
  formData: IDonationDtoOut;
};
const useApiHook = ({ setDonation, formData }: Props) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setLoading } = useContext(LoadingContext);
  // ------------------------- methods --------------------------------
  const { mutate: getDonation } = useMutation(donationApi.getDonationById);
  const { mutate: payment } = useMutation(donationApi.generatePayment);

  const generatePayment = () => {
    setLoading(true);
    if (id) {
      payment(
        { id, data: formData },
        {
          onSuccess: ({ data }) => {
            setLoading(false);
            toast.success('mission accomplished', {
              icon: SuccessIcon,
            });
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

  const getDonationApi = () => {
    if (id)
      getDonation(
        { id },
        {
          onSuccess: ({ data }) => {
            if (data.shop_active) {
              const currenciesActive = data.shop_currencies.filter(
                (item: IShopCurrency) => item.active
              );
              setDonation({ ...data, shop_currencies: currenciesActive });
              setLoading(false);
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
  // ------------------------- useEffect --------------------------------
  useEffect(() => {
    setLoading(true);
    getDonationApi();
  }, [id]);

  return { generatePayment };
};
export default useApiHook;
