import {ArzSepaarBaseCard, ArzSepaarModal} from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import LabelValue from '../../../../../../core/components/label-value';
import {FC, useState} from 'react';
import { IShopsList } from '../../../core/model';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import {useMutation} from '@tanstack/react-query';
import {shopsApi} from '@support/app/modules/shops/core/service';
import {toast} from 'react-toastify';

type ShopProps = {
  dataShop: IShopsList;
  id: string;
  shopData: () => void;
  shopLoading: boolean
};
const Shop: FC<ShopProps> = ({ dataShop, id, shopData, shopLoading }) => {
  const title: Record<string, string> = {
    id: 'Id',
    active: 'Active',
    created_at: 'Created at',
    name: 'Name',
    webhook_url: 'Webhook url',
    commission_rate: 'Commission rate',
  };

  const editable: Record<string, string> = {
    name: 'name',
    webhook_url: 'webhook_url',
    commission_rate: 'commission_rate',
  }
  const [open, setOpen] = useState(false);
  const [editingField, setEditingField] = useState('');

  const handleOpenModal = (field: string) => {
    setOpen(true);
    setEditingField(field);
  };
  const { mutate: updateShop } = useMutation(shopsApi.useUpdateShop);
  const [inputValue, setInputValue] = useState<any>({
    name: '',
    webhook_url: '',
    commission_rate: '',
  });

  const update = () => {
    updateShop({id, payload: inputValue}, {
      onSuccess: () => {
        toast.success(`${title[editingField]} has been successfully updated`);
        setOpen(false);
        shopData();
      }
    })
  }

  const handleInputChange = (field: string, value: string | number) => {
    setInputValue({ [field]: value });
  };
  return (
    <ArzSepaarBaseCard title="Shop" titleSize="largeBold">
      <Box padding="20px">
        {Object.keys(title).map((key) => {
          let edit = false;
          if (editable[key]) {
            edit = true;
          }
          return (
            <LabelValue
              key={key}
              label={title[key]}
              value={dataShop[key as keyof typeof dataShop]}
              isEdit={edit}
              setOpen={() => handleOpenModal(key)}
              isLoading={shopLoading}
            />
          );
        })}
      </Box>
      <ArzSepaarModal setIsOpen={setOpen} isOpen={open} title={`Edit ${title[editingField]}`} minWidth="400px">
        <Box marginTop="10px">
          <TextField
            placeholder={title[editingField]}
            value={inputValue.editingField}
            onChange={(event) => handleInputChange(editable[editingField], event.target.value)}
          />
        </Box>
        <Button variant="contained" onClick={() => update()}>
          Send
        </Button>
      </ArzSepaarModal>
    </ArzSepaarBaseCard>
  );
};

export default Shop;
