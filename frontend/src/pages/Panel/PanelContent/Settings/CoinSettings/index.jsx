import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import styles from './index.module.scss';
import ContainerBox from '../../../../../components/elements/ContainerBox';
import ConfigContainer from './ConfigContainer';
import { getCommissions } from '../../../../../apis';
import Modal from '../../../Modal';
import InputField from '../../../../../components/elements/InputField';
import { IMG } from '../../../../../helpers/images';
import { ReactComponent as MagSvg } from '../../../../../media/svg/magnifier.svg';
import ClassicCheckBox from '../../../../../components/elements/ClassicCheckBox';

export default function CoinSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [searchedData, setSearchedData] = useState();
  const [editIsOpen, setEditIsOpen] = useState(false);
  const [enableds, setEnabled] = useState();
  const [pop] = useState(undefined);
  const [stable, setStable] = useState(undefined);
  const [other, setOther] = useState(undefined);

  useEffect(() => {
    getCommissions(defaultShop.id).then((res) => {
      // eslint-disable-next-line array-callback-return,consistent-return
      setEnabled(res.data.filter((item) => {
        if (item.currency_name === 'Ethereum'
          || item.currency_name === 'BNB'
          || item.currency_name === 'Bitcoin'
          || item.currency_name === 'XRP'
          || item.currency_name === 'Dogecoin'
          || item.currency_name === 'Litecoin'
          || item.currency_name === 'BTC'
          || item.currency_name === 'DASH'
          || item.currency_name === 'ETH'
        ) {
          const enabledItem = item;
          enabledItem.enabled = true;
          return enabledItem;
        }
      }));
      // eslint-disable-next-line array-callback-return,consistent-return
      setStable(res.data.filter((item) => {
        if (item.currency_name === 'USDTERC20'
          || item.currency_name === 'USDTTRC20'
          || item.currency_name === 'BUSDBEP20'
          || item.currency_name === 'USDC'
          || item.currency_name === 'USDCERC20'
        ) return item;
      }));
      // eslint-disable-next-line array-callback-return,consistent-return
      setOther(res.data.filter((item) => {
        if (item.currency_name !== 'Tether'
          && item.currency_name !== 'USDC'
          && item.currency_name !== 'BUSD'
          && item.currency_name !== 'ETH'
          && item.currency_name !== 'BNB'
          && item.currency_name !== 'Bitcoin'
          && item.currency_name !== 'XRP'
          && item.currency_name !== 'Dogecoin'
          && item.currency_name !== 'Litecoin'
          && item.currency_name !== 'BTC'
          && item.currency_name !== 'DASH'
          && item.currency_name !== 'Tether'
          && item.currency_name !== 'BUSDBEP20'
          && item.currency_name !== 'USD Coin'
          && item.currency_name !== 'USDTTRC20'
          && item.currency_name !== 'USDTERC20'
          && item.currency_name !== 'USDCERC20'
        ) return item;
      }));
    });
  }, [defaultShop]);

  if (!pop && !stable && !other) return;
  // eslint-disable-next-line consistent-return
  return (
    <div className={styles.container}>
      <ContainerBox
        className={styles.containerBoxOverwrite}
        subTitle="Here, you can choose the cryptocurrencies you want to accept.
          You can switch off and on certain group of currencies,
          choose to use a single currency by clicking on it or
          changes its positions and the list by dragging a
          currency and moving it to your preferable position."
        subTitleLink="#"
        subTitleLinkText="Read how to use these settings."
      />
      { enableds && (
        <ConfigContainer
          title="Popular Coins"
          list={enableds}
          setList={setEnabled}
          setIsOpen={setEditIsOpen}
          isOpen={editIsOpen}
        />
      )}
      { stable && (
        <ConfigContainer
          title="Stable Coins"
          list={stable}
          readOnly
        />
      )}
      { other && (
        <ConfigContainer
          title="Other Coins"
          list={other}
          readOnly
        />
      )}
      { (editIsOpen === true && pop) && (
        <Modal
          className={editIsOpen !== true ? styles.disabler : ''}
          setIsOpen={setEditIsOpen}
          minWidth={550}
        >
          <div>
            <div className={styles.modalTitle}>Edit popular coins list</div>
            <div className={styles.modalSubTitle}>
              Choose what currencies will be shown as popular coins.
            </div>
            <div className={styles.textField}>
              <MagSvg />
              <InputField
                className={styles.input}
                placeholder="BTC, ETC. USDT..."
                value={searchedData}
                setValue={setSearchedData}
              />
            </div>
            <div className={styles.modalOptionsWrapper}>
              {pop && Object.keys(pop)?.map((key) => (
                <div className={styles.modalOption}>
                  <img
                    className={styles.modalImages}
                    alt={pop[key].currency_name}
                    src={IMG[pop[key].currency_name]}
                  />
                  <span className={styles.modalCoinName}>{pop[key].currency_name}</span>
                  <ClassicCheckBox
                    id={`${pop[key].currency_name} checkBox`}
                    type="checkbox"
                    value={pop[key].currency_name}
                    defaultChecked={pop[key].enabled}
                    onClick={() => {
                      setEnabled((prev) => ([
                        ...prev,
                        { enabled: [!pop[key].enabled] },
                      ]));
                    }}
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              className={styles.modalSubmit}
            >
              Save Changes
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
