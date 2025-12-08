import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import {
  CssBaseline,
  Grid,
  ThemeProvider,
  createTheme,
  Box,
  Container,
  Typography,
  Button,
  Paper,
  TextField,
  Autocomplete,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate } from "react-router";
import {
  BranchNameAPI,
  CollegeNameAPI,
  EmailVerificationAPI,
  SignUpAPI,
} from "./Api";
import Swal from "sweetalert2";
import c2fLogo from "../assets/C2F.png";

const defaultTheme = createTheme();

const LAMP_VISUAL_PRESETS = {
  off: {
    shadeBackground: "linear-gradient(180deg, #2f3139 0%, #1b1c21 100%)",
    shadeShadow: "0 16px 40px rgba(0, 0, 0, 0.65)",
    shadeFilter: "brightness(0.55)",
    beamGradient:
      "linear-gradient(to bottom, rgba(255, 239, 214, 0) 0%, rgba(255, 231, 196, 0) 100%)",
    beamOpacity: 0,
    poleGradient: "linear-gradient(180deg, #454851 0%, #1e2027 100%)",
    baseGradient: "linear-gradient(180deg, #3c3f48 0%, #1c1e24 100%)",
    baseShadow: "0 18px 35px rgba(0, 0, 0, 0.55)",
    threadColor: "#d5d6da",
    threadGlow: "0 0 0 rgba(255, 210, 160, 0)",
    blushColor: "#3f3f45",
    blushOpacity: 0.2,
    mouthInnerColor: "#1f1f21",
    tongueColor: "#3d3d40",
    threadGradient:
      "repeating-linear-gradient(180deg, #d5d6da 0px, #b8bac1 4px, #d5d6da 8px)",
    threadHighlight: "rgba(255, 255, 255, 0.25)",
    threadKnobGradient: "linear-gradient(180deg, #c3c5cb 0%, #7a7d84 100%)",
    threadKnobShadow: "0 6px 12px rgba(0, 0, 0, 0.4)",
  },
  dim: {
    shadeBackground: "linear-gradient(180deg, #3d3f48 0%, #20232b 100%)",
    shadeShadow: "0 22px 55px rgba(242, 176, 109, 0.28)",
    shadeFilter: "brightness(0.8)",
    beamGradient:
      "linear-gradient(to bottom, rgba(255, 242, 225, 0.55) 0%, rgba(255, 224, 188, 0.28) 55%, rgba(255, 210, 160, 0.05) 100%)",
    beamOpacity: 0.35,
    poleGradient: "linear-gradient(180deg, #6d717c 0%, #2b2f38 100%)",
    baseGradient: "linear-gradient(180deg, #5b5f68 0%, #252831 100%)",
    baseShadow: "0 24px 55px rgba(242, 176, 109, 0.32)",
    threadColor: "#f5d7b6",
    threadGlow: "0 0 14px rgba(255, 214, 153, 0.45)",
    blushColor: "#f5b0a7",
    blushOpacity: 0.4,
    mouthInnerColor: "#ffe8cf",
    tongueColor: "#f89480",
    threadGradient:
      "repeating-linear-gradient(180deg, #fce4c6 0px, #efcda0 4px, #fce4c6 8px)",
    threadHighlight: "rgba(255, 244, 228, 0.4)",
    threadKnobGradient: "linear-gradient(180deg, #f7dcb8 0%, #e2b47f 100%)",
    threadKnobShadow: "0 7px 14px rgba(242, 176, 109, 0.35)",
  },
  bright: {
    shadeBackground: "linear-gradient(180deg, #ffe6bf 0%, #ffbd74 40%, #f28a5c 100%)",
    shadeShadow: "0 32px 70px rgba(242, 176, 109, 0.6)",
    shadeFilter: "brightness(1)",
    beamGradient:
      "linear-gradient(to bottom, rgba(255, 245, 232, 0.95) 0%, rgba(255, 229, 193, 0.6) 45%, rgba(255, 210, 160, 0.2) 100%)",
    beamOpacity: 1,
    poleGradient: "linear-gradient(180deg, #f4f1ed 0%, #d9d2c8 100%)",
    baseGradient: "linear-gradient(180deg, #f3ede5 0%, #d9d1c7 100%)",
    baseShadow: "0 36px 75px rgba(242, 176, 109, 0.55)",
    threadColor: "#fff4dc",
    threadGlow: "0 0 20px rgba(255, 217, 160, 0.8)",
    blushColor: "#ffb6a5",
    blushOpacity: 0.65,
    mouthInnerColor: "#fff4d9",
    tongueColor: "#ff8a72",
    threadGradient:
      "repeating-linear-gradient(180deg, #ffeecd 0px, #ffd59d 4px, #ffeecd 8px)",
    threadHighlight: "rgba(255, 255, 255, 0.65)",
    threadKnobGradient: "linear-gradient(180deg, #ffe8c2 0%, #f3b974 100%)",
    threadKnobShadow: "0 8px 16px rgba(242, 176, 109, 0.45)",
  },
};

const getLampVisuals = (state) => LAMP_VISUAL_PRESETS[state] || LAMP_VISUAL_PRESETS.off;

const playSound = (soundType) => {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    switch (soundType) {
      case 'success':
        playTone(audioContext, 523.25, 0.2);
        setTimeout(() => playTone(audioContext, 659.25, 0.2), 100);
        setTimeout(() => playTone(audioContext, 783.99, 0.3), 200);
        break;
        
      case 'laugh':
        playTone(audioContext, 440, 0.1);
        setTimeout(() => playTone(audioContext, 392, 0.1), 100);
        setTimeout(() => playTone(audioContext, 349.23, 0.1), 200);
        setTimeout(() => playTone(audioContext, 311.13, 0.2), 300);
        break;
        
      case 'wrong':
        playTone(audioContext, 200, 0.3, 'sawtooth');
        setTimeout(() => playTone(audioContext, 150, 0.3, 'sawtooth'), 200);
        break;
        
      case 'peek':
        playTone(audioContext, 800, 0.1);
        setTimeout(() => playTone(audioContext, 1000, 0.1), 50);
        break;
        
      case 'click':
        playTone(audioContext, 1000, 0.05);
        break;
        
      case 'error':
        playTone(audioContext, 300, 0.2, 'square');
        setTimeout(() => playTone(audioContext, 200, 0.2, 'square'), 150);
        break;
        
      case 'cry':
        playTone(audioContext, 220, 0.3, 'sine');
        setTimeout(() => playTone(audioContext, 196, 0.3, 'sine'), 200);
        setTimeout(() => playTone(audioContext, 174.61, 0.4, 'sine'), 400);
        break;
        
      case 'happy':
        playTone(audioContext, 523.25, 0.15);
        setTimeout(() => playTone(audioContext, 659.25, 0.15), 100);
        setTimeout(() => playTone(audioContext, 783.99, 0.2), 200);
        break;
    }
  } catch (error) {
    console.log('Audio not supported or blocked');
  }
};

const playTone = (audioContext, frequency, duration, waveType = 'sine') => {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  oscillator.type = waveType;
  
  gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + duration);
};

const textFieldStyle = {
  marginTop: "8px",
  "& .MuiOutlinedInput-root": {
    backgroundColor: "#1a1a1a",
    color: "#FFF",
    "& fieldset": {
      borderColor: "#555",
      borderWidth: "1px",
    },
    "&:hover fieldset": {
      borderColor: "#777",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#BA68C8",
    },
  },
  "& .MuiInputBase-input": {
    color: "#FFF",
    "&::placeholder": {
      color: "#888",
      opacity: 1,
    },
  },
  "& .MuiInputLabel-root": { 
    color: "#AAA",
    "&.Mui-focused": {
      color: "#BA68C8",
    },
  },
  "& .MuiFormHelperText-root": {
    color: "#AAA",
  },
};

export default function SignUp() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    contactNumber: "",
    usnNumber: "",
    collegeName: "",
    branchName: "",
  });
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    contactNumber: "",
    usnNumber: "",
    collegeName: "",
    branchName: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [signupStatus, setSignupStatus] = useState("idle");
  
  const [lampState, setLampState] = useState("bright");
  const [isPulling, setIsPulling] = useState(false);
  const lampTimeoutRef = useRef(null);

  const isLampBright = lampState === "bright";
  const lampVisuals = useMemo(() => getLampVisuals(lampState), [lampState]);

  const handlePullThread = () => {
    if (isPulling) return;

    setIsPulling(true);

    if (lampTimeoutRef.current) {
      clearTimeout(lampTimeoutRef.current);
    }

    const isTurningOn = lampState === "off";

    setLampState("dim");

    lampTimeoutRef.current = setTimeout(() => {
      setLampState(isTurningOn ? "bright" : "off");
      setIsPulling(false);
    }, 400);
  };

  const InteractiveLamp = () => {
    return (
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {lampState !== "off" && (
          <>
            <Box
              sx={{
                position: "absolute",
                bottom: "30%",
                left: "45%",
                width: "60px",
                height: "120px",
                background: lampVisuals.beamGradient,
                transform: "translateX(-50%) rotate(-15deg)",
                filter: "blur(8px)",
                zIndex: 0,
                opacity: lampVisuals.beamOpacity,
                animation: "lightBeam 2s ease-in-out infinite alternate",
                transition: "opacity 0.45s ease",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: "30%",
                right: "45%",
                width: "60px",
                height: "120px",
                background: lampVisuals.beamGradient,
                transform: "translateX(50%) rotate(15deg)",
                filter: "blur(8px)",
                zIndex: 0,
                opacity: lampVisuals.beamOpacity,
                animation: "lightBeam 2s ease-in-out infinite alternate",
                transition: "opacity 0.45s ease",
              }}
            />
          </>
        )}

        <Box
          sx={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2,
          }}
        >
          <Box
            sx={{
              position: "relative",
              width: { xs: "160px", md: "200px" },
              height: { xs: "130px", md: "160px" },
              background: lampVisuals.shadeBackground,
              clipPath: "polygon(25% 0%, 75% 0%, 100% 92%, 0% 92%)",
              borderRadius: "8px 8px 0 0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingTop: "15px",
              boxShadow: lampVisuals.shadeShadow,
              filter: lampVisuals.shadeFilter,
              transition:
                "box-shadow 0.45s ease, filter 0.45s ease, background 0.45s ease",
              overflow: "visible",
              marginBottom: "-10px",
              zIndex: 3,
            }}
          >
            <Box
              sx={{
                position: "absolute",
                bottom: "-8px",
                left: "50%",
                transform: "translateX(-50%)",
                width: { xs: "28px", md: "32px" },
                height: "8px",
                background: lampVisuals.shadeBackground,
                borderRadius: "4px",
                zIndex: 1,
              }}
            />
            <Box
              sx={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Box sx={{ display: "flex", gap: "20px", mb: 1 }}>
                <Box
                  sx={{
                    width: "12px",
                    height: "6px",
                    border: "2px solid #1a1a1a",
                    borderTop: "none",
                    borderRadius: "0 0 12px 12px",
                    backgroundColor: "transparent",
                  }}
                />
                <Box
                  sx={{
                    width: "12px",
                    height: "6px",
                    border: "2px solid #1a1a1a",
                    borderTop: "none",
                    borderRadius: "0 0 12px 12px",
                    backgroundColor: "transparent",
                  }}
                />
              </Box>

              <Box
                sx={{
                  position: "absolute",
                  left: "-25px",
                  top: "15px",
                  width: "14px",
                  height: "14px",
                  backgroundColor: lampVisuals.blushColor,
                  borderRadius: "50%",
                  opacity: lampVisuals.blushOpacity,
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  right: "-25px",
                  top: "15px",
                  width: "14px",
                  height: "14px",
                  backgroundColor: lampVisuals.blushColor,
                  borderRadius: "50%",
                  opacity: lampVisuals.blushOpacity,
                }}
              />

              {isLampBright ? (
                <Box sx={{ position: "relative", mt: 0.5 }}>
                  <Box
                    sx={{
                      width: "50px",
                      height: "35px",
                      border: "2.5px solid #000",
                      borderTop: "none",
                      borderRadius: "0 0 50px 50px",
                      backgroundColor: lampVisuals.mouthInnerColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                    }}
                  >
                    <Box
                      sx={{
                        width: "28px",
                        height: "22px",
                        backgroundColor: lampVisuals.tongueColor,
                        borderRadius: "0 0 28px 28px",
                        mt: "3px",
                      }}
                    />
                    <Box
                      sx={{
                        position: "absolute",
                        top: "8px",
                        left: "12px",
                        width: "8px",
                        height: "6px",
                        backgroundColor: "#FFF",
                        borderRadius: "50%",
                        opacity: 0.8,
                      }}
                    />
                  </Box>
                </Box>
              ) : (
                <Box
                  sx={{
                    width: "35px",
                    height: "4px",
                    backgroundColor: "#1a1a1a",
                    borderRadius: "2px",
                    mt: 1,
                  }}
                />
              )}
            </Box>
          </Box>

          <Box
            sx={{
              width: { xs: "20px", md: "24px" },
              height: { xs: "140px", md: "180px" },
              background: lampVisuals.poleGradient,
              borderRadius: "12px",
              marginTop: "-8px",
              boxShadow: "inset 0 0 12px rgba(0,0,0,0.12)",
              transition: "background 0.45s ease, box-shadow 0.45s ease",
              zIndex: 1,
            }}
          />

          <Box
            sx={{
              position: "relative",
              width: { xs: "80px", md: "100px" },
              height: { xs: "16px", md: "20px" },
              background: lampVisuals.baseGradient,
              borderRadius: "50px",
              boxShadow: lampVisuals.baseShadow,
              transition: "background 0.45s ease, box-shadow 0.45s ease",
            }}
          />

          <Box
            sx={{
              position: "absolute",
              left: { xs: "calc(50% - 25px)", md: "calc(50% - 30px)" },
              top: { xs: "125px", md: "155px" },
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              cursor: "pointer",
              zIndex: 100,
              pointerEvents: "auto",
            }}
            onClick={(e) => {
              e.stopPropagation();
              handlePullThread();
            }}
          >
            <Box
              sx={{
                position: "relative",
                width: "6px",
                height: isPulling ? "72px" : "54px",
                backgroundColor: lampVisuals.threadColor,
                backgroundImage: lampVisuals.threadGradient,
                borderRadius: "999px",
                boxShadow: `${lampVisuals.threadGlow}, 0 3px 6px rgba(0,0,0,0.55)`,
                transition: "all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
                transform: isPulling ? "translateY(15px)" : "translateY(0)",
                animation: isPulling ? "pullThread 0.4s ease-out" : "none",
                overflow: "visible",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: "10%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "2px",
                  height: "80%",
                  borderRadius: "999px",
                  backgroundColor: lampVisuals.threadHighlight,
                  opacity: 0.5,
                  mixBlendMode: "screen",
                },
                "&::after": {
                  content: '""',
                  position: "absolute",
                  bottom: "-14px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background: lampVisuals.threadKnobGradient,
                  boxShadow: lampVisuals.threadKnobShadow,
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                },
              }}
            />
          </Box>
        </Box>
      </Box>
    );
  };

  const FunnyEmojiCharacter = ({ status, isPasswordVisible, isConfirmPasswordVisible }) => {
    const getEmojiAndMessage = () => {
      switch (status) {
        case "success":
          return { emoji: "🎉", message: "Welcome to the team! 🚀", animation: "bounce" };
        case "error":
          return { emoji: "😅", message: "Oops! Something went wrong! 🤷‍♂️", animation: "shake" };
        case "validation":
          return { emoji: "🤔", message: "Please fill all fields, buddy! 😊", animation: "wiggle" };
        case "passwordMismatch":
          return { emoji: "😤", message: "Passwords don't match! Try again! 😅", animation: "shake" };
        default:
          return { emoji: "😊", message: "Ready to create your account! Let's go! 🎊", animation: "float" };
      }
    };

    const { emoji, message, animation } = getEmojiAndMessage();

    return (
      <Box
        sx={{
          position: "absolute",
          bottom: "40%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "200px",
          height: "250px",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            fontSize: "120px",
            animation: `${animation} 1s ease-in-out infinite`,
            marginBottom: "20px",
            cursor: "pointer",
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "scale(1.1)",
            },
          }}
        >
          {emoji}
        </Box>

        {isPasswordVisible && (
          <Box
            sx={{
              fontSize: "40px",
              animation: "peek 0.5s ease-in-out",
              marginBottom: "10px",
            }}
          >
            👀
          </Box>
        )}

        {isConfirmPasswordVisible && (
          <Box
            sx={{
              fontSize: "40px",
              animation: "peek 0.5s ease-in-out",
              marginBottom: "10px",
            }}
          >
            👁️
          </Box>
        )}

        <Box
          sx={{
            backgroundColor: "#fff",
            padding: "15px 20px",
            borderRadius: "20px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
            maxWidth: "300px",
            textAlign: "center",
            position: "relative",
            animation: "fadeIn 0.5s ease",
            "&::after": {
              content: '""',
              position: "absolute",
              bottom: "-10px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "0",
              height: "0",
              borderLeft: "10px solid transparent",
              borderRight: "10px solid transparent",
              borderTop: "10px solid #fff",
            },
          }}
        >
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: "bold",
              color: "#333",
              lineHeight: 1.4,
            }}
          >
            {message}
          </Typography>
        </Box>

        {status === "success" && (
          <>
            <Box
              sx={{
                position: "absolute",
                top: "20px",
                left: "20px",
                fontSize: "30px",
                animation: "float 2s ease-in-out infinite",
              }}
            >
              🎊
            </Box>
            <Box
              sx={{
                position: "absolute",
                top: "30px",
                right: "20px",
                fontSize: "25px",
                animation: "float 2.5s ease-in-out infinite reverse",
              }}
            >
              🎈
            </Box>
            <Box
              sx={{
                position: "absolute",
                bottom: "100px",
                left: "10px",
                fontSize: "20px",
                animation: "float 3s ease-in-out infinite",
              }}
            >
              ✨
            </Box>
          </>
        )}
      </Box>
    );
  };

  const [verificationStep, setVerificationStep] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [isValidating, setIsValidating] = useState({
    email: false,
    username: false,
  });

  const emailTimeoutRef = useRef(null);
  const usernameTimeoutRef = useRef(null);

  const [collegesNames, setCollegesNames] = useState([]);

  const getAllCollegesNames = useCallback(async () => {
    try {
      const response = await CollegeNameAPI.CollegeName().getAllCollegesNames();
      setCollegesNames(response.data);
    } catch (error) {
      console.error("Error fetching colleges:", error);
    }
  }, []);

  useEffect(() => {
    getAllCollegesNames();

    return () => {
      if (emailTimeoutRef.current) {
        clearTimeout(emailTimeoutRef.current);
      }
      if (usernameTimeoutRef.current) {
        clearTimeout(usernameTimeoutRef.current);
      }
      if (lampTimeoutRef.current) {
        clearTimeout(lampTimeoutRef.current);
      }
    };
  }, [getAllCollegesNames]);

  const validateEmailFormat = useCallback((email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }, []);

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
    if (!showPassword) {
      playSound('peek');
    } else {
      playSound('cry');
    }
  };

  const handleClickShowConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
    if (!showConfirmPassword) {
      playSound('peek');
    } else {
      playSound('cry');
    }
  };

  const handleButtonClick = (event) => {
    playSound('click');
    handleSubmit(event);
  };

  const validation = useCallback(() => {
    const errors = {};
    if (formData.name === "") {
      errors.name = "Hey buddy! Please enter your name! 😊";
    }
    if (formData.username === "") {
      errors.username = "Come on! Enter a cool username! 😎";
    }
    if (formData.email === "") {
      errors.email = "Please enter your email, friend! 📧";
    } else if (!validateEmailFormat(formData.email)) {
      errors.email = "That doesn't look like a valid email! 🤔";
    }
    if (formData.password === "") {
      errors.password = "Please enter a password, buddy! 🔒";
    }
    if (formData.confirmPassword === "") {
      errors.confirmPassword = "Please confirm your password! 🔐";
    }
    if (formData.contactNumber === "") {
      errors.contactNumber = "We need your contact number! 📱";
    } else if (!/^\d{10}$/.test(formData.contactNumber)) {
      errors.contactNumber = "Enter valid number";
    }
    if (!formData.collegeName || formData.collegeName === "") {
      errors.collegeName = "Please select your college! 🎓";
    }
    if (!formData.branchName || formData.branchName === "") {
      errors.branchName = "Please select your branch! 📚";
    }
    return errors;
  }, [formData, validateEmailFormat]);

  const checkEmailExists = useCallback(
    async (email) => {
      if (!email || email.length < 3) {
        setErrors((prev) => ({ ...prev, email: "" }));
        return;
      }

      if (!validateEmailFormat(email)) {
        setErrors((prev) => ({ ...prev, email: "Enter valid email" }));
        return;
      }

      setIsValidating((prev) => ({ ...prev, email: true }));

      try {
        const response = await SignUpAPI.SignUp().checkEmailExists(email);
        setErrors((prev) => ({
          ...prev,
          email: response.data.exists ? "Email already exists" : "",
        }));
      } catch (error) {
        console.error("Error checking email:", error);
        setErrors((prev) => ({
          ...prev,
          email: "Error checking email availability",
        }));
      } finally {
        setIsValidating((prev) => ({ ...prev, email: false }));
      }
    },
    [validateEmailFormat]
  );

  const checkUsernameExists = useCallback(async (username) => {
    if (!username || username.length < 3) {
      setErrors((prev) => ({ ...prev, username: "" }));
      return;
    }

    setIsValidating((prev) => ({ ...prev, username: true }));

    try {
      const response = await SignUpAPI.SignUp().checkUsernameExists(username);
      setErrors((prev) => ({
        ...prev,
        username: response.data.exists ? "Username already exists" : "",
      }));
    } catch (error) {
      console.error("Error checking username:", error);
      setErrors((prev) => ({
        ...prev,
        username: "Error checking username availability",
      }));
    } finally {
      setIsValidating((prev) => ({ ...prev, username: false }));
    }
  }, []);

  const debouncedCheckEmail = useCallback(
    (email) => {
      if (emailTimeoutRef.current) {
        clearTimeout(emailTimeoutRef.current);
      }
      emailTimeoutRef.current = setTimeout(() => {
        checkEmailExists(email);
      }, 500);
    },
    [checkEmailExists]
  );

  const debouncedCheckUsername = useCallback(
    (username) => {
      if (usernameTimeoutRef.current) {
        clearTimeout(usernameTimeoutRef.current);
      }
      usernameTimeoutRef.current = setTimeout(() => {
        checkUsernameExists(username);
      }, 500);
    },
    [checkUsernameExists]
  );
  const [branchesNames, setBranchesNames] = useState([]);

  const handleFieldChange = useCallback(
    (fieldName, value) => {
      setFormData((prevData) => ({
        ...prevData,
        [fieldName]: value,
      }));

      if (fieldName === "collegeName") {
        if (value !== null && value !== undefined) {
          setFormData((prevData) => ({
            ...prevData,
            [fieldName]: value.college_id,
          }));

          const fetchBranches = async () => {
            try {
              const response =
                await BranchNameAPI.BranchName().getAllBranchNames(
                  value.college_id
                );
              setBranchesNames(response.data);
            } catch (error) {
              console.error("Error fetching branches:", error);
              setBranchesNames([]);
            }
          };
          fetchBranches();

          setErrors((prevErrors) => ({
            ...prevErrors,
            [fieldName]: "",
          }));
        } else {
          setFormData((prevData) => ({
            ...prevData,
            [fieldName]: "",
          }));
          setBranchesNames([]);
          setFormData((prevData) => ({
            ...prevData,
            branchName: "",
          }));
          setErrors((prevErrors) => ({
            ...prevErrors,
            [fieldName]: "",
          }));
        }
      }
      else if (fieldName === "branchName") {
        if (value !== null && value !== undefined) {
          setFormData((prevData) => ({
            ...prevData,
            [fieldName]: value.branch_id,
          }));
          setErrors((prevErrors) => ({
            ...prevErrors,
            [fieldName]: "",
          }));
        } else {
          setFormData((prevData) => ({
            ...prevData,
            [fieldName]: "",
          }));
          setErrors((prevErrors) => ({
            ...prevErrors,
            [fieldName]: "",
          }));
        }
      }
      else if (fieldName === "email") {
        if (value && !validateEmailFormat(value)) {
          setErrors((prevErrors) => ({
            ...prevErrors,
            [fieldName]: "Enter valid email",
          }));
        } else {
          setErrors((prevErrors) => ({
            ...prevErrors,
            [fieldName]: "",
          }));
        }
        debouncedCheckEmail(value);
      } else if (fieldName === "contactNumber") {
        const sanitizedValue = value.replace(/\D/g, "").slice(0, 10);
        setFormData((prevData) => ({
          ...prevData,
          [fieldName]: sanitizedValue,
        }));

        setErrors((prevErrors) => ({
          ...prevErrors,
          [fieldName]:
            sanitizedValue.length === 0 || sanitizedValue.length === 10
              ? ""
              : "Enter valid number",
        }));
      } else {
        setErrors((prevErrors) => ({
          ...prevErrors,
          [fieldName]: "",
        }));

        if (fieldName === "username") {
          debouncedCheckUsername(value);
        }
      }
    },
    [debouncedCheckEmail, debouncedCheckUsername, validateEmailFormat]
  );

  const sendVerificationCode = useCallback(async () => {
    setIsLoading(true);
    setVerificationError("");

    try {
      const response =
        await EmailVerificationAPI.EmailVerification().SendVerificationCode({
          email: formData.email,
          name: formData.name,
        });
      console.log(response);
      if (response.data.success) {
        setVerificationSent(true);
        setVerificationStep(true);
        startResendCooldown();
      } else {
        setVerificationError(
          response.data.message || "Failed to send verification code"
        );
      }
    } catch (error) {
      console.error("Error sending verification code:", error);
      setVerificationError(
        "Failed to send verification code. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [formData.email, formData.name]);

  const verifyCodeAndCreateAccount = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setVerificationError("Please enter a valid 6-digit verification code");
      return;
    }

    setIsLoading(true);
    setVerificationError("");

    try {
      const newRecord = {
        name: formData.name,
        email: formData.email,
        username: formData.username,
        password: formData.password,
        contact_number: formData.contactNumber,
        usn_number: formData.usnNumber || null,
        verificationCode: verificationCode,
        user_type_id: 3,
        college_id: formData.collegeName,
        branch_id: formData.branchName,
      };

      const response = await SignUpAPI.SignUp().CreateUsers(newRecord);

      if (response.data.success) {
        setSignupStatus("success");
        playSound('success');
        localStorage.setItem("Navigation_state", true);
        Swal.fire({
          title: "🎉 Welcome to Connect2Brain! 🎉",
          html: `
            <div style="text-align: center;">
              <div style="font-size: 60px; margin-bottom: 20px;">🎊</div>
              <p style="font-size: 18px; margin-bottom: 10px;">Hey there, <strong>${formData.name}</strong>! 👋</p>
              <p style="font-size: 16px; color: #666;">Your account is ready! Let's have some fun! 🚀</p>
            </div>
          `,
          icon: "success",
          confirmButtonText: "Let's Go! 🎊",
          confirmButtonColor: "#4CAF50",
          timer: 3000,
          timerProgressBar: true,
        }).then(() => {
          navigate("/");
        });
      } else {
        setSignupStatus("error");
        playSound('error');
        setVerificationError(response.data.message || "Verification failed");
      }
    } catch (error) {
      console.error("Error creating account:", error);
      setVerificationError(
        "Verification failed. Please check your code and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resendVerificationCode = async () => {
    if (resendCooldown > 0) return;

    setIsLoading(true);
    setVerificationError("");

    try {
      const response =
        await EmailVerificationAPI.EmailVerification().ResendVerificationCode({
          email: formData.email,
        });
      console.log(response);
      if (response.data.success) {
        setVerificationError("");
        startResendCooldown();
      } else {
        setVerificationError(
          response.data.message || "Failed to resend verification code"
        );
      }
    } catch (error) {
      console.error("Error resending verification code:", error);
      setVerificationError(
        "Failed to resend verification code. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const startResendCooldown = useCallback(() => {
    setResendCooldown(60);
    const timer = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validation();
    setErrors(validationErrors);
    const hasErrors = Object.values(validationErrors).some(
      (error) => error !== null && error !== "" && error !== undefined
    );

    if (hasErrors) {
      setSignupStatus("validation");
      playSound('error');
      
      setTimeout(() => {
        setSignupStatus("idle");
      }, 3000);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setSignupStatus("passwordMismatch");
      playSound('wrong');
      setErrors((prev) => ({
        ...prev,
        confirmPassword: "Oops! Passwords don't match! Try again! 😅",
      }));
      
      setTimeout(() => {
        setSignupStatus("idle");
      }, 3000);
      return;
    }

      try {
        const [emailCheck, usernameCheck] = await Promise.all([
          SignUpAPI.SignUp().checkEmailExists(formData.email),
          SignUpAPI.SignUp().checkUsernameExists(formData.username),
        ]);

        let hasValidationErrors = false;

        if (emailCheck.data.exists) {
          setErrors((prev) => ({
            ...prev,
            email: "Email already exists",
          }));
          hasValidationErrors = true;
        }

        if (usernameCheck.data.exists) {
          setErrors((prev) => ({
            ...prev,
            username: "Username already exists",
          }));
          hasValidationErrors = true;
        }

        if (hasValidationErrors) {
          return;
        }

        await sendVerificationCode();
      } catch (error) {
        console.error("Error checking email/username:", error);
        setVerificationError(
          "Error validating email/username. Please try again."
        );
      }
  };
  return (
    <ThemeProvider theme={defaultTheme}>
      <style>
        {`
          @keyframes glow {
            0% { 
              opacity: 0.6;
            }
            100% { 
              opacity: 0.9;
            }
          }
          
          @keyframes lightBeam {
            0% { 
              opacity: 0.5;
            }
            100% { 
              opacity: 0.8;
            }
          }
          
          @keyframes pullThread {
            0% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(30px);
            }
            100% {
              transform: translateY(0);
            }
          }
          
          @keyframes slideIn {
            0% {
              opacity: 0;
              transform: translateX(100px);
            }
            100% {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `}
      </style>
      <CssBaseline />
      <Grid container sx={{ height: "100vh", position: "relative", overflow: "hidden", backgroundColor: "#000000" }}>
        <Grid
          size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
          sx={{
            backgroundColor: "#000000",
            position: "fixed",
            top: 0,
            left: 0,
            height: "100vh",
            width: {
              xs: "100%",
              sm: "100%",
              md: "50%",
              lg: "50%",
              xl: "50%",
            },
            zIndex: 1,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <InteractiveLamp />
        </Grid>

        {isLampBright && (
          <Grid
            size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
            component={Paper}
            elevation={0}
            square
            sx={{
              backgroundColor: "#000000",
              position: "fixed",
              top: 0,
              right: 0,
              height: "100vh",
              width: {
                xs: "100%",
                sm: "100%",
                md: "50%",
                lg: "50%",
                xl: "50%",
              },
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              animation: "slideIn 0.5s ease-out",
            }}
          >
            <Container component="main" maxWidth="sm">
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: "100%",
                  maxWidth: { xs: "90%", sm: "550px", md: "600px" },
                  mx: "auto",
                  backgroundColor: "#2a2a2a",
                  borderRadius: "16px",
                  padding: { xs: "35px", sm: "45px", md: "50px" },
                  border: "3px solid #BA68C8",
                  boxShadow: "0 0 20px rgba(186, 104, 200, 0.5)",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  "&::-webkit-scrollbar": {
                    width: "6px",
                  },
                  "&::-webkit-scrollbar-track": {
                    background: "#1a1a1a",
                    borderRadius: "3px",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    background: "linear-gradient(135deg, #9C27B0 0%, #BA68C8 50%, #EC008C 100%)",
                    borderRadius: "3px",
                  },
                  "&::-webkit-scrollbar-thumb:hover": {
                    background: "linear-gradient(135deg, #7B1FA2 0%, #9C27B0 50%, #D81B60 100%)",
                  },
                  }}
                >
                  <Box
                  component="img"
                  src={c2fLogo}
                  alt="Connect2Future logo"
                  sx={{
                    width: { xs: "150px", sm: "170px", md: "190px" },
                    mb: 2,
                    animation: "slideIn 0.5s ease-out",
                    filter: "drop-shadow(0 0 18px rgba(236, 0, 140, 0.35))",
                    }}
                  />

                  <Typography
                  component="h2"
                  variant="h6"
                  sx={{
                    fontWeight: "normal",
                    mb: 3,
                    color: "#AAA",
                    textAlign: "center",
                    fontSize: { xs: "14px", md: "16px" },
                  }}
                >
                    {verificationStep ? "Verify Your Email" : "Create Your Account"}
                  </Typography>

                  <Box
                  sx={{
                    width: "100%",
                  }}
                >
                  {verificationError && (
                    <Alert 
                      severity="error" 
                      sx={{ 
                        mt: 1, 
                        mb: 2,
                        width: "100%",
                        backgroundColor: "#3a1a1a",
                        color: "#ff6b6b",
                        "& .MuiAlert-icon": {
                          color: "#ff6b6b",
                        },
                      }}
                    >
                      {verificationError}
                    </Alert>
                  )}

                  {verificationSent && !verificationStep && (
                    <Alert 
                      severity="success" 
                      sx={{ 
                        mt: 1, 
                        mb: 2,
                        width: "100%",
                        backgroundColor: "#2a1a3a",
                        color: "#BA68C8",
                        "& .MuiAlert-icon": {
                          color: "#BA68C8",
                        },
                      }}
                    >
                      Verification code sent to {formData.email}
                    </Alert>
                  )}

                  <Box
                    component="form"
                    noValidate
                    sx={{ mt: 2 }}
                    onSubmit={
                      verificationStep
                        ? (e) => {
                            e.preventDefault();
                            verifyCodeAndCreateAccount();
                          }
                        : handleSubmit
                    }
                  >
                    {!verificationStep ? (
                      <>
                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            Name
                          </Typography>
                          <TextField
                            required
                            fullWidth
                            value={formData.name}
                            onChange={(e) =>
                              handleFieldChange(
                                "name",
                                e.target.value.toUpperCase()
                              )
                            }
                            placeholder="Enter your name"
                            sx={textFieldStyle}
                            name="name"
                            autoComplete="name"
                            error={!!errors.name}
                            helperText={errors.name}
                          />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            USN Number 
                          </Typography>
                          <TextField
                            fullWidth
                            value={formData.usnNumber}
                            onChange={(e) =>
                              handleFieldChange("usnNumber", e.target.value.toUpperCase())
                            }
                            placeholder="Enter your USN number"
                            sx={textFieldStyle}
                            name="usnNumber"
                            autoComplete="off"
                            error={!!errors.usnNumber}
                            helperText={errors.usnNumber}
                          />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            Email
                          </Typography>
                          <TextField
                            required
                            fullWidth
                            value={formData.email}
                            onChange={(e) =>
                              handleFieldChange("email", e.target.value)
                            }
                            placeholder="Enter your email"
                            sx={textFieldStyle}
                            name="email"
                            type="email"
                            autoComplete="email"
                            error={!!errors.email}
                            helperText={
                              errors.email ||
                              (isValidating.email
                                ? "Checking availability..."
                                : "")
                            }
                            InputProps={{
                              endAdornment: isValidating.email ? (
                                <CircularProgress size={20} sx={{ color: "#BA68C8" }} />
                              ) : null,
                            }}
                          />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            Username
                          </Typography>
                          <TextField
                            required
                            fullWidth
                            value={formData.username}
                            onChange={(e) =>
                              handleFieldChange("username", e.target.value)
                            }
                            placeholder="Enter your username"
                            sx={textFieldStyle}
                            name="username"
                            autoComplete="username"
                            error={!!errors.username}
                            helperText={
                              errors.username ||
                              (isValidating.username
                                ? "Checking availability..."
                                : "")
                            }
                            InputProps={{
                              endAdornment: isValidating.username ? (
                                <CircularProgress size={20} sx={{ color: "#BA68C8" }} />
                              ) : null,
                            }}
                          />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            Password
                          </Typography>
                          <TextField
                            required
                            fullWidth
                            value={formData.password}
                            onChange={(e) =>
                              handleFieldChange("password", e.target.value)
                            }
                            placeholder="Enter your password"
                            type={showPassword ? "text" : "password"}
                            sx={textFieldStyle}
                            name="password"
                            autoComplete="new-password"
                            error={!!errors.password}
                            helperText={errors.password}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    aria-label="toggle password visibility"
                                    onClick={handleClickShowPassword}
                                    edge="end"
                                    sx={{ color: "#FFF" }}
                                  >
                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            }}
                          />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            Confirm Password
                          </Typography>
                          <TextField
                            required
                            fullWidth
                            value={formData.confirmPassword}
                            onChange={(e) =>
                              handleFieldChange("confirmPassword", e.target.value)
                            }
                            placeholder="Confirm your password"
                            type={showConfirmPassword ? "text" : "password"}
                            sx={textFieldStyle}
                            name="confirmPassword"
                            autoComplete="new-password"
                            error={!!errors.confirmPassword}
                            helperText={errors.confirmPassword}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    aria-label="toggle confirm password visibility"
                                    onClick={handleClickShowConfirmPassword}
                                    edge="end"
                                    sx={{ color: "#FFF" }}
                                  >
                                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            }}
                          />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            Contact Number
                          </Typography>
                          <TextField
                            required
                            fullWidth
                            value={formData.contactNumber}
                            onChange={(e) =>
                              handleFieldChange("contactNumber", e.target.value)
                            }
                            placeholder="Enter 10-digit phone number"
                            type="tel"
                            sx={textFieldStyle}
                            name="contactNumber"
                            autoComplete="tel"
                            inputProps={{
                              pattern: "[0-9]*",
                              inputMode: "numeric",
                            }}
                            error={!!errors.contactNumber}
                            helperText={errors.contactNumber}
                          />
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            College Name
                          </Typography>
                          <Autocomplete
                            autoHighlight
                            options={collegesNames}
                            getOptionLabel={(option) =>
                              option.college_name || option
                            }
                            value={
                              collegesNames.find(
                                (option) =>
                                  option.college_id === formData.collegeName
                              ) || null
                            }
                            onChange={(e, value) =>
                              handleFieldChange("collegeName", value)
                            }
                            sx={textFieldStyle}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                placeholder="Select your college"
                                required
                                error={!!errors.collegeName}
                                helperText={errors.collegeName}
                              />
                            )}
                          />
                        </Box>
                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            Branch Name
                          </Typography>
                          <Autocomplete
                            autoHighlight
                            options={branchesNames}
                            getOptionLabel={(option) =>
                              option.branch_name || option
                            }
                            value={
                              branchesNames?.find(
                                (option) =>
                                  option.branch_id === formData.branchName
                              ) || null
                            }
                            onChange={(e, value) =>
                              handleFieldChange("branchName", value)
                            }
                            sx={textFieldStyle}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                placeholder="Select your branch"
                                required
                                error={!!errors.branchName}
                                helperText={errors.branchName}
                              />
                            )}
                          />
                        </Box>

                        <Button
                          type="submit"
                          fullWidth
                          variant="contained"
                          sx={{ 
                            mt: 2, 
                            mb: 2,
                            py: 1.5,
                            fontSize: "16px",
                            fontWeight: "bold",
                            background: "linear-gradient(135deg, #9C27B0 0%, #BA68C8 50%, #EC008C 100%)",
                            color: "#FFF",
                            borderRadius: "8px",
                            textTransform: "none",
                            "&:hover": {
                              background: "linear-gradient(135deg, #7B1FA2 0%, #9C27B0 50%, #D81B60 100%)",
                              boxShadow: "0 0 15px rgba(156, 39, 176, 0.6)",
                            },
                          }}
                          disabled={isLoading}
                          onClick={handleButtonClick}
                        >
                          {isLoading ? (
                            <CircularProgress size={24} sx={{ color: "#000" }} />
                          ) : (
                            "Send Verification Code"
                          )}
                        </Button>
                      </>
                    ) : (
                      <>
                        <Typography
                          variant="body1"
                          sx={{ 
                            mb: 3, 
                            textAlign: "center",
                            color: "#AAA",
                          }}
                        >
                          We've sent a 6-digit verification code to{" "}
                          <strong style={{ color: "#BA68C8" }}>{formData.email}</strong>
                        </Typography>

                        <Box sx={{ mb: 2 }}>
                          <Typography
                            sx={{
                              color: "#FFF",
                              mb: 1,
                              fontSize: "14px",
                              fontWeight: 500,
                            }}
                          >
                            Verification Code
                          </Typography>
                          <TextField
                            required
                            fullWidth
                            value={verificationCode}
                            onChange={(e) => {
                              const value = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6);
                              setVerificationCode(value);
                              setVerificationError("");
                            }}
                            placeholder="Enter 6-digit code"
                            type="text"
                            sx={textFieldStyle}
                            name="verificationCode"
                            inputProps={{
                              maxLength: 6,
                              pattern: "[0-9]*",
                              inputMode: "numeric",
                            }}
                            error={!!verificationError}
                            helperText={verificationError}
                          />
                        </Box>

                        <Button
                          type="submit"
                          fullWidth
                          variant="contained"
                          sx={{ 
                            mt: 2, 
                            mb: 2,
                            py: 1.5,
                            background: "linear-gradient(135deg, #9C27B0 0%, #BA68C8 50%, #EC008C 100%)",
                            color: "#FFF",
                            fontWeight: "bold",
                            fontSize: "16px",
                            borderRadius: "8px",
                            textTransform: "none",
                            "&:hover": {
                              background: "linear-gradient(135deg, #7B1FA2 0%, #9C27B0 50%, #D81B60 100%)",
                              boxShadow: "0 0 15px rgba(156, 39, 176, 0.6)",
                            },
                          }}
                          disabled={isLoading || verificationCode.length !== 6}
                        >
                          {isLoading ? (
                            <CircularProgress size={24} sx={{ color: "#000" }} />
                          ) : (
                            "Verify & Create Account"
                          )}
                        </Button>

                        <Button
                          fullWidth
                          variant="outlined"
                          sx={{ 
                            mb: 1,
                            py: 1.5,
                            borderColor: "#BA68C8",
                            color: "#BA68C8",
                            "&:hover": {
                              borderColor: "#EC008C",
                              backgroundColor: "rgba(186, 104, 200, 0.1)",
                            },
                          }}
                          onClick={resendVerificationCode}
                          disabled={isLoading || resendCooldown > 0}
                        >
                          {resendCooldown > 0
                            ? `Resend in ${resendCooldown}s`
                            : "Resend Code"}
                        </Button>

                        <Button
                          fullWidth
                          variant="text"
                          sx={{
                            mb: 2,
                            color: "#AAA",
                            "&:hover": {
                              color: "#BA68C8",
                              backgroundColor: "rgba(186, 104, 200, 0.1)",
                            },
                          }}
                          onClick={() => {
                            setVerificationStep(false);
                            setVerificationCode("");
                            setVerificationError("");
                            setVerificationSent(false);
                          }}
                        >
                          Back to Sign Up
                        </Button>
                      </>
                    )}
                  </Box>
                </Box>

                <Typography
                  variant="body2"
                  sx={{
                    textAlign: "center",
                    mt: 3,
                    color: "#AAA",
                    fontSize: "14px",
                  }}
                >
                  Already have an account?{" "}
                  <Typography
                    component="span"
                    variant="body2"
                    sx={{
                      background: "linear-gradient(135deg, #9C27B0 0%, #BA68C8 50%, #EC008C 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                      textDecoration: "underline",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: "14px",
                      "&:hover": {
                        color: "#EC008C",
                        textShadow: "0 0 8px rgba(186, 104, 200, 0.8)",
                      },
                      transition: "all 0.3s ease",
                    }}
                    onClick={() => navigate("/")}
                  >
                    Log In
                  </Typography>
                </Typography>
              </Box>
            </Container>
        </Grid>
        )}
      </Grid>
    </ThemeProvider>
  );
}
