import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import { Button } from "@fluentui/react-components";
import { Eye20Filled, EyeOff20Filled } from "@fluentui/react-icons";
import "react-toastify/dist/ReactToastify.css";

import { Container, Row, Col, Form, Carousel, Dropdown } from "react-bootstrap";
import {
  Input,
  Button as FluentButton,
  Link,
} from "@fluentui/react-components";
import axios from "axios";
import { Spinner, SpinnerSize } from "@fluentui/react";

import ReCAPTCHA from "react-google-recaptcha";
import "bootstrap/dist/css/bootstrap.min.css";
import "./LoginPage.css"; // Assuming your CSS is in LoginPage.css
import logo from "../../../assets/img/Ini_Logo_1.png";
import logo1 from "../../../assets/img/437dc99a.jpg";
import customerImage from "../../../assets/Images/customer_img.png";
import girlImage from "../../../assets/Images/gril1.png";
import lmsImage from "../../../assets/Images/lms_mandatory.png";
import loginFrameImage from "../../../assets/Images/Loginframe.png";
import developerImage from "../../../assets/Images/developerrr.png";
import { useTranslation } from "react-i18next";
import { FaCheckCircle } from "react-icons/fa";
import { Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import useAuth from "app/hooks/useAuth";
import microsoftLogo from "../../../assets/img/microsoft-logo.svg";
import settings from "../../../settings";

import * as microsoftTeams from "@microsoft/teams-js";
import "app/style_custom.css";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [captchaValue, setCaptchaValue] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [maskedPassword, setMaskedPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isFromForgotPassword, setIsFromForgotPassword] = useState(false);
  const [showoldPassword, setShowoldPassword] = useState(true);
  const [showChangePassword, setChangePassword] = useState(false);
  const [show2FA, set2FA] = useState(false);
  const [usernameValid, setUsernameValid] = useState(false);
  const [passwordValid, setPasswordValid] = useState(false);
  const [emailValid, setEmailValid] = useState(false);
  const [oldPasswordValid, setOldPasswordValid] = useState(false);
  const [newPasswordValid, setNewPasswordValid] = useState(false);
  const [confirmPasswordValid, setConfirmPasswordValid] = useState(false);
  const [otpValid, setOtpValid] = useState(false);
  const [errors, setErrors] = useState({});
  const [reCAPTCHAToken, setreCAPTCHAToken] = useState("");
  const [showReCAPTCHA, setShowReCAPTCHA] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [captchaInput, setCaptchaInput] = useState("");
  const [logedinTeams, setLogedinTeams] = useState(false);    // Added by Shivam and Gauri for login in Microsoft Teams on 31 July 2025

  const [captchaUrl, setCaptchaUrl] = useState(
    `/api/captcha/image?${Date.now()}`
  );

  //Added by Parth.G on 24/04/2025 for Change password
  const [changePassworForm, setChangePassworForm] = useState({
    username: "",
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  //Added by Parth.G on 24/04/2025 for Forgot password
  const [forgotPasswordForm, setForgotPasswordForm] = useState({
    username: "",
    email: "",
  });
  //End of Added by Parth.G on 24/04/2025 for Forgot password

  const [isSubmitting, setIsSubmitting] = useState(false);
  //End of Added by Parth.G on 24/04/2025 for Change password

  const { t, i18n } = useTranslation();
  const {
    initializeApp,
    login,
    handleMicrosoftSignIn,
    handleMicrosoftSignIn1,
    handleTeamsAutoAuth,    // Added by Shivam and Gauri handleTeamsAutoAuth for login in Microsoft Teams on 31 July 2025
  } = useAuth();
  const navigate = useNavigate(); // Initialize useNavigate
  const token = sessionStorage.getItem("access_token");
  useEffect(() => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;
    const accessToken = sessionStorage.getItem("access_token");
    if (employeeId && accessToken) {
      navigate("/landingPage", { replace: true });
    }
  }, []);

  // Added by Shivam and Gauri isRunningInTeams to check if the app is running in Microsoft Teams on 31 July 2025
  const isRunningInTeams = () => {
    return (
      window.parent !== window.self || // iframe
      navigator.userAgent.includes("Teams/") || // Desktop Teams app
      window.location.hostname.includes("teams.microsoft.com") // Web Teams
    );
  };

  useEffect(() => {
    if (isRunningInTeams() && !logedinTeams) {
      setLogedinTeams(true);
      handleTeamsAutoAuth();
      return;
    }
  }, [logedinTeams]);
  // End of Added isRunningInTeams to check if the app is running in Microsoft Teams on 31 July 2025

  // Added by Parth.G on 24/04/2025 for Change password
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // For username length validation
    if (name === "username" && value.length > 30) {
      setErrors((prev) => ({
        ...prev,
        username: ["Username should not be greater than 30 characters"],
      }));
      return; // Prevent further processing
    }
    // else if (name === "username") {
    //   setErrors((prev) => ({ ...prev, username: [] }));
    // }

    setChangePassworForm((prev) => ({ ...prev, [name]: value }));
  };
  // End of Added by Parth.G on 24/04/2025 for Change password

  const handleInputPasswordChange = (e) => {
    const { name, value } = e.target;

    if (name === "username" && value.length > 30) {
      // Optional: prevent further input if you don't want it to exceed 30
      return;
    }
    setForgotPasswordForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));
  };

  const handleMaskedInput = (e) => {
    const inputValue = e.target.value;

    // Detect added or removed character
    const actualLength = password.length;
    const inputLength = inputValue.length;

    if (inputLength > actualLength) {
      // Character added
      const newChar = inputValue[inputLength - 1];
      setPassword((prev) => prev + newChar);
    } else {
      // Character removed
      setPassword((prev) => prev.slice(0, inputLength));
    }

    setMaskedPassword("•".repeat(inputLength)); // you can use * if preferred
  };

  // Added by Parth.G on 24/04/2025 for Change password Form Validation

  // const validateChangePasswordForm = () => {
  //   const newErrors = {};

  //   if (!changePassworForm.username.trim())
  //     newErrors.username = "Username is required";
  //   if (!changePassworForm.oldPassword)
  //     newErrors.oldPassword = "Old password is required";
  //   if (!changePassworForm.newPassword)
  //     newErrors.newPassword = "New password is required";
  //   // if (changePassworForm.newPassword.length < 6)
  //   //   newErrors.newPassword = "Password must be at least 6 characters";
  //   if (changePassworForm.confirmPassword !== changePassworForm.newPassword)
  //     newErrors.confirmPassword = "Passwords do not match";

  //   return newErrors;
  // };

  // const validateChangePasswordForm = () => {

  //   const newErrors = {};

  //   if (!changePassworForm.username.trim()) {
  //     newErrors.username = "Username is required";
  //   }

  //   if (showoldPassword && !changePassworForm.oldPassword) {
  //     newErrors.oldPassword = "Old password is required";
  //   }

  //   if (!changePassworForm.newPassword) {
  //     newErrors.newPassword = "New password is required";
  //   }

  //   if (!changePassworForm.confirmPassword) {
  //     newErrors.confirmPassword = "Confirm Password is required";
  //   }

  //   if (changePassworForm.confirmPassword !== changePassworForm.newPassword) {
  //     newErrors.confirmPassword = "Passwords do not match";
  //   }

  //   return newErrors;
  // };
  const validateChangePasswordForm = () => {
    const newErrors = {};

    if (!changePassworForm.username.trim()) {
      newErrors.username = ["Please enter username"];
      return newErrors;
    }

    if (showoldPassword) {
      if (!changePassworForm.oldPassword) {
        newErrors.oldPassword = ["Please enter old password"];
        return newErrors;
      }
    }

    if (!changePassworForm.newPassword) {
      newErrors.newPassword = ["Please enter new password"];
      return newErrors;
    }

    if (!changePassworForm.confirmPassword) {
      newErrors.confirmPassword = ["Please enter confirm password"];
      return newErrors;
    }

    if (changePassworForm.confirmPassword !== changePassworForm.newPassword) {
      newErrors.confirmPassword = [
        "New Password and Confirm Password does not match",
      ];
      return newErrors;
    }

    return newErrors;
  };

  //End of Added by Parth.G on 24/04/2025 for Change password Form Validation

  // useEffect(() => {
  //   console.log("handleMicrosoftSignIn1888:");
  //   handleMicrosoftSignIn1();
  // }, []);

  // useEffect(() => {
  //   if (token) {
  //     // setTimeout(() => {

  //     // }, 3000);
  //     // navigate("/landingPage");
  //   }
  // }, [token]);
  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
    setUsernameValid(e.target.value.length > 0); // Validation logic for username
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setPasswordValid(e.target.value.length >= 8); // Validation logic for password
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    // You can implement email validation logic here
  };

  const handleOldPasswordChange = (e) => {
    setOldPassword(e.target.value);
    // You can implement validation logic for old password here
  };

  const handleNewPasswordChange = (e) => {
    setNewPassword(e.target.value);
    // You can implement validation logic for new password here
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
    // You can implement validation logic for confirm password here
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
    // You can implement validation logic for OTP here
  };

  const getEncryptedUserNameOnChange = async (username) => {
    // const response = await fetch(
    //   `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1
    //   }/api/Login/getEncryptedUserNameOnChange?UserName=${encodeURIComponent(
    //     username
    //   )}`
    // );

    //ADDED BY PARTH.G FOR GENERIC AXIOS CALL
    const response = await AxiosInstance1.get(
      `/api/Login/getEncryptedUserNameOnChange?UserName=${encodeURIComponent(
        username
      )}`
    );
    //END OF ADDED BY PARTH.G FOR GENERIC AXIOS CALL

    if (response.status !== 200)
      throw new Error("Failed to get encrypted username");
    return response?.data;
  };

  const encryptPassword = async (username, password) => {
    // const { password } = formData;
    const encryptedUsername = await getEncryptedUserNameOnChange(username);
    // alert("encryptedUsername: " + encryptedUsername);
    const encryptedUsername1 = String(encryptedUsername).split("||")[0];
    if (!password || !encryptedUsername1) return "";

    var encryptedPwd = "";
    for (var i = password.length - 1; i >= 0; i--) {
      encryptedPwd += password[i] + encryptedUsername1 + "|";
    }

    return encryptedPwd.slice(0, -1);
  };

  // const handleLogin = async (e) => {

  //   //Added by parth.g for Personal Authentication
  //   e.preventDefault();
  //   if (!username || !password) {
  //     toast.error("Please enter username and password");
  //   } else {
  //     var encryptedPwd = await encryptPassword(username, password);

  //     if (!encryptedPwd) {
  //       alert("Failed To Encrypt Password");
  //       return;
  //     } else {
  //       // alert("1");

  //       try {
  //         const response = await fetch(
  //           `${
  //             window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1
  //           }/api/Login/LoginAPI?UserName=${encodeURIComponent(
  //             username
  //           )}&PassWord=${encodeURIComponent(encryptedPwd)}`,
  //           {
  //             method: "POST",
  //             headers: {
  //               "Content-Type": "application/json",
  //             },
  //           }
  //         );
  //       login(username, encryptedPwd,response );
  //     }
  //   }
  // };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error("Please enter username and password");
      return;
    }

    if (showReCAPTCHA && !captchaInput) {
      toast.error("Please enter Captcha");
      return;
    }

    setIsLoading(true); // Start loader

    try {
      const encryptedPwd = await encryptPassword(username, password);

      if (!encryptedPwd) {
        toast.error("Failed To Encrypt Password");
        return;
      }

      // const response = await fetch(
      //   `${
      //     window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1
      //   }/api/Login/LoginAPI?UserName=${encodeURIComponent(
      //     username
      //   )}&PassWord=${encodeURIComponent(encryptedPwd)}`,
      //   {
      //     method: "POST",
      //     headers: {
      //       "Content-Type": "application/json",
      //     },
      //   }
      // );

      // const response = await fetch(
      //   `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/Login/LoginAPI`,
      //   {
      //     method: "POST",
      //     headers: {
      //       "Content-Type": "application/json",
      //     },
      //     body: JSON.stringify({
      //       UserName: `${username}`,
      //       PassWord: `${encryptedPwd}`,
      //       CaptchaCode: `${captchaInput}`, // Include this only if you're using CAPTCHA
      //       CaptchaToken: `${reCAPTCHAToken}`, // Same as above
      //     }),
      //   }
      // );

      //ADDED BY PARTH.G FOR GENERIC AXIOS CALL
      const response = await AxiosInstance1.post("/api/Login/LoginAPI", {
        UserName: username,
        PassWord: encryptedPwd,
        CaptchaCode: captchaInput,
        CaptchaToken: reCAPTCHAToken,
      });
      //END OF ADDED BY PARTH.G FOR GENERIC AXIOS CALL

      // const data = await response.json(); // if your backend returns some JSON result
      const data = response?.data; // if your backend returns some JSON result
      // const data = await response; // Added by Parth.G on 02/07/2025 for Generic Axios Call
      if (data) {
        if (data.type === 1) {
          if (data.message === "first time login") {
            toast.error(`${data?.data}`);
            setChangePassword(true); // show change password form
            setUsername("");
            setPassword("");
            setMaskedPassword("");
          } else if (data.message === "CaptchaReqd") {
            toast.error(`${data?.data?.text}`);
            setShowReCAPTCHA(true);
            setCaptchaUrl(`${data?.data?.image}`);
            setreCAPTCHAToken(`${data?.data?.token}`);
            setCaptchaInput("");
            setUsername("");
            setPassword("");
            setMaskedPassword("");
          } else if (data.message === "Invalid CAPTCHA.") {
            toast.error(`${data?.data}`);
            generateCaptcha();
          } else {
            toast.error(`Login failed: ${data?.data}`);
            setUsername("");
            setPassword("");
            setMaskedPassword("");
            setCaptchaInput("");
          }
        } else if (data.type === 0 && data.message === "Login successful") {
          login(username, encryptedPwd, data); // passing the parsed data, not just response
        } else {
          toast.error(`Login failed: ${data?.message}`);
          setCaptchaInput("");
          setUsername("");
          setPassword("");
          setMaskedPassword("");
          return;
        }
      }
    } catch (error) {
      console.error("Error during login:", error);
      toast.error("An error occurred during login");
    } finally {
      setIsLoading(false); // End loader in both success/failure
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isFromForgotPassword) {
      handleResetPassword(); //
    } else {
      handleChangePassword();
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    const { username, email } = forgotPasswordForm;

    // Form data validation
    if (!username || !email) {
      // alert();

      toast.error("Please enter username and email id");

      return;
    }

    try {
      const response = await AxiosInstance1.post(
        `/api/Login/ForgotPassword?LoginID=${forgotPasswordForm?.username}&EmailID=${forgotPasswordForm?.email}`,
        {
          username: forgotPasswordForm?.username,
          email: forgotPasswordForm?.email,
        },
        {
          // method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // body: JSON.stringify({
          //   username,
          //   email,
          // }),
        }
      );

      const data = response?.data;

      if (data?.type === 0) {
        if (data?.message === "success") {
          // Handle success (e.g., show a success message)
          // alert("Password reset request successful.");
          // toast.success("Password reset request successful.");
          toast.success(`${data?.data}`);
          setShowForgotPassword(false);
          setForgotPasswordForm({
            username: "",
            email: "",
          });
          // setShowoldPassword(false);
          // setIsFromForgotPassword(true);
          // setChangePassword(true);
          // const newUsername = username; // example username
          // setChangePassworForm((prevState) => ({
          //   ...prevState,
          //   username: newUsername,
          // }));
        } else {
          toast.success(`${data?.data}`);
          // setShowForgotPassword(false);
          setForgotPasswordForm({
            username: "",
            email: "",
          });
        }
      } else if (data?.type === 1) {
        // Handle error (e.g., show an error message)
        // alert("Failed to send password reset request.");
        toast.error(`${data?.data}`);
        setForgotPasswordForm({
          username: "",
          email: "",
        });
      } else {
        // Handle error from API
        toast.error(data?.message || "Something went wrong. Please try again.");
      }
    } catch (error) {
      // Handle error (e.g., network error)
      console.error("Error during API call:", error);
      toast.error("Failed to connect to the server. Please try again later.");
    }
  };

  const handleResetPassword = async (e) => {
    setIsSubmitting(true);
    setErrors({});
    // e.preventDefault();

    const validationErrors = validateChangePasswordForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    const { username, newPassword, confirmPassword } = changePassworForm;

    // if (newPassword !== confirmPassword) {
    //   alert("New Password and Confirm Password don't match!");
    //   return;
    // }

    try {
      const encryptedUsername = await getEncryptedUserNameOnChange(username);

      let encryptedNewPassword = "";
      let encryptedConfirmPassword = "";

      // Encrypt new and confirm passwords
      for (let i = newPassword.length - 1; i >= 0; i--) {
        encryptedNewPassword += newPassword[i] + encryptedUsername + "|";
        encryptedConfirmPassword +=
          confirmPassword[i] + encryptedUsername + "|";
      }
      encryptedNewPassword = encryptedNewPassword.slice(0, -1);
      encryptedConfirmPassword = encryptedConfirmPassword.slice(0, -1);

      const response = await AxiosInstance1.post(
        `/api/Login/ResetPassword?LoginID=${encodeURIComponent(
          username
        )}&NewPassword=${encodeURIComponent(
          encryptedNewPassword
        )}&ConfirmPassword=${encodeURIComponent(encryptedConfirmPassword)}`
        // {
        //   method: "POST",
        // }
      );
      if (response.status !== 200)
        throw new Error("Failed to get encrypted username");
      // return await response.text();

      // const response = await resetPassword(
      //   username,
      //   encryptedNewPassword,
      //   encryptedConfirmPassword
      // );
      const data = response?.data;

      // alert(`${data}`);
      toast.success("Password Reset Successfull");

      setChangePassword(false);
      // setChangePassworForm();
      setChangePassworForm({
        username: "",
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowoldPassword(true);
      // setShowForgotPassword(false);
    } catch (error) {
      console.error("Password reset failed:", error);
      alert("Password reset failed");
    }
  };

  const generateCaptcha = async () => {
    // Append timestamp to avoid caching
    // const timestamp = new Date().getTime();
    // setCaptchaUrl(`/api/captcha?${timestamp}`);

    // setCaptchaInput("");

    try {
      const response = await AxiosInstance1.get(`/api/Login/GenerateCaptcha`);

      setCaptchaInput("");
      setCaptchaUrl(`${response.data.image}`);
      setreCAPTCHAToken(`${response.data.token}`);
      // setCaptchaImage(); // This is the base64 image string
    } catch (error) {
      console.error("Failed to fetch CAPTCHA", error);
    }
  };

  //Added by Parth.G on 24/04/2025 to handle Change password
  const handleChangePassword = async () => {
    setIsSubmitting(true);
    setErrors({});

    const { username, oldPassword, newPassword, confirmPassword } =
      changePassworForm;

    const validationErrors = validateChangePasswordForm();
    if (Object.keys(validationErrors).length > 0) {
      Object.values(validationErrors)
        .flat()
        .forEach((error) => {
          toast.error(error);
        });
      setIsSubmitting(false);
      return;
    }

    try {
      const encryptedUsername = username;

      let encryptedOldPassword = "";
      let encryptedNewPassword = "";
      let encryptedConfirmPassword = "";

      for (let i = oldPassword.length - 1; i >= 0; i--) {
        encryptedOldPassword += oldPassword[i] + encryptedUsername + "|";
      }
      encryptedOldPassword = encryptedOldPassword.slice(0, -1);

      for (let i = newPassword.length - 1; i >= 0; i--) {
        encryptedNewPassword += newPassword[i] + encryptedUsername + "|";
        encryptedConfirmPassword +=
          confirmPassword[i] + encryptedUsername + "|";
      }
      encryptedNewPassword = encryptedNewPassword.slice(0, -1);
      encryptedConfirmPassword = encryptedConfirmPassword.slice(0, -1);

      const response = await AxiosInstance1.post(
        `/api/Login/ChangePassword`,
        {
          LoginID: encodeURIComponent(username),
          OldPassword: encodeURIComponent(encryptedOldPassword),
          NewPassword: encodeURIComponent(encryptedNewPassword),
          ConfirmPassword: encodeURIComponent(encryptedConfirmPassword),
        },
        {
          // method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // body: JSON.stringify({
          //   LoginID: `${encodeURIComponent(username)}`,
          //   OldPassword: `${encodeURIComponent(encryptedOldPassword)}`,
          //   NewPassword: `${encodeURIComponent(encryptedNewPassword)}`,
          //   ConfirmPassword: `${encodeURIComponent(encryptedConfirmPassword)}`,
          // }),
        }
      );

      const data = response?.data;

      if (data.type === 0) {
        toast.success(`${data?.data}`);
        setChangePassword(false); // hide form
        setChangePassworForm({
          username: "",
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else if (data.type === 1) {
        toast.error(`${data?.data}`);
      } else {
        toast.error(`Something went wrong. Failed to change password.`);
      }
    } catch (err) {
      toast.error(err.message || "Failed to change password");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelChangePassword = () => {
    // setChangePassword(false); // existing behavior
    setShowReCAPTCHA(false);
    setUsername("");
    setPassword("");
    setMaskedPassword("");
    setChangePassword(false);
    setShowoldPassword(true);
    setChangePassworForm({
      username: "",
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setErrors({});
  };

  const handleCancelForgotPassword = () => {
    // setChangePassword(false); // existing behavior
    setChangePassword(false);
    setShowoldPassword(true);
    setChangePassworForm({
      username: "",
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const signin = () => {
    navigate("/landingPage");
  };
  const calculatePasswordStrength = () => {
    const strength = {
      0: "Very Weak",
      1: "Weak",
      2: "Fair",
      3: "Strong",
      4: "Very Strong",
    };
    let score = 0;
    // Check password length
    if (password.length >= 8) score++;
    // Check if password contains both lower and uppercase characters
    if (/(?=.*[a-z])(?=.*[A-Z])/.test(password)) score++;
    // Check if password contains at least one digit
    if (/(?=.*\d)/.test(password)) score++;
    // Check if password contains at least one special character
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return strength[score];
  };
  const getPasswordStrength = (password) => {
    const regex = {
      digit: /\d/,
      lowercase: /[a-z]/,
      uppercase: /[A-Z]/,
      special: /[^A-Za-z0-9]/,
    };

    let strength = 0;

    if (password.length >= 8) strength++;
    if (regex.digit.test(password)) strength++;
    if (regex.lowercase.test(password)) strength++;
    if (regex.uppercase.test(password)) strength++;
    if (regex.special.test(password)) strength++;

    return strength;
  };

  const getProgressBarColor = (password) => {
    const strength = getPasswordStrength(password);
    switch (strength) {
      case 0:
      case 1:
        return "danger";
      case 2:
        return "warning";
      case 3:
        return "info";
      case 4:
        return "success";
      default:
        return "danger";
    }
  };
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };
  const handleclick = (e) => {
    // Running in a browser
    handleMicrosoftSignIn();
  };

  return (
    // Added by Gauri isRunningInTeams to check if the app is running in Microsoft Teams on 31 July 2025
    isRunningInTeams() ? (
      <div
        style={{
          display: "flex",
          justifyContent: "center", 
          alignItems: "center",     
          height: "100vh",         
        }}
      >
        <Spinner size={SpinnerSize.large} ariaLive="assertive" />
      </div>
    ) : (
      <>
        <Container
          fluid
          className="p-0 login-container"
          style={{ width: "100%", height: "100vh" }}
        >
          <>
            <input
              type="text"
              name="username"
              autoComplete="username"
              tabIndex="-1"
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "-9999px",
                left: "-9999px",
                height: "0",
                width: "0",
                opacity: 0,
                border: "none",
                padding: 0,
              }}
            />
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              tabIndex="-1"
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "-9999px",
                left: "-9999px",
                height: "0",
                width: "0",
                opacity: 0,
                border: "none",
                padding: 0,
              }}
            />
          </>
          {/* <Row className="w-100 m-0">
            <Col>
              <Dropdown className="position-absolute top-0 start-0 mt-2 ml-3">
                <Dropdown.Toggle variant="success" id="language-dropdown">
                  {t("language")}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => changeLanguage("en")}>{t("english")}</Dropdown.Item>
                  <Dropdown.Item onClick={() => changeLanguage("mr")}>{t("french")}</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </Col>
          </Row> */}
          <Row className="w-100 m-0">
            {/* Added by Madhuri.K to Carousel styling */}
            <Col
              md={6}
              className="d-none d-md-flex align-items-center justify-content-center text-white p-0"
              style={{
                backgroundImage:
                  "linear-gradient(to top, #2b56a5, #236db7, #2283c8, #2e9ad6, #42b0e3)",
                height: "100vh",
              }}
            >
              <Carousel className="w-100 intr_carousel">
                <Carousel.Item className="mt-2">
                  <div className="text-center">
                    <div className="image-container image-1">
                      <img
                        src={customerImage}
                        alt="Customer"
                        className="mt-4 img-fluid carousel-image"
                      />
                    </div>
                    <div className="log_notificationbox text-center">
                      {" "}
                      Initiative
                    </div>
                    <p className="mt-2">
                      Initiative Uses a Stage Gate Methodology is a structured
                      approach used to manage initiatives or changes within an
                      organization. This methodology ensures that all critical
                      information is captured, validated, and reviewed at each stage
                      of the initiative or change management process. By dividing
                      the process into distinct stages, it becomes easier to manage,
                      evaluate, and implement initiatives efficiently{" "}
                    </p>
                  </div>
                </Carousel.Item>

                <Carousel.Item className="mt-3">
                  <div className="text-center">
                    <div className="image-container image-1">
                      <img
                        src={lmsImage}
                        alt="LMS Mandatory"
                        className="mt-4 img-fluid carousel-image"
                      />
                    </div>
                    <div class="log_notificationbox text-center">
                      Stage Gate Process{" "}
                    </div>
                    <p>
                      <span className="fw-400"> Stages </span>: The process is
                      divided into multiple stages, where each stage represents a
                      specific phase of the initiative, such as planning, execution,
                      and closure.
                      <br />
                      <br />
                      <span className="fw-400">Gates </span>: Between each stage,
                      there are "gates" or checkpoints where progress is evaluated.
                      At these gates, a decision is made to either move forward,
                      hold, or terminate the initiative.{" "}
                    </p>
                  </div>
                </Carousel.Item>
                <Carousel.Item className="mt-2 mb-2">
                  <div className="text-center">
                    <div className="image-container image-1">
                      <img
                        src={loginFrameImage}
                        alt="Login Frame"
                        className="mt-4 mb-4 img-fluid carousel-image"
                      />
                    </div>
                    <div class="log_notificationbox text-center">
                      Checklist and Action Items{" "}
                    </div>
                    <p>
                      <span className="fw-400"> Checklists</span>: Each stage has
                      specific checklists that must be completed before the
                      initiative can pass through the gate. These checklists ensure
                      that all necessary tasks and validations have been completed.
                      <br />
                      <br />
                      <span className="fw-400">Action Items</span>: Any actions
                      identified during the stage must be addressed and documented
                      in the repository. This ensures accountability and
                      traceability throughout the process.{" "}
                    </p>
                  </div>
                </Carousel.Item>
                <Carousel.Item className="mb-2">
                  <div className="text-center">
                    <div className="image-container image-1">
                      <img
                        src={developerImage}
                        alt="Developer"
                        className="mt-4 mb-2 img-fluid carousel-image"
                      />
                    </div>
                    <div class="log_notificationbox text-center">
                      Online Repository{" "}
                    </div>
                    <p>
                      <span className="fw-400"> Centralized Storage </span>: An
                      online repository is essential for storing all the information
                      related to the initiative. This centralized system allows team
                      members to access and review documents, checklists, and action
                      items at any time.{" "}
                    </p>
                  </div>
                </Carousel.Item>
              </Carousel>
            </Col>
            {/* Added by Madhuri.K to Carousel styling */}
            <Col
              xs={12}
              md={6}
              className="d-flex align-items-center justify-content-center p-4 mobile-background login-form-container"
            >
              <div className="inner-box">
                <div className="w-100" style={{ maxWidth: "400px" }}>
                  <div className="text-center mb-1 d-flex justify-content-between align-items-center">
                    <img
                      src={logo}
                      alt="Winsights Logo"
                      className="img-fluid"
                      style={{
                        width: "55%",
                        borderRight: "1px solid #ccc",
                        paddingRight: "10px",
                      }}
                    />
                    <img
                      src={logo1}
                      alt="Another Logo"
                      // className="img-fluid"
                      style={{
                        // width: "55%" ,
                        height: "90px",
                        paddingRight: "10px",
                      }}
                    />
                  </div>

                  {showForgotPassword ? (
                    <Form onSubmit={handleForgotPassword}>
                      <Form.Group controlId="formBasicUsername" className="mb-2">
                        <Form.Label>User Name</Form.Label>
                        <Input
                          // placeholder={t("enter_username_placeholder")}
                          // className={`w-100 custom-grey-input ${
                          //   usernameValid ? "is-valid" : ""
                          // }`}
                          // style={{
                          //   border: "1px solid #ced4da",
                          //   borderRadius: "4px",
                          // }}
                          // value={username}
                          // onChange={handleUsernameChange}
                          name="username"
                          placeholder={t("enter_username_placeholder")}
                          className={`w-100 custom-grey-input ${forgotPasswordForm.username ? "is-valid" : ""
                            }`}
                          style={{
                            border: "1px solid #ced4da",
                            borderRadius: "4px",
                          }}
                          value={forgotPasswordForm.username}
                          onChange={handleInputPasswordChange}
                        />
                        {/* {usernameValid && (
                          <FaCheckCircle className="text-success" />
                        )}{" "} */}
                        {/* {forgotPasswordForm.username && (
                          <FaCheckCircle className="text-success" />
                        )} */}
                      </Form.Group>
                      <Form.Group controlId="formBasicEmail" className="mb-2">
                        <Form.Label>Email ID</Form.Label>

                        <Input
                          // placeholder={t("email_placeholder")}
                          // className="w-100 custom-grey-input"
                          // style={{
                          //   border: "1px solid #ced4da",
                          //   borderRadius: "4px",
                          // }}
                          name="email"
                          placeholder={t("email_placeholder")}
                          className="w-100 custom-grey-input"
                          style={{
                            border: "1px solid #ced4da",
                            borderRadius: "4px",
                          }}
                          value={forgotPasswordForm.email}
                          onChange={handleInputPasswordChange}
                        />
                      </Form.Group>
                      <div className="d-flex justify-content-between mb-4">
                        <FluentButton
                          className="custom-signin-button"
                          size="large"
                          type="submit"
                        >
                          <span class="text-white">Reset</span>
                        </FluentButton>
                        <FluentButton
                          onClick={() => {
                            setShowReCAPTCHA(false);
                            setUsername("");
                            setPassword("");
                            setMaskedPassword("");
                            setForgotPasswordForm({
                              uusername: "",
                              email: "",
                            });
                            setShowForgotPassword(false);
                          }}
                          className="custom-signin-button"
                          size="large"
                        >
                          <span class="text-white">Cancel</span>
                        </FluentButton>
                      </div>
                    </Form>
                  ) : showChangePassword ? (
                    <>
                      <Form onSubmit={handleSubmit}>
                        <Form.Group controlId="formBasicUsername" className="mb-2">
                          <Form.Label>{t("username_label")}</Form.Label>
                          <Input
                            // placeholder={t("enter_username_placeholder")}
                            // className="w-100 custom-grey-input"
                            // style={{
                            //   border: "1px solid #ced4da",
                            //   borderRadius: "4px",
                            // }}
                            //wait for parth to implement the API for username
                            type="text"
                            disabled={!showoldPassword}
                            name="username"
                            value={changePassworForm.username}
                            onChange={handleInputChange}
                            placeholder={t("enter_username_placeholder")}
                            className="w-100 custom-grey-input"
                            style={{
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                            }}
                          />
                        </Form.Group>

                        {/* <Form.Group controlId="formBasicEmail" className="mb-2">
                          {showoldPassword && (
                            <>
                              <Form.Label>Old Password</Form.Label>
                              <Input
                                // placeholder="*****"
                                // className="w-100 custom-grey-input"
                                // style={{
                                //   border: "1px solid #ced4da",
                                //   borderRadius: "4px",
                                // }}
                                type="password"
                                name="oldPassword"
                                value={changePassworForm.oldPassword}
                                onChange={handleInputChange}
                                placeholder="*****"
                                className="w-100 custom-grey-input"
                                style={{
                                  border: "1px solid #ced4da",
                                  borderRadius: "4px",
                                }}
                              />
                            </>
                          )}
                        </Form.Group> */}

                        <Form.Group controlId="formBasicPassword" className="mb-2">
                          {showoldPassword && (
                            <>
                              <Form.Label>Old Password</Form.Label>
                              <Input
                                type="password"
                                name="oldPassword"
                                value={changePassworForm.oldPassword}
                                onChange={handleInputChange}
                                placeholder="Old Password"
                                className="w-100 custom-grey-input"
                                style={{
                                  border: "1px solid #ced4da",
                                  borderRadius: "4px",
                                }}
                              />
                            </>
                          )}
                        </Form.Group>
                        <Form.Group controlId="formBasicEmail" className="mb-2">
                          <Form.Label>New Password</Form.Label>
                          <Input
                            // placeholder="*****"
                            // className="w-100 custom-grey-input"
                            // style={{
                            //   border: "1px solid #ced4da",
                            //   borderRadius: "4px",
                            // }}
                            // onChange={handlePasswordChange}
                            type="password"
                            name="newPassword"
                            value={changePassworForm.newPassword}
                            onChange={handleInputChange}
                            placeholder="New Password"
                            className="w-100 custom-grey-input"
                            style={{
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                            }}
                          />
                          {/* <div className="progress mt-2 custom-progress-bar">
                            <div
                              className={`progress-bar bg-${getProgressBarColor(
                                changePassworForm.newPassword
                              )}`}
                              role="progressbar"
                              style={{
                                width: `${
                                  (getPasswordStrength(
                                    changePassworForm.newPassword
                                  ) /
                                    4) *
                                  100
                                }%`,
                              }}
                              aria-valuenow={getPasswordStrength(
                                changePassworForm.newPassword
                              )}
                              aria-valuemin="0"
                              aria-valuemax="4"
                            ></div>
                          </div> */}
                        </Form.Group>
                        <Form.Group controlId="formBasicEmail" className="mb-2">
                          <Form.Label>Confirm Password</Form.Label>
                          <Input
                            // placeholder="*****"
                            // className="w-100 custom-grey-input"
                            // style={{
                            //   border: "1px solid #ced4da",
                            //   borderRadius: "4px",
                            // }}
                            type="password"
                            name="confirmPassword"
                            value={changePassworForm.confirmPassword}
                            onChange={handleInputChange}
                            placeholder="New Password"
                            className="w-100 custom-grey-input"
                            style={{
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                            }}
                          />
                        </Form.Group>
                        <div className="d-flex justify-content-between mb-4">
                          <FluentButton
                            type="submit"
                            className="custom-signin-button"
                            size="large"
                          >
                            <span class="text-white"> Reset</span>
                          </FluentButton>
                          <FluentButton
                            onClick={handleCancelChangePassword}
                            // onClick={() => setChangePassword(false)}
                            className="custom-signin-button"
                            size="large"
                            type="button"
                          >
                            <span class="text-white"> Cancel</span>
                          </FluentButton>
                        </div>
                      </Form>
                      {/* {Object.values(errors)
                        .flat()
                        .map((err, idx) => (
                          <small key={idx} className="text-danger d-block">
                            {err}
                          </small>
                        ))} */}
                    </>
                  ) : show2FA ? (
                    <Form onSubmit={handleForgotPassword}>
                      <Form.Group controlId="formBasicUsername" className="mb-2">
                        <Form.Label>{t("Enter_OTP")}</Form.Label>
                        <Input
                          placeholder={t("1234")}
                          className="w-100 custom-grey-input"
                          style={{
                            border: "1px solid #ced4da",
                            borderRadius: "4px",
                          }}
                        />
                      </Form.Group>

                      <div className="d-flex justify-content-between mb-4">
                        <FluentButton className="custom-signin-button" size="large">
                          Submit
                        </FluentButton>
                        <FluentButton
                          onClick={() => set2FA(false)}
                          className="custom-signin-button"
                          size="large"
                          type="submit"
                        >
                          Cancel
                        </FluentButton>
                      </div>
                    </Form>
                  ) : (
                    <>
                      <Form onSubmit={handleLogin} autoComplete="off">
                        {settings.showProviderLogin ? (
                          <div>
                            <div className="d-flex justify-content-center ">
                              <img
                                src={microsoftLogo}
                                alt="Microsoft Logo"
                                className="ms-2 "
                                style={{
                                  height: "120px",
                                  weidth: "120px",
                                  cursor: "pointer",
                                }}
                                onClick={handleclick}
                              />
                            </div>

                          </div>
                        ) : (
                          <>
                            <input
                              type="text"
                              name="username"
                              autoComplete="username"
                              style={{
                                position: "absolute",
                                opacity: 0,
                                height: 0,
                                width: 0,
                              }}
                            />
                            <input
                              type="password"
                              name="password"
                              autoComplete="current-password"
                              style={{
                                position: "absolute",
                                opacity: 0,
                                height: 0,
                                width: 0,
                              }}
                            />
                            <Form.Group controlId="formField1" className="mb-2">
                              <Form.Label>User Name</Form.Label>
                              <Input
                                placeholder={t("enter_username_placeholder")}
                                name="not-uname"
                                className="w-100 custom-grey-input"
                                style={{
                                  border: "1px solid #ced4da",
                                  borderRadius: "4px",
                                }}
                                readOnly
                                onFocus={(e) =>
                                  e.target.removeAttribute("readOnly")
                                }
                                // autoComplete="new-username"
                                autoComplete="false"
                                value={username}
                                // onChange={(e) => setUsername(e.target.value)}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value.length <= 30) {
                                    setUsername(value);
                                    // setError(""); // clear error when valid
                                  }
                                  // else {
                                  //   setError(
                                  //     "Username should not be greater than 30 characters"
                                  //   );
                                  // }
                                }}
                              />
                            </Form.Group>

                            <Form.Group controlId="formFiel2" className="mb-2">
                              {/* <Form.Label>Password</Form.Label>
                              <Input
                                type="password"
                                placeholder={t("password_placeholder")}
                                className="w-100 custom-grey-input"
                                style={{
                                  border: "1px solid #ced4da",
                                  borderRadius: "4px",
                                }}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                              /> */}
                              <Form.Label>Password</Form.Label>
                              <div style={{ position: "relative", width: "100%" }}>
                                {/* <label
                                  style={{ display: "block", marginBottom: "4px" }}
                                >
                                  Password
                                </label> */}
                                <Input
                                  type={showPassword ? "text" : "text"}
                                  name="not-pswrd"
                                  placeholder={t("password_placeholder")}
                                  className="w-100 custom-grey-input"
                                  style={{
                                    width: "100%",
                                    border: "1px solid #ced4da",
                                    borderRadius: "4px",
                                    // paddingRight: password ? "40px" : "12px", // extra space only when button is visible
                                  }}
                                  // autoComplete="new-password"
                                  autoComplete="false"
                                  // value={password}
                                  value={maskedPassword}
                                  // onChange={(e) => setPassword(e.target.value)}
                                  onChange={handleMaskedInput}
                                />
                                {/* {password && (
                                  <Button
                                    appearance="transparent"
                                    style={{
                                      position: "absolute",
                                      top: "50%",
                                      right: "8px",
                                      transform: "translateY(-50%)",
                                      padding: 0,
                                      minWidth: "auto",
                                      height: "100%",
                                    }}
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={
                                      showPassword
                                        ? "Hide password"
                                        : "Show password"
                                    }
                                  >
                                    {showPassword ? (
                                      <EyeOff20Filled />
                                    ) : (
                                      <Eye20Filled />
                                    )}
                                  </Button>
                                )} */}
                              </div>
                            </Form.Group>
                            {/* {showReCAPTCHA && (
                              <Form.Group
                                controlId="formBasicCaptcha"
                                className="mb-2"
                              >
                                <ReCAPTCHA
                                  sitekey="your-recaptcha-site-key" // Replace with your actual site key
                                  // onChange={onCaptchaChange}
                                />
                              </Form.Group>
                            )} */}
                            {showReCAPTCHA && (
                              <Form.Group
                                controlId="formBasicCaptcha"
                                className="mb-2"
                              >
                                <div className="mb-2">
                                  <img
                                    src={captchaUrl}
                                    alt="CAPTCHA"
                                    height="60"
                                    width="50%"
                                    style={{
                                      border: "1px solid #ced4da",
                                      borderRadius: "4px",
                                    }}
                                    onClick={generateCaptcha} // refresh on click
                                  />
                                  <div style={{ fontSize: "12px", color: "#777" }}>
                                    Click image to refresh
                                  </div>
                                </div>
                                <Input
                                  placeholder="Enter CAPTCHA"
                                  className="w-100 custom-grey-input"
                                  style={{
                                    border: "1px solid #ced4da",
                                    borderRadius: "4px",
                                  }}
                                  value={captchaInput}
                                  onChange={(e) => setCaptchaInput(e.target.value)}
                                />
                              </Form.Group>
                            )}

                            <div className="d-flex justify-content-between mb-2">
                              <Link
                                onClick={() => {
                                  setChangePassword(true);
                                  setUsername("");
                                }}
                              >
                                Change Password
                              </Link>
                              <Link onClick={() => setShowForgotPassword(true)}>
                                Forgot Password?
                              </Link>
                            </div>
                            <div class="d-flex justify-content-center">
                              {/* <FluentButton
                                className="custom-signin-button"
                                size="large"
                                type="submit"
                              >
                                <span class="text-white">Sign In</span>
                              </FluentButton> */}
                              <FluentButton
                                className="custom-signin-button"
                                size="large"
                                type="submit"
                                disabled={isLoading}
                              >
                                {isLoading ? (
                                  <Spinner
                                    size={SpinnerSize.small}
                                    label="Signing in..."
                                    labelPosition="right"
                                  />
                                ) : (
                                  <span className="text-white">Sign In</span>
                                )}
                              </FluentButton>
                            </div>
                          </>
                        )}
                      </Form>

                      {/* <div className="d-flex justify-content-between mt-3">
                      <Link onClick={() => set2FA(true)}>{t("two_fa_otp_link")}</Link>
                      <Link>{t("master_link")}</Link>
                    </div> */}
                    </>
                  )}
                  <div className="footer-link">
                    <a
                      href="https://www.whizible.com "
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      https://www.whizible.com
                    </a>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </>
    )
  );
}

export default LoginPage;
