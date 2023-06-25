import React from 'react';
import styles from './index.module.scss';
import PanelContentWidget from '../../../../../components/elements/PanelContentWidget';
import Button from '../../../../../components/elements/Button';
import style from '../../../Wallet/index.module.scss';
import ArrowRight from '../../../../../media/svg/green-arrow-right.svg';

export default function WidgetCards() {
  const txt = (
    <div className={styles.txt}>
      Link is not available yet
    </div>
  );
  return (
    <>
      <div className={styles.widgetWrapper}>
        <div className={styles.widget}>
          <PanelContentWidget title="Available for withdrawal" value={0}>
            <div className={styles.buttons}>
              <Button
                smallTitle="Withdrawal"
                style={{
                  padding: '0 5px',
                  marginTop: 5,
                  opacity: 0.5,
                }}
              >
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
              <Button
                smallTitle="FIAT withdrawal"
                style={{
                  padding: '0 5px',
                  marginTop: 5,
                  opacity: 0.5,
                  marginLeft: 5,
                }}
              >
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
          </PanelContentWidget>
        </div>
        <div className={`${styles.widget} ${styles.widgetMargin}`}>
          <PanelContentWidget title="Referral link" text={txt}>
            <Button
              smallTitle="Tools"
              style={{
                padding: '0 5px',
                marginTop: 5,
                paddingLeft: 5,
                paddingRight: 5,
              }}
            >
              <img className={style.image} src={ArrowRight} alt="ArrowRight" />
            </Button>
          </PanelContentWidget>
        </div>
      </div>
      <div className={styles.widgetWrapper}>
        <div className={styles.widgetCard}>
          <PanelContentWidget title="Total amount of referrals" value={0} />
        </div>
        <div className={`${styles.widgetCard} ${styles.widgetCardMargin}`}>
          <PanelContentWidget title="Received income" value={0} />
        </div>
        <div className={`${styles.widgetCard} ${styles.widgetCardMargin}`}>
          <PanelContentWidget title="Expected income" value={0} />
        </div>
      </div>
    </>
  );
}
