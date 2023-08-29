import React, {
  useEffect,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import styles from './index.module.scss';
import ContainerBox from '../../../components/ContainerBox';
import { IMG } from '../../../helpers/images';
import RadioGroupSingleChoice from '../../../components/RadioGroupSingleChoice';
import { AMOUNT_THRESHOLD } from '../../../configs/consts';
import DropDownMenu from '../../Panel/PanelContent/DropDownMenu';
import { shopsApi } from '../../../services/_shops';

export default function PaymentsSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [currencyComList, setCurrencyComList] = useState(null);
  const [change, setChanger] = useState(null);
  const [op, setOPaid] = useState(defaultShop.overpaid_threshold);
  const [up, setUPaid] = useState(defaultShop.underpaid_threshold);
  let counter = 0;
  const { t } = useTranslation();

  const tableHeads = [
    { title: `${t('global.currency')}`, key: '86as7dft98a7sd56f98asd76', field: 'currency_name' },
    { title: `${t('setting.serviceCommission')}`, key: '679869fsa95df978a5sd98f', field: 'commission' },
    { title: `${t('setting.networkCommission')}`, key: '980af6sd79f6a98sd6f9asf', field: 'fee' },
  ];

  const { mutate: getCurrencies, data: currencies } = shopsApi.useGetCurrencies();

  function textJustifier(item) {
    if (item === `${t('global.currency')}`) return 'start';
    if (item === `${t('setting.serviceCommission')}`) return 'center';
    return 'end';
  }

  useEffect(() => { getCurrencies(); }, []);

  useEffect(() => {
    setCurrencyComList(currencies?.data);
  }, [defaultShop, change, currencies]);

  const { mutate: updateThreshold } = shopsApi.useUpdateThreshold();
  function setOverPaid(data) {
    updateThreshold(data);
  }
  function setUnderPaid(data) {
    updateThreshold(data);
  }

  const { mutate: updateCurrencies } = shopsApi.useUpdateCurrencies();

  const updatePaidUser = (currencyId, status, statusField) => {
    updateCurrencies({
      id: currencyId,
      [statusField]: !status,
    }, {
      onSuccess: () => {
        getCurrencies();
        setCurrencyComList(currencies?.data);
      },
    });
  };

  useEffect(() => {
    if (defaultShop) {
      getCurrencies();
    }
  }, [defaultShop]);

  return (
    <div className={styles.container}>
      <ContainerBox
        title={t('setting.paymentSettings')}
        subTitle={t('setting.chooseTypesOfNotifications')}
        subTitleLink="#"
        subTitleLinkText={t('setting.setUpPaymentSettings')}
        id="paymentsSettings"
      >
        <div className={styles.divider} />
        <div className={styles.shopTitle}>
          {t('setting.paymentMarkup')}
        </div>
        <div className={styles.dropDown}>
          <DropDownMenu
            itemsList={AMOUNT_THRESHOLD}
            dispatch={(data) => setOverPaid(data)}
            setSelected={setOPaid}
            selectedItem={op}
            field="overpaid_threshold"
          />
        </div>
        <div className={styles.subTitle}>
          {t('setting.nameShownInYourAccount')}
        </div>

        <div className={styles.shopTitle}>
          {t('setting.paymentCovering')}
        </div>
        <div className={styles.dropDown}>
          <DropDownMenu
            itemsList={AMOUNT_THRESHOLD}
            dispatch={(data) => setUnderPaid(data)}
            setSelected={setUPaid}
            selectedItem={up}
            field="underpaid_threshold"
          />
        </div>
        <div className={styles.subTitle}>
          {t('setting.nameShownInYourAccount')}
        </div>
      </ContainerBox>

      <ContainerBox
        className={styles.commissionSection}
        title={t('global.commission')}
        subTitle={t('setting.payingServiceAndNetworkCommission')}
        subTitleLink="#"
        subTitleLinkText={t('setting.setUpThisFeature')}
        id="commission"
      >
        <div className={styles.divider} />
        <div className={styles.commissionTable}>
          <div className={styles.tabsWrapper}>
            {
              tableHeads.map((item) => (
                <div
                  className={styles.tab}
                  style={{ justifyContent: `${textJustifier(item.title)}` }}
                  key={Math.random()}
                >
                  {item.title}
                </div>
              ))
            }
          </div>
          <div className={styles.contentWrapper}>
            { currencyComList && currencyComList.map((row) => {
              counter += 1;
              return (
                <div
                  className={`${styles.row} ${counter % 2 !== 0 && styles.darkRow}`}
                  key={Math.random()}
                >
                  {
                    tableHeads.map((head) => (
                      <div
                        key={Math.random()}
                        className={styles.data}
                        style={{ justifyContent: `${textJustifier(head.title)}` }}
                      >
                        {
                          head.field === 'currency_name' && (
                            <>
                              <img
                                src={IMG[row.currency_name]}
                                alt={row.currency_name}
                                className={styles.coinIcon}
                              />
                              {row[head.field]}
                            </>
                          )
                        }
                        { head.field === 'commission' && (
                        <RadioGroupSingleChoice
                          list={[
                            `${t('setting.shop')}`,
                            `${t('setting.client')}`,
                          ]}
                          currencyName={row.currency_name}
                          defaultChecked={row[`${head.field}_paid_by_user`]}
                          setChanger={setChanger}
                          currencyId={row.id}
                          field={`${head.field}_paid_by_user`}
                          updatelist={() => updatePaidUser(row.id, row[`${head.field}_paid_by_user`], 'commission_paid_by_user')}
                        />
                        )}
                        { head.field === 'fee' && (
                        <RadioGroupSingleChoice
                          list={[
                            `${t('setting.shop')}`,
                            `${t('setting.client')}`,
                          ]}
                          currencyName={row.currency_name}
                          defaultChecked={row[`${head.field}_paid_by_user`]}
                          setChanger={setChanger}
                          currencyId={row.id}
                          field={`${head.field}_paid_by_user`}
                          updatelist={() => updatePaidUser(row.id, row[`${head.field}_paid_by_user`], 'fee_paid_by_user')}
                        />
                        )}
                      </div>
                    ))
                  }
                </div>
              );
            })}
          </div>
        </div>
      </ContainerBox>
    </div>
  );
}
