import React from 'react';
import Facebook from "../../media/svg/facebook-icon.svg";
import Telegram from "../../media/svg/telegram-icon.svg";
import Twitter from "../../media/svg/twitter-icon.svg";
import Youtube from "../../media/svg/youtube-icon.svg";

const components = { Facebook: <Facebook />, Telegram: <Telegram />, Twitter: <Twitter />, Youtube: <Youtube /> }
function FooterSocialWrapper(props) {
    return (
        <div className='footer-social-border'>
            {components[props.component]}
        </div>
    );
}

export default FooterSocialWrapper;