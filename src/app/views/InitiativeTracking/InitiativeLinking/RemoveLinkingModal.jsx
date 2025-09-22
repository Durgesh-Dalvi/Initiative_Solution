import React from "react";
import {
  Dialog,
  DialogType,
  DialogFooter,
  PrimaryButton,
} from "@fluentui/react";
import { toast } from "react-toastify";
import AxiosInstance1 from "../../../hooks/AxiosInstance/AxiosInstance1";

const RemoveLinkingModal = ({ open, onClose, initiativesID, uniqueId, setRefresh, prefix }) => {
   // Determine the string type based on prefix
  const getStrType = () => {
    switch(prefix) {
      case 'PROJ':
        return 'Project';
      case 'MILE':
        return 'Milestone';
      case 'INIT':
      default:
        return 'Initiative';
    }
  };

  const strType = getStrType();

  console.log("RemoveLinkingModal isMappedToProgram:", uniqueId);
  console.log("RemoveLinkingModal prefix:", prefix);
  
  const handleDeleteLinking = async () => {
    try {
      // const url = `/api/InitiativeTracking/RemoveInitiveLinking?IntUniqueID=${uniqueId}&StrType=Initiative`;
      const url = `/api/InitiativeTracking/RemoveInitiveLinking?IntUniqueID=${uniqueId}&StrType=${strType}`;
      const response = await AxiosInstance1.delete(url);

      if (response.status === 200) {
        toast.success(`${strType} Linking Removed Successfully!`); // Show success toast
        setRefresh((prev) => !prev);
        onClose();
      } else {
        toast.error(`Failed to Remove ${strType} Linking`); // Show error toast
      }
    } catch (error) {
      toast.error(`Error Removing ${strType} Linking`); // Show error toast
    }
  };

  return (
    <Dialog
      hidden={!open}
      onDismiss={onClose}
      dialogContentProps={{
        type: DialogType.normal,
        title: "Remove Linking",
        subText:
          "This action will delete linking and all related associations. Press OK to continue.",
      }}
    >
      <DialogFooter>
        <PrimaryButton onClick={handleDeleteLinking} text="Ok" />
        <PrimaryButton onClick={onClose} text="Cancel" />
      </DialogFooter>
    </Dialog>
  );
};

export default RemoveLinkingModal;
