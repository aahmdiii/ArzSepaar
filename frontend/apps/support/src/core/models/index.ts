import {ReactNode} from 'react';
import {IMembership} from '@merchant/core/models/dto';

export type WithChildren = {
    children?: ReactNode
}

export interface IProfile {
  id: string,
  first_name: string,
  last_name: string,
  email: string,
  phone: string,
  telegram_link: string
}
