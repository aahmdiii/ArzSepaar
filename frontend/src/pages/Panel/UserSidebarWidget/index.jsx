import React, { useState } from 'react';
import PropType from 'prop-types';
import { useSelector, useDispatch } from 'react-redux';
import { PngImags } from '../../../helpers/images';
import { setDefault } from '../../../redux/app.slice';
import Button from '../../../components/Button';
import Modal from '../Modal';
import SelectField from './SelectField';
import NewShop from '../NewShop';
import styles from './index.module.scss';
import { updateShops } from '../../../apis';

export default function UserSidebarWidget({ mobile, classnames }) {
  const dispatch = useDispatch();
  const [modalVis, setModalVis] = useState(false);
  const [newShopModalIsOpen, setNewShopModalIsOpen] = useState(false);
  const shopList = useSelector((state) => state.app.allShops);
  const { defaultShop } = useSelector((state) => state.app);

  const AddNewShopHandler = () => {
    setModalVis(false);
    setNewShopModalIsOpen(true);
  };

  const onSelect = (shop) => {
    updateShops(shop.id).then((res) => res).catch((e) => e);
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
            <p className={styles.action}>Switch shop</p>
          </div>
        </button>
        {modalVis && (
          <Modal setModalOpen={setModalVis} open={modalVis} handleClose={() => setModalVis(false)}>
            <div>
              <div className={styles.title}>Switch account</div>
              <div className={styles.caption} style={{ marginLeft: 0 }}>
                Here you can switch between your shops or add a new one.
                You can see and edit your shops any time from Account settings in the menu
                section.
              </div>
              <SelectField
                list={shopList}
                style={{ marginBottom: 10, marginTop: 20 }}
                defaultShop={defaultShop}
                onSelect={onSelect}
              />
              <Button
                title="Add new shop"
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
