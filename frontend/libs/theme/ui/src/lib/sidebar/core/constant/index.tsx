import UnitedKingdom from '@new-arzsepaar/assets/svg/gb.svg';
import Russia from '@new-arzsepaar/assets/svg/ru.svg';
import {ILanguageSelect} from '../model/model';

export const language: Array<ILanguageSelect> = [
  {
    title: 'English',
    value: 'en',
    icon: <UnitedKingdom/>
  },
  {
    title: 'Russia',
    value: 'ru',
    icon: <Russia/>
  }
]
