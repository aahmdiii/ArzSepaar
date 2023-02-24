import React from "react"
import { PROVIDER_PANEL_OPTIONS, PROVIDER_PANEL_SUB_OPTIONS } from "../configs/consts"
import CashOutlineSvg from "../media/svg/cash-outline-svg"
import CogOutlineSvg from "../media/svg/cog-outline-svg"
import GiftOutlineSvg from "../media/svg/gift-outline-svg"
import HomeOutlineSvg from "../media/svg/home-outline-svg"
import LogoutOutlineSvg from "../media/svg/logout-outline-svg"
import StatisticsOutlineSvg from "../media/svg/statistics-outline-svg"
import UserCircleOutlineSvg from "../media/svg/user-circle-outline-svg"

const SvgGetter = ({ name, className }) => {
    switch (name) {
        case PROVIDER_PANEL_OPTIONS[0].value:
            return <HomeOutlineSvg className={className} />
        case PROVIDER_PANEL_OPTIONS[1].value:
            return <CashOutlineSvg className={className} />
        case PROVIDER_PANEL_OPTIONS[2].value:
            return <StatisticsOutlineSvg className={className} />
        case PROVIDER_PANEL_OPTIONS[3].value:
            return <CogOutlineSvg className={className} />
        case PROVIDER_PANEL_SUB_OPTIONS[0].value:
            return <UserCircleOutlineSvg className={className} />
        case PROVIDER_PANEL_SUB_OPTIONS[1].value:
            return <GiftOutlineSvg className={className} />
        case PROVIDER_PANEL_SUB_OPTIONS[2].value:
            return <LogoutOutlineSvg className={className} />
        default:
            return `${name}'s svg not found`
    }
}

export default SvgGetter