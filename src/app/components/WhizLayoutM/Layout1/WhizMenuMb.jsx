import { Fragment, useState, Children } from "react";
import { Menu, ThemeProvider, styled } from "@mui/material";
import useSettings from "app/hooks/useSettings";

// STYLED COMPONENT
const MenuButton = styled("div")(({ theme }) => ({
  display: "inline-block",
  color: theme.palette.text.primary,
  "& div:hover": { backgroundColor: theme.palette.action.hover }
}));

// Styled Menu with custom width
const StyledMenu = styled(Menu)(({ theme }) => ({
    "& .MuiPaper-root": {
        minWidth: "100px", // Reduced width from default
        maxWidth: "150px", // Optional: set max width
        // You can also add other styling here
        borderRadius: "8px",
        marginTop: "4px",
        right: "0.4em",
  }
}));

export default function WhizMenuMb(props) {
  const { settings } = useSettings();
  const [anchorEl, setAnchorEl] = useState(null);
  
  const children = Children.toArray(props.children);
  let { 
    shouldCloseOnItemClick = true, 
    horizontalPosition = "right", // Changed from "left" to "right"
    verticalPosition = "bottom",  // Added vertical position control
    width = "150px" // Added customizable width prop
  } = props;
  
  const handleClose = () => setAnchorEl(null);
  const handleClick = (event) => setAnchorEl(event.currentTarget);
  
  return (
    <Fragment>
      <MenuButton onClick={handleClick}>{props.menuButton}</MenuButton>
      <ThemeProvider theme={settings.themes[settings.activeTheme]}>
        <StyledMenu
          elevation={8}
          open={!!anchorEl}
          anchorEl={anchorEl}
          onClose={handleClose}
          getContentAnchorEl={null}
          anchorOrigin={{ 
            vertical: verticalPosition, 
            horizontal: horizontalPosition 
          }}
          transformOrigin={{ 
            vertical: "top", 
            horizontal: horizontalPosition 
          }}
          PaperProps={{
            style: {
              minWidth: width,
              maxWidth: width === "150px" ? "200px" : "auto"
            }
          }}
          MenuListProps={{
            style: {
              paddingTop: 0,
              paddingBottom: 0
            }
          }}
        >
          {children.map((child, index) => (
            <div onClick={shouldCloseOnItemClick ? handleClose : () => {}} key={index}>
              {child}
            </div>
          ))}
        </StyledMenu>
      </ThemeProvider>
    </Fragment>
  );
}