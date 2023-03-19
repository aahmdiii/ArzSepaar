import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";
import CompletedImg from "../../../../../media/png/check-mark.png";
import InCompletedImg from "../../../../../media/png/uncheck-mark.png";
import Button from "../../../../../components/elements/Button";
import Modal from "../../../Modal";

const notify = (title = "New shop added", status = true) =>
  toast(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

export default function AlertPopup({ setIsOpen, title, description, confirm, cancel }) {
  return (
    <div>
      <Modal setIsOpen={setIsOpen}>
        <div>
          <div className="title-style-1">{title}</div>
          <div className="title-style-3">{description}</div>

          <div style={{ display: "flex", flexDirection: "row", justifyContent: "space-around", alignItems: "center" }}>
            {confirm && <Button fill title={"Yes"} style={{ marginTop: 20 }} onClick={confirm} />}
            {cancel && <Button fill title={"No"} style={{ marginTop: 20 }} onClick={() => setIsOpen(false)} />}
          </div>
        </div>
      </Modal>
      <ToastContainer hideProgressBar={true} closeButton={false} />
    </div>
  );
};
