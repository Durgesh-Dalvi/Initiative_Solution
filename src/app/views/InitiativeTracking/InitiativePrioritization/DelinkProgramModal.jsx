import React from "react";
import {
  Dialog,
  DialogType,
  DialogFooter,
  PrimaryButton,
} from "@fluentui/react";

const DelinkProgramModal = ({ open, onClose }) => {
  const handleConfirm = () => {
    // Place your delete logic here
    console.log("Confirmed delete");
    onClose(); // close modal after action
  };

  return (
    <Dialog
      hidden={!open}
      onDismiss={onClose}
      dialogContentProps={{
        type: DialogType.normal,
        title: "Delink Pogram",
        subText:
          "Are you sure you want to Delink Pogram?",
      }}
    >
      <DialogFooter>
        <PrimaryButton onClick={handleConfirm} text="Yes" />
        <PrimaryButton onClick={onClose} text="No" />
      </DialogFooter>
    </Dialog>
  );
};

export default DelinkProgramModal;
