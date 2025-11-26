import React from "react";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import IconButton from "@material-ui/core/IconButton";
import Button from "@material-ui/core/Button";

//// icon
import CloseIcon from "@material-ui/icons/Close";

export default function ImagePreview(props) {
  const {
    previewData,
    setPreviewData,
    previewOpen,
    setPreviewOpen,
    classes,
    newRecord,
    setNewRecord,
  } = props;

  let fileInput = React.createRef();

  const handleDialogClose = (event) => {
    setPreviewOpen(false);
  };

  const changePreviewImage = (event) => {
    fileInput.current.click();
  };

  const handleImageChange = (event) => {
    let reader = new FileReader();
    let file = event.target.files[0];
    reader.onloadend = () => {
      var arr = [];
      for (var i = 0; i < newRecord.attachments.length; i++) {
        if (newRecord.attachments[i].id === previewData.id) {
          let date = new Date();
          let attachmentId = date.getTime();
          let newPreviewData = {
            id: attachmentId,
            type: file.type,
            name: file.name,
            src: reader.result,
          };
          arr.push(newPreviewData);
          setPreviewData(newPreviewData);
        } else {
          arr.push(newRecord.attachments[i]);
        }
      }
      setNewRecord({ ...newRecord, attachments: arr });
    };
    if (file) {
      reader.readAsDataURL(file);
    }
  };

  return (
    <div>
      <input
        style={{
          display: "hidden",
          width: "0px",
          height: "0px",
          position: "absolute",
        }}
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        ref={fileInput}
      />
      <Dialog maxWidth="md" fullScreen={false} open={previewOpen}>
        <DialogTitle id="new-record-dialog-title">
          {"Attachment - " + previewData.name}
          <IconButton
            onClick={handleDialogClose}
            aria-label="close"
            className={classes.closeButton}
          >
            <CloseIcon color="primary" />
          </IconButton>
        </DialogTitle>
        <DialogContent style={{ overflow: "auto" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              height: "100%",
            }}
          >
            <img
              src={previewData.src}
              style={{
                maxWidth: "700px",
                maxHeight: "700px",
              }}
              alt=""
            />
          </div>
        </DialogContent>
        <DialogActions classes={{ root: classes.dialogActions }}>
          <Button autoFocus onClick={handleDialogClose} color="primary">
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={changePreviewImage}
            classes={{ label: classes.submitButton }}
            autoFocus
          >
            Change
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
