import React from "react";
import { SOCIAL_ICONS } from "../../configs/consts";
import FooterSocialWrapper from "./footer-social-wrapper";

const Footer = () => {
  return (
    <>
      <div className={"panel-content-footer-container"}>
        <div className={"panel-content-footer"}>
          <div className={"zion-2022"}>© DB Zion, 2022</div>
          <div className={"words-in-footer-wrapper"}>
            <div className={"words-in-footer"}>Commission</div>
            <div className={"words-in-footer"}>Referral program</div>
            <div className={"words-in-footer"}>Privacy policy</div>
            <div className={"words-in-footer"}>Terms of use</div>
            <div className={"words-in-footer"}>About us</div>
            <div className={"words-in-footer"}>Help</div>
          </div>
          <div className={"icon-social-wrapper"}>
            {SOCIAL_ICONS.map((i) => {
              return <FooterSocialWrapper key={i.component} component={i.component} />;
            })}
          </div>
        </div>
      </div>
      <div className={"panel-content-footer-container-mobile"}>
        <div className={"panel-content-footer-mobile"}>
          <div className={"words-in-footer-wrapper"}>
            <div className={"words-in-footer"}>Commission</div>
            <div className={"words-in-footer"}>Referral program</div>
            <div className={"words-in-footer"}>Privacy policy</div>
            <div className={"words-in-footer"}>Terms of use</div>
            <div className={"words-in-footer"}>About us</div>
            <div className={"words-in-footer"}>Help</div>
          </div>
          <div className={"icon-social-wrapper"}>
            {SOCIAL_ICONS.map((i) => {
              return <FooterSocialWrapper key={i.component} component={i.component} />;
            })}
          </div>
          <div className={"zion-2022"}>© DB Zion, 2022</div>
        </div>
      </div>
    </>
  );
};

export default Footer;
