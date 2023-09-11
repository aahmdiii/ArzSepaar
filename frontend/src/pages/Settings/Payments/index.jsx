import React, {
  useEffect,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import styles from './index.module.scss';
import ContainerBox from '../../../components/ContainerBox';
import { IMG } from '../../../helpers/images';
import RadioGroupSingleChoice from '../../../components/RadioGroupSingleChoice';
import { AMOUNT_THRESHOLD } from '../../../configs/consts';
import { shopsApi } from '../../../services/_shops';
import CustomSelect from '../../../components/CustomSelect';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';

export default function PaymentsSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [currencyComList, setCurrencyComList] = useState(null);
  const [change, setChanger] = useState(null);
  const [op, setOPaid] = useState(defaultShop.overpaid_threshold);
  const [up, setUPaid] = useState(defaultShop.underpaid_threshold);
  let counter = 0;
  const { t } = useTranslation();

  const notify = (title = 'New invoice added', status = true) => {
    if (status) {
      toast.success(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    } else {
      toast.error(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    }
  };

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
    setOPaid(data);
    updateThreshold({
      overpaid_threshold: data,
    }, {
      onSuccess: () => {
        notify('Markup has successfully updated', true);
      },
      onError: (error) => {
        if (error.response.data.detail) {
          notify(error.response.data.detail, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            notify(`${key}: ${error.response.data[key][0]}`, false);
          });
        }
      },
    });
  }
  function setUnderPaid(data) {
    setUPaid(data);
    updateThreshold({
      underpaid_threshold: data,
    }, {
      onSuccess: () => {
        notify('Covering has successfully updated', true);
      },
      onError: (error) => {
        if (error.response.data.detail) {
          notify(error.response.data.detail, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            notify(`${key}: ${error.response.data[key][0]}`, false);
          });
        }
      },
    });
  }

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
          <CustomSelect
            options={AMOUNT_THRESHOLD}
            value={op}
            onChange={(item) => { setOverPaid(item); }}
          />
        </div>
        <div className={styles.subTitle}>
          The amount can be from 0% to 10%. Put in the percentage including up to 2 decimal places.
        </div>

        <div className={styles.shopTitle}>
          {t('setting.paymentCovering')}
        </div>
        <div className={styles.dropDown}>
          <CustomSelect
            options={AMOUNT_THRESHOLD}
            value={up}
            onChange={(item) => { setUnderPaid(item); }}
          />
        </div>
        <div className={styles.subTitle}>
          The amount can be from 0% to 10%. Put in the percentage including up to 2 decimal places.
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
                          currencies={currencies}
                          setCurrencyComList={setCurrencyComList}
                          statusCurrency="commission_paid_by_user"
                          getCurrencies={getCurrencies}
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
                          currencies={currencies}
                          setCurrencyComList={setCurrencyComList}
                          statusCurrency="fee_paid_by_user"
                          getCurrencies={getCurrencies}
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
