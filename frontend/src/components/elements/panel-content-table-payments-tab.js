import SearchBox from "./search-box";
// import DropDownMenu from "./drop-down-menu";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import CompletedImg from "../../media/png/check-mark.png";
import CanceledImg from "../../media/png/uncheck-mark.png";
import PendingImg from "../../media/png/pending-mark.png";
import ArrowRightOutline from "./../../media/svg/arrow-circle-right-outline.svg";
import BottomSheet from "./bottom-sheet";
import { useEffect, useState } from "react";
import { getCoins, getCurrencies, getInvoices, getTransactions, getWithdrawals } from "../../apis";
import DropDownMenu from "./drop-down-menu";
import SettingsSvg from "../../media/svg/levels_balance_settings.svg";
import { getOrders } from "../../apis";
import { COIN_STATUS, PAYMENTS_CURRENCY_OPTIONS, PAYMENTS_STATUS_OPTIONS, TransactionTableHead } from "../../configs/consts";
import MoreDotsSvg from "./../../media/svg/more-dots-icon.svg";
import CalendarSvg from "./../../media/svg/calendar.svg";
import Modal from "./modal";
import Table from "./table-container";
import moment from "moment/moment";
import { useSelector } from "react-redux";
import DropDownList from "./drop-down-list";
import MenuBtn from "../../media/svg/menu-button-black.svg";
import ExportFile from "./export-file";
import TransactionInfo from "./transaction-info";
const perPage = 7;
const tableHead = [
  { item: "id" },
  { item: "Amount" },
  { item: "Cryptocurrency Amount" },
  { item: "Status" },
  { item: "Wallet address" },
  { item: "Date" },
];
const tableHeadMobile = [{ item: "Amount" }, { item: "Status" }, { item: "Date" }];
const Counter = { item: 1 };

const PanelContentTablePaymentsDetail = ({ items }) => {
  const [isModal, setModal] = useState(false);
  const [TransactionId, setTransactionId] = useState("0");
  // const [TransactionData, setTransactionData] = useState([]);

  const transactionModalHandler = (item) => {
    // getTransactions(item.id).then((res) => {
    //   res?.results?.map((i) => (i.fiat_amount = Number(i.fiat_amount).toLocaleString("US-en") + " $"));
    //   res?.results?.map((i) => (i.created_at = moment(i.created_at).format("HH:mm yyyy-mm-DD")));
    //   setTransactionData(res?.results);
    // });
    setTransactionId(item);
    setModal(true);
  };

  // useEffect(() => {
  //   if (!isModal) setTransactionData([]);
  // }, [isModal]);

  return (
    <div className={"panel-content-table-payments-tab-table-wallet"}>
      <div className={"panel-content-table-payments-tab-container"}>
        {tableHead.map((item) => {
          return (
            <div
              className={`panel-content-table-payments-tab-table-head ${
                item.item === "Cryptocurrency Amount" ? "wl" : item.item === "Wallet address" ? "wmp" : "ws"
              }`}
              key={item.item}
            >
              {item.item}
            </div>
          );
        })}
      </div>
      <div className={"panel-content-table-payments-content-container"}>
        {items?.map((item, index) => {
          Counter.item++;
          return (
            <div className={`panel-content-table-payments-content-row ${Counter.item % 2 === 0 ? "dark-bg" : ""}`} key={index} id={item.reference}>
              <div className={`panel-content-table-payments-content ws`}> {item.reference}</div>
              <div className={`panel-content-table-payments-content ws`}>
                {Number(item.amount).toLocaleString("US-en", { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + " $"}
              </div>
              <div className={`panel-content-table-payments-content wl`}>
                {item?.coin_code && `${item.coin_code} (${item.network_name || ""}) `}
                {item.expected_crypto}
              </div>
              <div className={`panel-content-table-payments-content ws ${item.status}`}>{item.status}</div>
              <div className={`panel-content-table-payments-content wmp`}>
                <div style={{ color: "#2563EB", textDecoration: "none", cursor: "pointer" }} href="#" onClick={() => transactionModalHandler(item)}>
                  Transaction details
                </div>
              </div>
              <div className={`panel-content-table-payments-content ws`}>{item.created_at.substring(0, 10)}</div>
            </div>
          );
        })}
      </div>
      {isModal && (
        <Modal setIsOpen={setModal} minWidth={750}>
          <div>
            <TransactionInfo invoices={TransactionId} tableHead={TransactionTableHead} />
          </div>
        </Modal>
      )}
    </div>
  );
};
const PanelContentTablePaymentsDetailMobile = ({ setItem, items }) => {
  return (
    <div className={"panel-content-table-payments-tab-table-mobile"}>
      <div className={"panel-content-table-payments-tab-container"}>
        {tableHeadMobile.map((item) => {
          return (
            <div
              className={`panel-content-table-payments-tab-table-head ${item.item === "Date" ? "wlp" : item.item === "Status" ? "wmp" : "wl"}`}
              style={{ textAlign: item.item === "Status" ? "center" : "left" }}
              key={item.item}
            >
              {item.item}
            </div>
          );
        })}
        <div className="wm" />
      </div>
      <div className={"panel-content-table-payments-content-container"}>
        {items?.map((i, index) => {
          Counter.item++;
          return (
            <div className={`panel-content-table-payments-content-row ${Counter.item % 2 === 0 ? "dark-bg" : ""}`} key={index}>
              <div className={`panel-content-table-payments-content wl`}> {Number(i.expected_fiat) + " $"}</div>
              <div style={{ padding: 0 }} className={`panel-content-table-payments-content wmp ${i.status}`}>
                <img
                  src={i.status === "Completed" ? CompletedImg : i.status === "Expired" ? CanceledImg : PendingImg}
                  alt="horse"
                  className="completed-img"
                  style={{ margin: "auto" }}
                />
              </div>
              <div className={`panel-content-table-payments-content wlp`}>{i.created_at.substring(0, 10)}</div>
              <div className={`panel-content-table-payments-content wm`} style={{ justifyContent: "flex-end", padding: 0 }}>
                <div onClick={() => setItem(i)}>
                  <ArrowRightOutline className={"panel-mobile-arrow-right-outline"} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PanelContentTablePaymentsTab = ({ setPages, page, setPage, tabs }) => {
  // const list = {"All Statuses": "All Statuses", "Completed": "Completed", "Canceled": "Canceled"}
  const [item, setItem] = useState();
  const [items, setItems] = useState();
  const [openedExport, openExport] = useState(false);
  const [status, setStatus] = useState("All statuses");
  const [currency, setCurrency] = useState("All currencies");
  const [currencies, setCurrencies] = useState();
  const [walletAddress, setWalletAddress] = useState();
  const [startDate, setStartDate] = useState(null);
  const [startDateString, setStartDateString] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [endDateString, setEndDateString] = useState(null);
  const { defaultShop } = useSelector((state) => state.app);

  const getCurrenciesData = () => {
    getCurrencies().then((res) => {
      const coins = res.results.map((item) => {
        const { name: value, ...rest } = item;
        return { value, ...rest };
      });
      coins.unshift({ id: 0, value: "All currencies", code: null });
      setCurrencies(coins);
    });
  };

  const setDate = (dates) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
    start && setStartDateString(`${start?.getFullYear()}-${start?.getMonth() + 1}-${start?.getDate()}`);
    end && setEndDateString(`${end?.getFullYear()}-${end?.getMonth() + 1}-${end?.getDate()}`);
  };
  // useEffect(() => {
  // }, [date]);

  useEffect(() => {
    getCurrenciesData();
  }, []);

  const getData = () => {
    if (tabs === "Withdrawals") {
      getWithdrawals(
        defaultShop.id,
        perPage,
        page,
        COIN_STATUS[status],
        currencies?.find((i) => i.value === currency)?.code,
        walletAddress,
        startDateString,
        endDateString
      ).then((res) => {
        setPages(Math.ceil(res.count / perPage));
        setItems(res.results);
      });
    } else {
      getInvoices(
        defaultShop.id,
        perPage,
        page,
        COIN_STATUS[status],
        currencies?.find((i) => i.value === currency)?.code,
        walletAddress,
        startDateString,
        endDateString
      ).then((res) => {
        setPages(Math.ceil(res.count / perPage));
        setItems(res.results);
      });
    }
  };
  useEffect(() => {
    getData();
  }, [page, status, currency, walletAddress, startDateString, endDateString, tabs]);

  useEffect(() => {
    if (page === 1) getData();
    else setPage(1);
  }, [defaultShop]);
  return (
    <>
      <div className={"panel-content-table-filter"}>
        <div className={"panel-content-table-filter-form"}>
          <div style={{ display: "inline-flex", alignItems: "center", marginTop: 12, flex: 1, justifyContent: "space-between" }}>
            <SearchBox setWalletAddress={setWalletAddress} walletAddress={walletAddress} style={{ display: "flex", flex: 1, marginRight: 15 }} />
            <div style={{ marginRight: 10 }}>
              <DatePicker
                className="mobile-only"
                selected={startDate}
                onChange={setDate}
                startDate={startDate}
                endDate={endDate}
                selectsRange
                // onChange={(date) => setDate(date)}
                withPortal
                customInput={
                  <img
                    src={require("../../media/svg/calendar.svg").default}
                    alt={"calendar"}
                    width={20}
                    height={20}
                    // style={{ marginLeft: 20, marginRight: 20 }}
                  />
                }
              />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ width: 134, marginRight: 10, marginTop: 10 }}>
              <DropDownMenu itemsList={PAYMENTS_STATUS_OPTIONS} selectedItem={status} setSelectedItem={setStatus} />
            </div>
            <div style={{ width: 134, marginTop: 10 }}>
              <DropDownMenu itemsList={currencies} selectedItem={currency} setSelectedItem={setCurrency} />
            </div>
            <div
              style={{
                marginTop: 10,
                width: 200,
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ cursor: "pointer" }}>
                <DatePicker
                  className="desktop-only"
                  selected={startDate}
                  onChange={setDate}
                  startDate={startDate}
                  endDate={endDate}
                  selectsRange
                  withPortal
                  customInput={
                    <img src={require("../../media/svg/calendar.svg").default} alt={"calendar"} width={20} height={20} style={{ marginLeft: 20 }} />
                  }
                />
              </div>
              <div onClick={() => openExport((old) => !old)}>
                <MoreDotsSvg className={"more-dot-icon"} />
              </div>
            </div>
          </div>
          {openedExport && <ExportFile shop={defaultShop} openExport={openExport} />}
          {/* <div className="mobile-only setting-container-mobile">
            <SettingsSvg className={"settings-icon"} />
            <MoreDotsSvg className={"more-dot-icon"} />
          </div> */}
        </div>
      </div>
      <PanelContentTablePaymentsDetail items={items} defaultShop={defaultShop} />
      <PanelContentTablePaymentsDetailMobile items={items} setItem={setItem} defaultShop={defaultShop} />
      {item && <BottomSheet item={item} setItem={setItem} body={BottomSheetBody(item)} />}
    </>
  );
};

const BottomSheetBody = (item) => {
  return (
    <>
      <div className="bottom-sheet-row">
        <div className="bottom-sheet-row-title">Id</div>
        <div className="bottom-sheet-row-text">{item.id}</div>
      </div>
      <div className="bottom-sheet-row">
        <div className="bottom-sheet-row-title">Amount</div>
        <div className="bottom-sheet-row-text">{item.expected_fiat}</div>
      </div>
      <div className="bottom-sheet-row">
        <div className="bottom-sheet-row-title">Cryptocurrency Amount</div>
        <div className="bottom-sheet-row-text">{item.network_name + " " + (item.expected_crypto || "")}</div>
      </div>
      <div className="bottom-sheet-row">
        <div className="bottom-sheet-row-title">Status</div>
        <div className={`bottom-sheet-row-text ${item.status}`}>{item.status}</div>
      </div>
      <div className="bottom-sheet-row">
        <div className="bottom-sheet-row-title">Wallet address</div>
        <div className="bottom-sheet-row-text">Ydh27ehH729GjhkdheJGENEj&382HDkd</div>
      </div>
      <div className="bottom-sheet-row">
        <div className="bottom-sheet-row-title">Date</div>
        <div className="bottom-sheet-row-text">{item.created_at.substring(0, 10)} </div>
      </div>
    </>
  );
};
export default PanelContentTablePaymentsTab;
