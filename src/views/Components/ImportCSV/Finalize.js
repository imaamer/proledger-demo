import React, { useState } from "react";
import Typography from "@material-ui/core/Typography";

//// store
import { useDispatch, useSelector } from "react-redux";
import {
  addRecords,
  deleteTempRecords,
  updateActivityTime,
} from "store/actions";

///// api functions
import { addRecordsOnServer, deleteRecordsOnServer } from "store/actions/api";

export default function Finalize(props) {
  const {
    nextBtnTriggered,
    setNextBtnTriggered,
    handleImportCSVDialogClose,
    finalizedRecords,
    cleanupRecords,
  } = props;
  const dispatch = useDispatch();
  const allFiles = useSelector((state) => state.metaFiles);
  const userConfig = useSelector((state) => state.userConfig);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const setupData = useSelector((state) => state.setupDataReducer);
  const [recordSlices, setRecordSlices] = useState([]);
  const [processMessage, setProcessMessage] = useState("");
  const [recordsUploading, setRecordsUploading] = useState(false);

  var uploadSliceIndex = 0;

  const finalizeImport = () => {
    if (!recordsUploading) {
      setRecordsUploading(true);
      setProcessMessage("Uploading Records...");
      uploadRecordSlice();
    }
  };

  const sliceRecords = (records) => {
    let slices = [];
    const sliceCount = Math.floor(records.length / 100);
    const sliceRemainder = records.length % 100;
    for (var i = 0; i < sliceCount; i++) {
      let lower = i * 100;
      let upper = i * 100 + 100;
      let slice = records.slice(lower, upper);
      slices.push(slice);
    }
    slices.push(
      records.slice(sliceCount * 100, sliceCount * 100 + sliceRemainder)
    );
    setRecordSlices(slices);
  };

  const uploadRecordSlice = () => {
    if (uploadSliceIndex < recordSlices.length) {
      addRecordsOnServer(recordSlices[uploadSliceIndex], config.file_id).then(
        (response) => {
          let uploadMessage = "Uploading Records";
          if (recordSlices.length > 1) {
            uploadMessage =
              "Uploading Records: " +
              Math.round(((uploadSliceIndex + 1) / recordSlices.length) * 100) +
              "%";
          }
          setProcessMessage(uploadMessage);
          uploadSliceIndex++;
          uploadRecordSlice();
        }
      );
    } else {
      allRecordsUploaded();
    }
  };

  const allRecordsUploaded = () => {
    dispatch(addRecords(finalizedRecords));
    dispatch(updateActivityTime(new Date().getTime()));
    setProcessMessage("Please wait!");
    deleteRecordsOnServer(cleanupRecords)
      .then((response) => {
        dispatch(deleteTempRecords(cleanupRecords));
        handleImportCSVDialogClose(
          finalizedRecords.length + " records successfully imported"
        );
      })
      .catch((error) => {
        setProcessMessage("Something went wrong :(");
      });
  };

  const getActiveFileName = () => {
    for (var i = 0; i < allFiles.length; i++) {
      if (allFiles[i].file_id === userConfig.activeFileId) {
        return allFiles[i].name;
      }
    }
    return "";
  };

  React.useEffect(() => {
    if (nextBtnTriggered !== "") {
      setNextBtnTriggered("");
      finalizeImport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextBtnTriggered]);

  React.useEffect(() => {
    sliceRecords(finalizedRecords);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {!recordsUploading && (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Typography
            style={{
              fontSize: "36px",
              fontWeight: "bold",
              marginBottom: "40px",
              color: "#0093d6",
            }}
          >
            Well done!
          </Typography>
          <Typography style={{ fontSize: "24px", marginBottom: "40px" }}>
            You are ready to import{" "}
            <strong>{finalizedRecords.length} records</strong> against account{" "}
            <strong>{setupData.importProps.defaultAccount}</strong> in your
            ledger file <strong>{getActiveFileName()}</strong>.
          </Typography>
          <Typography style={{ fontSize: "20px" }}>
            Press <strong style={{ color: "#0093d6" }}>Finish</strong> to
            complete the process or{" "}
            <strong style={{ color: "#0093d6" }}>Back</strong> to further edit
            records.
          </Typography>
        </div>
      )}
      {recordsUploading && (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Typography
            style={{
              fontSize: "36px",
              fontWeight: "bold",
              marginBottom: "40px",
              color: "#0093d6",
            }}
          >
            {processMessage}
          </Typography>
        </div>
      )}
    </div>
  );
}
