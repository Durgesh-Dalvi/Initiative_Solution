import React from "react";
import {
  Dialog,
  DialogType,
  DialogFooter,
  PrimaryButton,
} from "@fluentui/react";
import { toast } from "react-toastify";
import AxiosInstance1 from "../../../hooks/AxiosInstance/AxiosInstance1";

const RemoveProjMileLinkingModal = ({ open, onClose, initiativesID, setRefresh }) => {
  const handleDeleteLinking = async () => {
    try {
      const url = `/api/InitiativeTracking/RemoveInitiveLinking?IntUniqueID=${initiativesID}&StrType=Project`;
      const response = await AxiosInstance1.delete(url);

      if (response.status === 200) {
        toast.success("Linking Removed Successfully!"); // Show success toast
        setRefresh((prev) => !prev);
        onClose();
      } else {
        toast.error("Failed to Remove Linking"); // Show error toast
      }
    } catch (error) {
      toast.error("Error Remove Linking"); // Show error toast
    }
  };

  return (
    <Dialog
      hidden={!open}
      onDismiss={onClose}
      dialogContentProps={{
        type: DialogType.normal,
        title: "Remove Program Linking",
        subText:
          "This action will delete Initiative to Program Linking. Press OK to continue.",
      }}
    >
      <DialogFooter>
        <PrimaryButton onClick={handleDeleteLinking} text="Ok" />
        <PrimaryButton onClick={onClose} text="Cancel" />
      </DialogFooter>
    </Dialog>
  );
};

export default RemoveProjMileLinkingModal;
