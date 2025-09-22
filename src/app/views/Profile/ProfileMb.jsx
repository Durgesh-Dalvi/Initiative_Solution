import * as React from "react";
import {
  Stack,
  Text,
  DefaultButton,
  Separator,
  Image,
  ImageFit,
} from "@fluentui/react";
import { mergeStyles } from "@fluentui/react/lib/Styling";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { uploadImage } from "../../hooks/userProfile/useProfileImage";
import fetchUserProfile from "../../hooks/fetchUserProfile";
import { red } from "@mui/material/colors";
import { toast } from "react-toastify";
import { Tooltip } from "@mui/material";
import { format } from "date-fns";

// Mobile-specific styles
const mobileProfileContainerStyles = mergeStyles({
  maxWidth: "100%",
  padding: "15px",
  margin: 0,
  borderRadius: 0,
  position: "relative",
  minHeight: "100vh",
});

const mobileProfileHeaderStyles = mergeStyles({
//   padding: "20px 15px",
  backgroundColor: "#f8f9fa",
  borderRadius: "8px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
});

const mobileProfilePictureContainerStyles = mergeStyles({
  position: "relative",
  display: "inline-block",
//   marginBottom: "15px",
});

const mobileProfilePictureStyles = mergeStyles({
  borderRadius: "50%",
  width: 80,
  height: 80,
  objectFit: "cover",
  border: "3px solid #e1dfdd",
});

const mobileEditIconStyles = mergeStyles({
  position: "absolute",
  bottom: 0,
  right: 0,
  backgroundColor: "#ffffff",
  borderRadius: "50%",
  cursor: "pointer",
  padding: 4,
  fontSize: 20,
  color: "#000000",
  zIndex: 10,
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
});

const mobileFieldSectionStyles = mergeStyles({
  backgroundColor: "#ffffff",
  borderRadius: "8px",
  padding: "15px",
  marginBottom: "15px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
});

const mobileSectionTitleStyles = mergeStyles({
  fontSize: "16px",
  fontWeight: "600",
  color: "#323130",
  marginBottom: "15px",
  borderBottom: "1px solid #e1dfdd",
  paddingBottom: "8px",
});

const mobileFieldStyles = mergeStyles({
  marginBottom: "12px",
  "&:last-child": {
    marginBottom: 0,
  },
});

const mobileFieldLabelStyles = mergeStyles({
  fontSize: "14px",
  fontWeight: "600",
  color: "#605e5c",
  marginBottom: "4px",
});

const mobileFieldValueStyles = mergeStyles({
  fontSize: "14px",
  color: "#323130",
  wordBreak: "break-word",
});

// New styles for truncated address
const truncatedAddressStyles = mergeStyles({
  fontSize: "14px",
  color: "#323130",
  wordBreak: "break-word",
  display: "-webkit-box",
  "-webkit-line-clamp": "2",
  "-webkit-box-orient": "vertical",
  overflow: "hidden",
  textOverflow: "ellipsis",
  lineHeight: "1.4em",
  maxHeight: "2.8em", // 2 lines * 1.4em line-height
  cursor: "pointer",
  "&:hover": {
    color: "#0078d4",
  },
  // Fallback for browsers that don't support -webkit-line-clamp
  selectors: {
    "&::after": {
      content: "''",
      textAlign: "right",
      position: "absolute",
      bottom: 0,
      right: 0,
      width: "30px",
      height: "1.4em",
      background: "linear-gradient(to right, transparent, #ffffff 50%)",
    },
  },
});

// Modal/popup styles for mobile tooltip
const mobileTooltipOverlayStyles = mergeStyles({
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  zIndex: 1000,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
});

const mobileTooltipContentStyles = mergeStyles({
  backgroundColor: "#ffffff",
  borderRadius: "8px",
  padding: "20px",
  maxWidth: "90%",
  maxHeight: "80%",
  overflow: "auto",
  boxShadow: "0 8px 16px rgba(0,0,0,0.2)",
});

const mobileTooltipHeaderStyles = mergeStyles({
  fontSize: "16px",
  fontWeight: "600",
  color: "#323130",
  marginBottom: "10px",
  borderBottom: "1px solid #e1dfdd",
  paddingBottom: "8px",
});

const mobileTooltipTextStyles = mergeStyles({
  fontSize: "14px",
  color: "#323130",
  lineHeight: "1.5",
  wordBreak: "break-word",
});

const closeButtonStyles = mergeStyles({
  position: "absolute",
  top: "10px",
  right: "15px",
  background: "none",
  border: "none",
  fontSize: "20px",
  cursor: "pointer",
  color: "#605e5c",
  "&:hover": {
    color: "#323130",
  },
});

const ProfileMb = () => {
  const [profileData, setProfileData] = React.useState(null);
  const [image, setImage] = React.useState(null);
  const [refresh, setRefresh] = React.useState(true);
  const [tooltipOpen, setTooltipOpen] = React.useState(false);
  const [tooltipContent, setTooltipContent] = React.useState({ title: "", text: "" });

  const fetchProfileData = async () => {
    try {
      const accessToken = sessionStorage.getItem("access_token");
      const user = await fetchUserProfile(accessToken);
      sessionStorage.setItem("user", JSON.stringify(user));
      setProfileData(user);
      // Check if UserProfilePic is present in sessionStorage
      const storedImage = sessionStorage.getItem("UserProfilePic");
      setImage(storedImage || user.profileImage || null);
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
    }
  };

  React.useEffect(() => {}, [refresh]);

  React.useEffect(() => {
    fetchProfileData();
  }, []);

  const handleDelete = () => {
    // Handle delete logic
  };

  const handleInputChange = (e, field) => {
    setProfileData({ ...profileData, [field]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    console.log("result1");
    const file = e.target.files[0];
    if (file) {
      try {
        const result = await uploadImage(file);
        console.log("result", result);
        fetchProfileData();
        toast.success("Upload successful");
        toast.success("Please sit back while we get the latest data.");
        setRefresh(!refresh);

        // Clear "text" from session storage
        sessionStorage.removeItem("UserProfilePic");

        // Add a 1-second delay before reloading the page
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } catch (error) {
        console.error("Image upload failed:", error);
      }
    }
  };

  // Function to check if text is truncated
  const isTextTruncated = (text) => {
    if (!text) return false;
    // More accurate check: if text has more than 2 lines worth of characters
    // Approximate 40-50 characters per line for mobile screens
    return text.length > 80;
  };

  // Handle tooltip open
  const handleTooltipOpen = (title, text) => {
    setTooltipContent({ title, text });
    setTooltipOpen(true);
  };

  // Handle tooltip close
  const handleTooltipClose = () => {
    setTooltipOpen(false);
    setTooltipContent({ title: "", text: "" });
  };

  // Enhanced renderMobileField for address fields
  const renderMobileAddressField = (label, value) => {
    if (!value || value === "N/A") {
      return (
        <div className={mobileFieldStyles}>
          <div className={mobileFieldLabelStyles}>{label}</div>
          <div className={mobileFieldValueStyles}>N/A</div>
        </div>
      );
    }

    const isTruncated = isTextTruncated(value);

    return (
      <div className={mobileFieldStyles}>
        <div className={mobileFieldLabelStyles}>{label}</div>
        {/* Always show truncated version for address fields */}
        <Tooltip 
          title={value} 
          arrow
          placement="top"
          // For desktop hover
          componentsProps={{
            tooltip: {
              sx: {
                fontSize: '13px',
                maxWidth: '300px',
                '@media (max-width: 768px)': {
                  display: 'none', // Hide default tooltip on mobile
                },
              },
            },
          }}
        >
          <div
            className={truncatedAddressStyles}
            onClick={() => handleTooltipOpen(label, value)}
            onTouchStart={() => handleTooltipOpen(label, value)}
            style={{ position: 'relative' }}
          >
            {value}
          </div>
        </Tooltip>
      </div>
    );
  };

  // Regular renderMobileField for non-address fields
  const renderMobileField = (label, value) => (
    <div className={mobileFieldStyles}>
      <div className={mobileFieldLabelStyles}>{label}</div>
      <div className={mobileFieldValueStyles}>{value || "N/A"}</div>
    </div>
  );

  if (!profileData)
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>Loading...</div>
    );

  const {
    employeeName,
    roleName,
    emailId,
    address,
    city,
    currentAddress,
    phone,
    currentPhone,
    birthDate,
    currentCity,
    currentCountry,
    pinCode,
    currentPinCode,
    businessGroup,
    location,
    state,
    currentState,
  } = profileData;

  return (
    <div className={mobileProfileContainerStyles}>
      {/* Profile Header Section */}
      <div className={mobileProfileHeaderStyles}>
        <div className={mobileProfilePictureContainerStyles}>
          <Image
            src={image || "https://via.placeholder.com/80"}
            alt={employeeName || "Profile Picture"}
            className={mobileProfilePictureStyles}
            imageFit={ImageFit.cover}
          />
          <Tooltip title="Edit Profile Picture">
            <EditOutlinedIcon
              className={mobileEditIconStyles}
              onClick={() =>
                document.getElementById("uploadImageMobile").click()
              }
            />
          </Tooltip>
          <input
            type="file"
            id="uploadImageMobile"
            style={{ display: "none" }}
            accept="image/*"
            onChange={handleImageUpload}
          />
        </div>

        <Text
          variant="large"
          style={{ fontWeight: "600" }}
        >
          {employeeName || "N/A"}
        </Text>
        <Text variant="medium" style={{ color: "#605e5c", marginBottom: "1em" }}>
          {`(${roleName})` || "N/A"}
        </Text>
      </div>

      {/* Personal Information Section */}
      <div className={mobileFieldSectionStyles}>
        <div className={mobileSectionTitleStyles}>Personal Information</div>
        {renderMobileField("User Name", employeeName)}
        {renderMobileField(
          "Birth Date",
          birthDate ? format(new Date(birthDate), "dd-MM-yyyy") : "N/A"
        )}
        {renderMobileField("Email ID", emailId)}
        {renderMobileField("Phone", phone)}
      </div>

      {/* Current Address Section */}
      <div className={mobileFieldSectionStyles}>
        <div className={mobileSectionTitleStyles}>Current Address</div>
        {renderMobileAddressField("Address", address)}
        {renderMobileField("City", city)}
        {renderMobileField("State", state)}
        {renderMobileField("Zip Code", pinCode)}
      </div>

      {/* Professional Information Section */}
      <div className={mobileFieldSectionStyles}>
        <div className={mobileSectionTitleStyles}>Professional Information</div>
        {renderMobileField("Role Name", roleName)}
        {renderMobileField("Business Group", businessGroup)}
        {renderMobileField("Organization Unit", location)}
      </div>

      {/* Permanent Address Section */}
      <div className={mobileFieldSectionStyles}>
        <div className={mobileSectionTitleStyles}>Permanent Address</div>
        {renderMobileAddressField("Address", currentAddress)}
        {renderMobileField("Phone", currentPhone)}
        {renderMobileField("City", currentCity)}
        {renderMobileField("State", currentState)}
        {renderMobileField("Zip Code", currentPinCode)}
      </div>

      {/* Mobile Tooltip Modal */}
      {tooltipOpen && (
        <div 
          className={mobileTooltipOverlayStyles}
          onClick={handleTooltipClose}
        >
          <div 
            className={mobileTooltipContentStyles}
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              className={closeButtonStyles}
              onClick={handleTooltipClose}
            >
              ×
            </button>
            <div className={mobileTooltipHeaderStyles}>
              {tooltipContent.title}
            </div>
            <div className={mobileTooltipTextStyles}>
              {tooltipContent.text}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileMb;