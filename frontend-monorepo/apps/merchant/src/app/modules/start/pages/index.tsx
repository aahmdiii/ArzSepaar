import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
// import question from '../../../../../../../../frontend/src/media/svg/question.svg';
// import Backward from '@new-zion/assets/png/backward.png';
import { CustomColor } from '@mui/material/styles/createPalette';
import ArrowLeft from '@new-zion/assets/svg/arrow-left.svg';
import {
  CardWithTitle,
  CustomCheckBox,
  CustomSelect,
  CustomSwitch,
  MainContainer,
  ResultFound,
  Search, SquareCheckbox,
} from '@new-zion/theme-ui';
import { useState } from 'react';
import TextField from '@mui/material/TextField';
// import Backward from '@new-zion/assets/png/backward.png';
import { useTranslation } from 'react-i18next';
// import CheckIcon from '../../../../../../../libs/assets/src/svg/check-icon.svg';
// import SquareIcon from '../../../../../../../libs/assets/src/svg/square-icon.svg';
// import apiService from '@merchant/src/core/services';
// import { useMutation } from '@tanstack/react-query';

const Start = () => {
  const { t } = useTranslation();
  const [checkDropDown, setCheckedDropDown] = useState<string>('value');
  const [checkbox, setCheckbox] = useState<boolean>(false);
  // const GET_CATEGORIES = 'todos/1';
  // const getCategories = () => {
  //   return apiService.get(GET_CATEGORIES);
  // };

  // const { mutate: getData, data } = useMutation(getCategories, {
  //   onSuccess: (data) => {
  //     console.log(data, 'data');
  //   },
  //   onError: (error) => {
  //     console.log(error, 'error');
  //   },
  // });

  // useEffect(() => {
  //   getData();
  // }, []);
  const changeSelect = (e: string) => {
    console.log(e, 'event ');
    setCheckedDropDown(e);
  };
  const changeCheckbox = (e: boolean) => {
    console.log(e, 'event ');
    setCheckbox(e);
  };
  return (
    <Box>
      <Box my={'2rem'}>
        <Typography
          variant="medium"
          color={(theme) => (theme.palette.success as CustomColor)['100']}
        >
          Welcome To Start Page
        </Typography>
      </Box>
      <Box my={'2rem'}>
        <Button variant="contained" color="tertiary">
          start
          {/* <SvgIcon sx={{ width: 40, height: 40, fill: 'black' }}>*/}
          <ArrowLeft />
          {/* </SvgIcon>*/}
        </Button>
      </Box>
      {/* <img src={Backward} alt={'sdvsdv'}/> */}
      {/* <WidgetCard title="Received income" image={question}>*/}
      {/*  <Typography variant="xLarge">234 $</Typography>*/}
      {/* </WidgetCard>*/}
      <Box my={'2rem'}>
        <CustomSelect
          options={[
            { label: 'label', value: 'value' },
            { label: 'label2', value: 'value1' },
          ]}
          value={checkDropDown}
          callback={(event: string) => changeSelect(event)}
        />
      </Box>
      <Box display="flex" my={'2rem'}>
        <CustomCheckBox
          callback={(event: boolean) => changeCheckbox(event)}
          label="Test"
          checked={checkbox}
        />
        <Checkbox />
        <TextField placeholder="Please enter word" />
      </Box>
      <Box my={'2rem'}>
        <ResultFound applyLoading={false} totalCount={50} />
      </Box>
      <Box display="flex" gap={1} my={'2rem'}>
        <CustomSwitch label="label" callback={(e) => console.log(e)} />
        <CustomSwitch label="label" callback={(e) => console.log(e)} />
        <CustomSwitch label="label" callback={(e) => console.log(e)} />
        <CustomSwitch
          label="label"
          callback={(e) => console.log(e)}
          checked={true}
          disabled={true}
        />
      </Box>
      <Box my={'2rem'}>
        <Search placeholder="search" />
      </Box>
      <Box my={'2rem'}>
        <MainContainer>hi</MainContainer>
      </Box>
      <Box my={'2rem'}>{t('global.welcome')}</Box>
      <Box my={'2rem'}>
        <SquareCheckbox callback={(e) => console.log(e)} />
      </Box>
      <Box my={'2rem'}>
        <CardWithTitle
          title="Create payment link"
          label="button"
          explain="Here you can create a payment link and share it with your customer. This can be used in case they didn't pay enough by using regular payment tools."
          helper="How to create payment link?"
          isImage={true}
        />
      </Box>
    </Box>
  );
};

export default Start;
