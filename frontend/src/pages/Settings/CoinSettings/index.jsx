import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import styles from './index.module.scss';
import ContainerBox from '../../../components/ContainerBox';
import { getCommissions, setCommission } from '../../../apis';
import Modal from '../../Panel/Modal';
import InputField from '../../../components/InputField';
import { IMG } from '../../../helpers/images';
import { ReactComponent as MagSvg } from '../../../media/svg/magnifier.svg';
import ClassicCheckBox from '../../../components/ClassicCheckBox';
import ConfigContainer from './ConfigContainer';

export default function CoinSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [searchedData, setSearchedData] = useState();
  const [editIsOpen, setEditIsOpen] = useState(false);
  const [enableds, setEnabled] = useState();
  const [pop] = useState(undefined);
  const [stable, setStable] = useState();
  const [other, setOther] = useState(undefined);

  useEffect(() => {
    getCommissions(defaultShop.id).then((res) => {
      // eslint-disable-next-line array-callback-return,consistent-return
      setEnabled(res.data.filter((item) => {
        if (item.currency_popular === 'True') {
          const enabledItem = item;
          enabledItem.enabled = true;
          return enabledItem;
        }
      }));
      // eslint-disable-next-line array-callback-return,consistent-return
      setStable(res.data.filter((item) => {
        if (item.currency_stable.toLowerCase() === 'true') return item;
      }));
      // eslint-disable-next-line array-callback-return,consistent-return
      setOther(res.data.filter((item) => {
        if (item.currency_stable === 'False' && item.currency_popular === 'False') return item;
      }));
    });
  }, [defaultShop]);
  const changeCoinStatus = (status, currencyId) => {
    // eslint-disable-next-line array-callback-return
    let newList = [];
    let newOtherList = [];
    setCommission(defaultShop.id, {
      id: currencyId,
      active: !status,
    }).then((res) => {
      if (res.request.status === 200) {
        toast.success('Success change Status coin');
        newList = enableds.filter((item) => {
          if (item.id === currencyId) {
            // eslint-disable-next-line no-param-reassign
            item.active = !item.active;
            return true;
          }
          return true;
        });
        newOtherList = other.filter((item) => {
          if (item.id === currencyId) {
            // eslint-disable-next-line no-param-reassign
            item.active = !item.active;
            return true;
          }
          return true;
        });
        setEnabled(newList);
        setOther(newOtherList);
      }
    });
  };
  const changeStableCoinStatus = (status, currencyId) => {
    let newList = [];
    setCommission(defaultShop.id, {
      id: currencyId,
      active: !status,
    }).then((res) => {
      if (res.request.status === 200) {
        toast.success('Success change Status coin');
        newList = enableds.filter((item) => {
          if (item.id === currencyId) {
            // eslint-disable-next-line no-param-reassign
            item.active = !item.active;
            return true;
          }
          return true;
        });
        setStable(newList);
      }
    });
  };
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
          changeCoinStatus={(active, id) => changeCoinStatus(active, id)}
        />
      )}
      { stable && (
        <ConfigContainer
          title="Stable Coins"
          list={stable}
          changeCoinStatus={(active, id) => changeStableCoinStatus(active, id)}
          readOnly
        />
      )}
      { other && (
        <ConfigContainer
          title="Other Coins"
          list={other}
          changeCoinStatus={(active, id) => changeCoinStatus(active, id)}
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
                  <span
                    className={styles.modalCoinName}
                  >
                    {pop[key].currency_name}
                  </span>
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
      <ToastContainer hideProgressBar closeButton={false} />
    </div>
  );
}
