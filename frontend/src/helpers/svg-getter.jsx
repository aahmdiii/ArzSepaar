import React from 'react';
import {
  PROVIDER_PANEL_LOGIN_OPTIONS,
  PROVIDER_PANEL_OPTIONS,
  PROVIDER_PANEL_SUB_OPTIONS,
  PROVIDER_PANEL_SUPPORT_OPTIONS,
} from '../configs/consts';
import { ReactComponent as CashOutlineSvg } from '../media/svg/cash-outline.svg';
import { ReactComponent as CogOutlineSvg } from '../media/svg/cog-outline.svg';
import { ReactComponent as GiftOutlineSvg } from '../media/svg/gift-outline.svg';
import { ReactComponent as HomeOutlineSvg } from '../media/svg/home-outline.svg';
import { ReactComponent as LogoutOutlineSvg } from '../media/svg/logout-outline.svg';
import { ReactComponent as StatisticsOutlineSvg } from '../media/svg/statistics-outline.svg';
import { ReactComponent as UserCircleOutlineSvg } from '../media/svg/user-circle-outline.svg';

function SvgGetter({ name }) {
  switch (name) {
    case PROVIDER_PANEL_LOGIN_OPTIONS[0].value:
      return <LogoutOutlineSvg />;
    case PROVIDER_PANEL_SUPPORT_OPTIONS[0].value:
      return <CashOutlineSvg />;
    case PROVIDER_PANEL_OPTIONS[0].value:
      return <HomeOutlineSvg />;
    case PROVIDER_PANEL_OPTIONS[1].value:
      return <CashOutlineSvg />;
    case PROVIDER_PANEL_OPTIONS[2].value:
      return <CogOutlineSvg />;
    case PROVIDER_PANEL_OPTIONS[3].value:
      return <CogOutlineSvg />;
    case PROVIDER_PANEL_OPTIONS[4].value:
      return <StatisticsOutlineSvg />;
    case PROVIDER_PANEL_OPTIONS[5].value:
      return <CogOutlineSvg />;
    case PROVIDER_PANEL_SUB_OPTIONS[0].value:
      return <UserCircleOutlineSvg />;
    case PROVIDER_PANEL_SUB_OPTIONS[1].value:
      return <GiftOutlineSvg />;
    case PROVIDER_PANEL_SUB_OPTIONS[2].value:
      return <LogoutOutlineSvg />;
    default:
      return `${name}'s svg not found`;
  }
}

export default SvgGetter;
