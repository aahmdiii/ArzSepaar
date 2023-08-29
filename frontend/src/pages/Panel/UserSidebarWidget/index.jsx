import React, { useState } from 'react';
import PropType from 'prop-types';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { PngImags } from '../../../helpers/images';
import { setDefault } from '../../../redux/app.slice';
import Button from '../../../components/Button';
import Modal from '../Modal';
import SelectField from './SelectField';
import NewShop from '../NewShop';
import styles from './index.module.scss';
import { shopsApi } from '../../../services/_shops';

export default function UserSidebarWidget({ mobile, classnames }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [modalVis, setModalVis] = useState(false);
  const [newShopModalIsOpen, setNewShopModalIsOpen] = useState(false);
  const shopList = useSelector((state) => state.app.allShops);
  const { defaultShop } = useSelector((state) => state.app);

  const AddNewShopHandler = () => {
    setModalVis(false);
    setNewShopModalIsOpen(true);
  };
  const { mutate: defaultShopUpdate } = shopsApi.useDefaultShop();
  const onSelect = (shop) => {
    defaultShopUpdate(
      {},
      {
        onSuccess: () => {
          setModalVis(false);
        },
      },
    );
    dispatch(setDefault(shop));
  };

  if (shopList.length > 1) {
    return (
      <div className={classnames}>
        <button
          className={`${mobile ? styles.containerMobile : styles.container}`}
          onClick={() => setModalVis(true)}
          type="button"
          id="switchShop"
        >
          <img className={styles.shopImage} alt="profile" src={PngImags.shop} />
          <div className={styles.shopName}>
            <p>{defaultShop?.name}</p>
            <p className={styles.action}>{t('switchShop.switchShoplink')}</p>
          </div>
        </button>
        {modalVis && (
          <Modal setModalOpen={setModalVis} open={modalVis} handleClose={() => setModalVis(false)}>
            <div>
              <div className={styles.title}>{t('switchShop.switchAccount')}</div>
              <div className={styles.caption} style={{ marginLeft: 0 }}>
                {t('switchShop.switchShopText')}
              </div>
              <SelectField
                list={shopList}
                style={{ marginBottom: 10, marginTop: 20 }}
                defaultShop={defaultShop}
                onSelect={onSelect}
              />
              <Button
                title={t('switchShop.addNewShop')}
                style={{ marginTop: 20, paddingRight: 18, paddingLeft: 18 }}
                onClick={AddNewShopHandler}
              />
            </div>
          </Modal>
        )}
        {newShopModalIsOpen
          && <NewShop setIsOpen={setNewShopModalIsOpen} open={newShopModalIsOpen} />}
      </div>
    );
  }
}

UserSidebarWidget.propTypes = {
  mobile: PropType.bool.isRequired,
  classnames: PropType.oneOfType([PropType.any]).isRequired,
};

UserSidebarWidget.defaultProp = {
  classnames: null,
};
