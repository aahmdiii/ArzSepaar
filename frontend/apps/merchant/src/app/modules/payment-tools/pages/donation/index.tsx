import React, { FC, useEffect, useState } from 'react';
import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import TableSection from '@merchant/app/modules/payment-tools/pages/donation/components/TableSection';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { useMutation } from '@tanstack/react-query';
import { donationLink } from '../../core/service';
import { IListDonationLink } from '../../core/model';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';
import DonationModal from '@merchant/app/modules/payment-tools/pages/donation/components/DonationModal';
import {
  FormControlLabelPaymentTab,
  RadioButton,
} from '@merchant/app/modules/settings/pages/payments/core/style';
import RadioGroup from '@mui/material/RadioGroup';
import Radio from '@mui/material/Radio';
import { toast } from 'react-toastify';
import { IEditDonationResponseItem } from '@merchant/app/modules/account/core/model';

export interface IRadioDonation {
  callbackDonation: (event: number) => void;
  title: string;
  value: number;
}

export const RadioDonation: FC<IRadioDonation> = ({
  callbackDonation,
  title,
  value,
}) => {
  const {t} = useTranslation();
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
    >
      <Box>
        <Typography
          variant="smallSemiBold"
          color={(theme) =>
            (theme.palette.tertiary as ArzSepaarColor)['100']
          }
        >
          {title}
        </Typography>
      </Box>
      <Box width="60%">
        <RadioGroup
          value={value}
          onChange={(event) => callbackDonation(Number(event.target.value))}
        >
          <Box display="flex" justifyContent="space-between">
            <FormControlLabelPaymentTab
              value={1}
              control={<Radio checked={value === 1} />}
              label={t('donation.notShown')}
            />
            <FormControlLabelPaymentTab
              value={2}
              control={<Radio checked={value === 2} />}
              label={t('donation.shown')}
            />
            <FormControlLabelPaymentTab
              value={3}
              control={<RadioButton checked={value === 3} />}
              label={t('donation.required')}
            />
          </Box>
        </RadioGroup>
      </Box>
    </Box>
  );
};

const DonationLink = () => {
  const { currentShop } = useShopContext();
  const [donationLinkList, setDonationLinkList] =
    useState<IListDonationLink[]>();
  const {
    mutate: getDonationLink,
    data,
    isLoading,
  } = useMutation(donationLink.useDonationLink);
  const { mutate: createDonation, isLoading: createLoading } = useMutation(
    donationLink.useCreateDonationLink
  );
  useEffect(() => {
    getDonationLink(
      { id: currentShop?.id, params: {} },
      {
        onSuccess: ({ data }) => {
          setDonationLinkList(data?.results);
        },
      }
    );
  }, []);
  const { t } = useTranslation();
  const [openModalCreate, setOpenModalCreate] = useState(false);
  const [createField, setCreateField] = useState({
    slug: '',
    email: 1,
    phoneNumber: 1,
    name: 1,
    socialLink: 1,
  });
  const [editMode, setEditMode] = useState(false);

  const createDonationLink = () => {
    createDonation(
      {
        shopId: currentShop?.id,
        payload: {
          slug: createField.slug,
          require_email: createField.email === 3,
          show_email: createField.email !== 1,
          require_phone: createField.phoneNumber === 3,
          show_phone: createField.phoneNumber !== 1,
          require_name: createField.name === 3,
          show_name: createField.name !== 1,
          require_social_link: createField.socialLink === 3,
          show_social_link: createField.socialLink !== 1,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Success new donation');
          getDonationLink(
            { id: currentShop?.id, params: {} },
            {
              onSuccess: ({ data }) => {
                setDonationLinkList(data?.results);
                setCreateField({
                  slug: '',
                  email: 1,
                  phoneNumber: 1,
                  name: 1,
                  socialLink: 1,
                });
              },
            }
          );
          setOpenModalCreate(false);
        },
      }
    );
  };

  const [donationItem, setDonationItem] = useState<IEditDonationResponseItem>();

  const checkValue = (required: boolean, show: boolean): number => {
    if (required && show) return 3;
    else if (show) {
      return 2;
    }
    return 1;
  };
  const fillDonationLink = (event: any) => {
    setDonationItem(event);
    setEditMode(true);
    setOpenModalCreate(true);
    setCreateField((prevState) => ({
      slug: event.slug,
      email: checkValue(event.require_email, event.show_email),
      socialLink: checkValue(event.require_social_link, event.show_social_link),
      name: checkValue(event.require_name, event.show_name),
      phoneNumber: checkValue(event.require_phone, event.show_phone),
    }));
  };
  const { mutate: updateDonation, isLoading: updateLoading } = useMutation(
    donationLink.useUpdateDonationLink
  );
  const editDonation = () => {
    setOpenModalCreate(true);
    setEditMode(true);
    setEditMode(true);
    updateDonation(
      {
        shopId: currentShop?.id as string,
        donationId: donationItem?.id as string,
        payload: {
          slug: createField.slug,
          require_email: createField.email === 3,
          show_email: createField.email !== 1,
          require_phone: createField.phoneNumber === 3,
          show_phone: createField.phoneNumber !== 1,
          require_name: createField.name === 3,
          show_name: createField.name !== 1,
          require_social_link: createField.socialLink === 3,
          show_social_link: createField.socialLink !== 1,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Edit donation is success');
          setOpenModalCreate(false);
          getDonationLink(
            { id: currentShop?.id, params: {} },
            {
              onSuccess: ({ data }) => {
                setDonationLinkList(data?.results);
                setCreateField({
                  slug: '',
                  email: 1,
                  phoneNumber: 1,
                  name: 1,
                  socialLink: 1,
                });
              },
            }
          );
        },
      }
    );
  };

  return (
    <>
      <ArzSepaarBaseCard
        title={t('donation.title')}
        labelButton={
          currentShop?.membership?.payments_tools !== 'CHANGE' &&
          currentShop?.membership !== null
            ? undefined
            : t('global.create')
        }
        description={t('donation.youCanCreateADonationLinkHere')}
        moreDescription={t('invoiceTools.createInvoice.newInvoiceLinkDescribeQuestion')}
        callBack={() => {
          setOpenModalCreate(true);
          setEditMode(false);
          setCreateField({
            slug: '',
            email: 1,
            phoneNumber: 1,
            name: 1,
            socialLink: 1,
          });
        }}
      >
        <TableSection
          listDonationLink={donationLinkList}
          callBackEdit={(event) => {
            fillDonationLink(event);
          }}
        />
        {data?.data.count === 0 && !isLoading && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
      </ArzSepaarBaseCard>
      <DonationModal
        titleModal={editMode ? t('donation.editDonationLink') : t('donation.newDonationLink')}
        descriptionModal={t('donation.HereYouCanCreateYourDonation')}
        setSlug={(event) =>
          setCreateField((prevState) => ({
            ...prevState,
            slug: event,
          }))
        }
        isOpenModal={openModalCreate}
        setIsOpenModal={setOpenModalCreate}
        cancelCallback={() => setOpenModalCreate(false)}
        submitCallBack={editMode ? editDonation : createDonationLink}
        isEditMode={editMode}
        slugValue={createField.slug}
        createLoading={createLoading}
        updateLoading={updateLoading}
      >
        <RadioDonation
          value={createField.email}
          title={t('global.email')}
          callbackDonation={(event) =>
            setCreateField((prevState) => ({
              ...prevState,
              email: event,
            }))
          }
        />
        <RadioDonation
          value={createField.phoneNumber}
          title={t('global.phoneNumber')}
          callbackDonation={(event) =>
            setCreateField((prevState) => ({
              ...prevState,
              phoneNumber: event,
            }))
          }
        />
        <RadioDonation
          value={createField.name}
          title={t('donation.name')}
          callbackDonation={(event) =>
            setCreateField((prevState) => ({
              ...prevState,
              name: event,
            }))
          }
        />
        <RadioDonation
          value={createField.socialLink}
          title={t('donation.socialLink')}
          callbackDonation={(event) =>
            setCreateField((prevState) => ({
              ...prevState,
              socialLink: event,
            }))
          }
        />
      </DonationModal>
    </>
  );
};

export default DonationLink;
