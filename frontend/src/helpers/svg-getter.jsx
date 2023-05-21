import React from 'react';
import {
  PROVIDER_PANEL_LOGIN_OPTIONS,
  PROVIDER_PANEL_OPTIONS,
  PROVIDER_PANEL_SUPPORT_OPTIONS,
  PROVIDER_PANEL_SETTINGS_OPTIONS,
} from '../configs/consts';
import { ReactComponent as CashOutlineSvg } from '../media/svg/BankNotes.svg';
import { ReactComponent as CogOutlineSvg } from '../media/svg/cog-outline.svg';
import { ReactComponent as QueueListSvg } from '../media/svg/QueueList.svg';
import { ReactComponent as BriefcaseSvg } from '../media/svg/Briefcase.svg';
import { ReactComponent as StartLinearSvg } from '../media/svg/StartLinear.svg';
import { ReactComponent as LogoutOutlineSvg } from '../media/svg/logout-outline.svg';
import { ReactComponent as StatisticsOutlineSvg } from '../media/svg/statistics-outline.svg';
import { ReactComponent as UserCircleOutlineSvg } from '../media/svg/user-circle-outline.svg';
import { ReactComponent as HelpCircledSvg } from '../media/svg/help-circled.svg';

function SvgGetter({ name }) {
  switch (name) {
    case PROVIDER_PANEL_LOGIN_OPTIONS[0].value:
      return <LogoutOutlineSvg />;
    case PROVIDER_PANEL_SUPPORT_OPTIONS[0].value:
      return <CashOutlineSvg />;
    case PROVIDER_PANEL_OPTIONS[0].value:
      return <StartLinearSvg />;
    case PROVIDER_PANEL_OPTIONS[1].value:
      return <CashOutlineSvg />;
    case PROVIDER_PANEL_OPTIONS[2].value:
      return <BriefcaseSvg />;
    case PROVIDER_PANEL_OPTIONS[3].value:
      return <QueueListSvg />;
    case PROVIDER_PANEL_OPTIONS[4].value:
      return <StatisticsOutlineSvg />;
    case PROVIDER_PANEL_SETTINGS_OPTIONS[0].value:
      return <CogOutlineSvg />;
    case PROVIDER_PANEL_SETTINGS_OPTIONS[1].value:
      return <UserCircleOutlineSvg />;
    case PROVIDER_PANEL_SETTINGS_OPTIONS[2].value:
      return <HelpCircledSvg />;
    default:
      return `${name}'s svg not found`;
  }
}

export default SvgGetter;
