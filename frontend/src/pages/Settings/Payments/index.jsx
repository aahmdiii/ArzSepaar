import React, {
  useEffect,
  useState,
} from 'react';
import { useSelector } from 'react-redux';
import styles from './index.module.scss';
import ContainerBox from '../../../components/ContainerBox';
// import ToggleSwitch from '../../ToggleSwitch';
import { IMG } from '../../../helpers/images';
import RadioGroupSingleChoice from '../../../components/RadioGroupSingleChoice';
import { AMOUNT_THRESHOLD } from '../../../configs/consts';
import {
  getCommissions, setCommission,
  setThreshold,
} from '../../../apis';
import DropDownMenu from '../../Panel/PanelContent/DropDownMenu';

const tableHeads = [
  { title: 'Currency', key: '86as7dft98a7sd56f98asd76', field: 'currency_name' },
  { title: 'Service commission', key: '679869fsa95df978a5sd98f', field: 'commission' },
  { title: 'Network commission', key: '980af6sd79f6a98sd6f9asf', field: 'fee' },
];

function textJustifier(item) {
  if (item === 'Currency') return 'start';
  if (item === 'Service commission') return 'center';
  return 'end';
}

export default function PaymentsSettings() {
  // const [netFeeActive, setNetFeeActive] = useState(false);
  const { defaultShop } = useSelector((state) => state.app);
  const [currencyComList, setCurrencyComList] = useState(null);
  const [change, setChanger] = useState(null);
  const [op, setOPaid] = useState(defaultShop.overpaid_threshold);
  const [up, setUPaid] = useState(defaultShop.underpaid_threshold);
  let counter = 0;

  useEffect(() => {
    getCommissions(defaultShop.id)
      .then((res) => {
        setCurrencyComList(res.data);
      });
  }, [defaultShop, change]);

  // function checkStatus(state) {
  //   setNetFeeActive(state);
  // }
  function setOverPaid(data) {
    setThreshold(defaultShop.id, data).then();
  }

  function setUnderPaid(data) {
    setThreshold(defaultShop.id, data).then();
  }

  const updatePaidUser = (currencyId, status, statusField) => {
    setCommission(defaultShop.id, {
      id: currencyId,
      [statusField]: !status,
    }).then((response) => {
      if (response.status === 200) {
        getCommissions(defaultShop.id)
          .then((res) => {
            setCurrencyComList(res.data);
          });
      }
    });
    console.log(currencyId, !status);
  };

  return (
    <div className={styles.container}>
      <ContainerBox
        title="Payment settings"
        subTitle="Here you can choose what types of notifications you'd like to receive."
        subTitleLink="#"
        subTitleLinkText="How to set up payment settings?"
        id="paymentsSettings"
      >
        <div className={styles.divider} />
        {/* <div className={styles.shopTitle}>Network fee optimization</div> */}
        {/* <div className={styles.netFee}> */}
        {/*  <div className={styles.subTitle}>{netFeeActive ? 'On' : 'Off'}</div> */}
        {/*  <ToggleSwitch */}
        {/*    id={2} */}
        {/*    item="moz" */}
        {/*    checked={netFeeActive} */}
        {/*    onClick={() => checkStatus(!netFeeActive)} */}
        {/*  /> */}
        {/* </div> */}

        <div className={styles.shopTitle}>
          Payment markup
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
          This name will be only shown in your account
        </div>

        <div className={styles.shopTitle}>
          Payment covering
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
          This name will be only shown in your account
        </div>
      </ContainerBox>

      <ContainerBox
        className={styles.commissionSection}
        title="Commission"
        subTitle="Choose who will be paying service and network commission."
        subTitleLink="#"
        subTitleLinkText="See how to set up this feature."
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
                            'Shop',
                            'Client',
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
                            'Shop',
                            'Client',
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
