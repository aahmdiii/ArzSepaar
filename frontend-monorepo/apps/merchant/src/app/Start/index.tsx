import {Box, Button, Checkbox, Typography} from "@mui/material";
import {useTranslation} from "react-i18next";

const Index = () => {
  const {t, i18n} = useTranslation();
  const changeLang = () => {
    const currentLang = localStorage.getItem('i18n');
    if (currentLang) {
      if (currentLang === 'ru') {
        i18n.changeLanguage('en');
        localStorage.setItem('i18n', 'en');
      } else {
        i18n.changeLanguage('ru');
        localStorage.setItem('i18n', 'ru');
      }
    }
  }

  return (
    <Box>
      <Typography variant='button' color={theme => theme.palette.tertiary["300"]}> Welcome To Start
        Page</Typography>
      <Button variant='contained'>start</Button>
      <Button variant='contained' color="primary">{t('global.title')}</Button>
      <Button variant='contained' color="primary">{t('global.welcome')}</Button>
      <Button variant='contained' color="primary" onClick={() => changeLang()}>Change
        lang</Button>
      <Checkbox/>
    </Box>
  )
}

export default Index
