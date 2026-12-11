import {FC, useState} from 'react';
import {ArzSepaarBaseCard, ArzSepaarModal} from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import LabelValue from '../../../../../../core/components/label-value';
import {IPaymentList} from '../../../core/model';
import {useMutation} from '@tanstack/react-query';
import {shopsApi} from '@support/app/modules/shops/core/service';
import {toast} from 'react-toastify';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';

type PaymentProps = {
  dataPayment: IPaymentList;
  shopData: () => void;
  id: string;
  shopLoading: boolean
}
const PaymentsSetting: FC<PaymentProps> = ({dataPayment, shopData, id, shopLoading}) => {
  const title: Record<string, string> = {
    'underpaid_threshold': 'Payment covering',
    'overpaid_threshold': 'Payment markup',
  }
  const editable: Record<string, string> = {
    underpaid_threshold: 'underpaid_threshold',
    overpaid_threshold: 'overpaid_threshold',
  }
  const [open, setOpen] = useState(false);
  const [editingField, setEditingField] = useState('');
  const handleOpenModal = (field: string) => {
    setOpen(true);
    setEditingField(field);
  };
  const { mutate: updateShop } = useMutation(shopsApi.useUpdateShop);
  const [inputValue, setInputValue] = useState<any>({
    underpaid_threshold: '',
    overpaid_threshold: '',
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
    <ArzSepaarBaseCard title="Payments settings" titleSize="largeBold">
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
              value={dataPayment[key as keyof typeof dataPayment]}
              isEdit={edit}
              setOpen={() => handleOpenModal(key)}
              isLoading={shopLoading}
            />
          )
        }
        )}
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
  )
}

export default PaymentsSetting;
