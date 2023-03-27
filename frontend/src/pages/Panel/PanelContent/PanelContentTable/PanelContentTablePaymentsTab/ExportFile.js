import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import {getInvoices} from "../../../../../apis";
import styles from "./ExportFile.module.scss";

export default function ExportFile({shop, openExport}) {
  const openInNewTab = (url) => {
    openExport(false);
    window.open(url, "_self");
  };

  const getData = () => {
    return getInvoices(shop.id, 9999999, 1);
  };

  const exportPDF = async () => {
    openExport(false);
    const pdfData = await getData();
    const unit = "pt";
    const size = "A1"; // Use A1, A2, A3 or A4
    const orientation = "landscape"; // portrait or landscape

    const marginLeft = 40;
    const doc = new jsPDF(orientation, unit, size);

    doc.setFontSize(15);

    const title = shop.name;
    const headers = [
      Object.keys(pdfData?.results?.at(0)).map((k) => {
        return k;
      }),
    ];

    const data = pdfData.results.map((i) =>
      Object.values(i).map((v) => {
        return v;
      })
    );

    let content = {
      startY: 50,
      head: headers,
      body: data,
    };

    doc.text(title, marginLeft, 40);
    doc.autoTable(content);
    doc.save("report.pdf");
  };

  const exportXlsx = async () => {
    openExport(false);
    const data = await getData();
    const rows = data.results.map((i) =>
      Object.values(i).map((v) => {
        return v;
      })
    );
    // create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(rows);

    XLSX.utils.book_append_sheet(workbook, worksheet, "History");

    // customize header names
    XLSX.utils.sheet_add_aoa(worksheet, [
      Object.keys(data?.results?.at(0)).map((k) => {
        return k;
      }),
    ]);

    XLSX.writeFile(workbook, "Report.xlsx", {compression: true});
  };
  return (
    <div className={styles.container}>
      <div className={styles.exportItems}>
        <img src={require("../../../../../media/svg/download.svg").default} width={17} height={19} alt={""}/>
        <div className={`${styles.exportItem} ${styles.font14m}`} onClick={() => openInNewTab(document.location.origin + "/self/invoices/export/")}>
          Export (CSV)
        </div>
      </div>
      <div className={styles.exportItems}>
        <img src={require("../../../../../media/svg/download.svg").default} width={17} height={19} alt={""}/>
        <div className={`${styles.exportItem} ${styles.font14m}`} onClick={exportXlsx}>
          Export (XLSX)
        </div>
      </div>
      <div className={styles.exportItems}>
        <img src={require("../../../../../media/svg/download.svg").default} width={17} height={19} alt={""}/>
        <div className={`${styles.exportItem} ${styles.font14m}`} onClick={exportPDF}>
          Export (PDF)
        </div>
      </div>
    </div>
  );
};
