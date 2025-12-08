import * as React from "react";
import { styled, useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import List from "@mui/material/List";
import CssBaseline from "@mui/material/CssBaseline";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import PersonIcon from "@mui/icons-material/Person";
import LockResetIcon from "@mui/icons-material/LockReset";
import LogoutIcon from "@mui/icons-material/Logout";
import QuizIcon from "@mui/icons-material/Quiz";
import MenuIcon from "@mui/icons-material/Menu";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import AddBoxIcon from "@mui/icons-material/AddBox";
import LinkIcon from "@mui/icons-material/Link";
import AssessmentIcon from "@mui/icons-material/Assessment";
import Tooltip from "@mui/material/Tooltip";
import Swal from "sweetalert2";

import { Outlet, useNavigate, useLocation } from "react-router";
import { useAutoLogout } from "../hooks/useAutoLogout";
import useMediaQuery from "@mui/material/useMediaQuery";
import { SignUpAPI } from "./Api";

const drawerWidth = 150;

const adminMenu = [
  {
    id: "linkcourse",
    title: "Link Course",
    path: "/Connect2brain/LinkCourse",
    icon: <LinkIcon />,
  },
  {
    id: "addcollege",
    title: "Add College",
    path: "/Connect2brain/AddCollege",
    icon: <AddBoxIcon />,
  },
  {
    id: "addbranch",
    title: "Add Branch",
    path: "/Connect2brain/AddBranch",
    icon: <AddBoxIcon />,
  },
  {
    id: "studentpage",
    title: "Student Page",
    path: "/Connect2brain/StudentPage",
    icon: <PersonIcon />,
  },
];

const teacherMenu = [
  {
    id: "addquiz",
    title: "Add Quiz",
    path: "/Connect2brain/AddQuiz",
    icon: <AddBoxIcon />,
  },
  {
    id: "studentresults",
    title: "Student Results",
    path: "/Connect2brain/StudentResults",
    icon: <LeaderboardIcon />,
  },
];

const studentMenu = [
  {
    id: "quiz",
    title: "Quiz",
    path: "/Connect2brain/Quiz",
    icon: <QuizIcon />,
  },
  {
    id: "result",
    title: "Result",
    path: "/Connect2brain/Result",
    icon: <AssessmentIcon />,
  },
];

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(2, 2),
  minHeight: "64px",
}));

const DrawerContent = styled(Box)(({ theme }) => ({
  height: "100%",
  display: "flex",
  flexDirection: "column",
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  [theme.breakpoints.down("md")]: {
    "& .MuiDrawer-paper": {
      borderRadius: 0,
    },
  },
  "& .MuiDrawer-paper": {
    border: "none",
    borderRadius: "0 64px 64px 0",
    background: "linear-gradient(180deg, #E8D5F2 0%, #F5D7CC 45%, #FFE5B4 100%)",
    boxShadow: "2px 0 10px rgba(0, 0, 0, 0.1)",
    overflowX: "hidden",
    borderTopRightRadius: "64px",
    borderBottomRightRadius: "64px",
  },
  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": {
      ...openedMixin(theme),
      borderRadius: "0 64px 64px 0",
      [theme.breakpoints.down("md")]: {
        borderRadius: 0,
      },
    },
  }),
  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": {
      ...closedMixin(theme),
      borderRadius: "0 64px 64px 0",
      [theme.breakpoints.down("md")]: {
        borderRadius: 0,
      },
    },
  }),
}));

export default function MiniDrawer() {
  const navigate = useNavigate();
  const theme = useTheme();
  const location = useLocation();
  const isBelowMd = useMediaQuery(theme.breakpoints.down("md"));
  const open = !isBelowMd;
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState("");

  React.useEffect(() => {
    const path = location.pathname;
    if (path === "/Connect2brain" || path === "/Connect2brain/") {
      setSelectedItem("home");
    } else if (path.includes("AddQuiz")) {
      setSelectedItem("addquiz");
    } else if (path.includes("StudentResults")) {
      setSelectedItem("studentresults");
    } else if (path.includes("Quiz")) {
      setSelectedItem("quiz");
    } else if (path.includes("Result")) {
      setSelectedItem("result");
    } else if (path.includes("LinkCourse")) {
      setSelectedItem("linkcourse");
    } else if (path.includes("StudentPage")) {
      setSelectedItem("studentpage");
    }
  }, [location.pathname]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  useAutoLogout();

  const forceRelogin = React.useCallback(() => {
    Swal.fire({
      title: "Session expired",
      text: "Your session is invalid or has expired. Please log in again.",
      icon: "warning",
      confirmButtonText: "Go to Login",
      allowOutsideClick: false,
      allowEscapeKey: false,
    }).then(() => {
      localStorage.removeItem("Navigation_state");
      localStorage.removeItem("name");
      localStorage.removeItem("user_type_id");
      localStorage.removeItem("users_id");
      localStorage.removeItem("college_id");
      localStorage.removeItem("branch_id");
      localStorage.removeItem("email");
      localStorage.removeItem("username");
      localStorage.removeItem("user_type");
      navigate("/");
    });
  }, [navigate]);

  const storedUserType = localStorage.getItem("user_type_id");
  const userTypeId =
    storedUserType !== null && !Number.isNaN(parseInt(storedUserType, 10))
      ? parseInt(storedUserType, 10)
      : null;

  React.useEffect(() => {
    if (userTypeId === null) {
      forceRelogin();
    }
  }, [userTypeId, forceRelogin]);

  const getMenuItems = () => {
    switch (userTypeId) {
      case 1:
        return adminMenu;
      case 2:
        return teacherMenu;
      case 3:
        return studentMenu;
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  const [profileModalOpen, setProfileModalOpen] = React.useState(false);
  const [changePasswordModalOpen, setChangePasswordModalOpen] =
    React.useState(false);
  const [profileData, setProfileData] = React.useState(null);
  const [profileLoading, setProfileLoading] = React.useState(false);
  const [profileError, setProfileError] = React.useState("");

  const fetchUserProfile = React.useCallback(async () => {
    const storedUserId = localStorage.getItem("users_id");
    if (!storedUserId) {
      setProfileError("User ID not found");
      setProfileData(null);
      return;
    }

    setProfileLoading(true);
    setProfileError("");

    try {
      const response = await SignUpAPI.SignUp().getUsersByID(storedUserId);
      console.log(response);

      const rawData = response?.data;
      const payload =
        rawData && typeof rawData === "object" && "data" in rawData
          ? rawData.data
          : rawData;
      const userInfo = Array.isArray(payload) ? payload[0] : payload;
      setProfileData(userInfo || null);
    } catch (error) {
      console.error("Error fetching profile information:", error);
      setProfileError("Failed to load profile information");
      setProfileData(null);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const profileFields = React.useMemo(() => {
    if (!profileData) {
      const userTypeId = parseInt(localStorage.getItem("user_type_id")) || 0;
      if (userTypeId === 1) {
        return [
          {
            label: "Administrator",
            value: "Administrator",
          },
        ];
      }
      return [];
    }

    if (Number(profileData.user_type_id) === 1) {
      return [
        {
          label: "Administrator",
          value: "Connect2Future Admin",
        },
      ];
    }

    const fields = [
      { label: "Name", value: profileData.name },
      { label: "Email", value: profileData.email },
      { label: "Contact Number", value: profileData.contact_number },
    ];

    if (Number(profileData.user_type_id) === 3) {
      fields.push({ label: "USN Number", value: profileData.usn_number });
    }

    fields.push(
      { label: "College Name", value: profileData.college_name },
      { label: "Branch Name", value: profileData.branch_name },
      {
        label: "User Type",
        value: profileData.user_types || profileData.user_type,
      }
    );

    return fields;
  }, [profileData]);

  const handleLogout = () => {
    Swal.fire({
      title: "See you soon!",
      html: `<div style="font-size: 16px;">
              <strong>${localStorage.getItem("name") || "Friend"}</strong>, thanks for visiting Connect2Brain.<br/>
              Hope to see you again! 💜
            </div>`,
      icon: "success",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      background: "#1f1f1f",
      color: "#fef5ff",
      allowOutsideClick: false,
      allowEscapeKey: false,
      showClass: {
        popup: "animate__animated animate__fadeInDown",
      },
      hideClass: {
        popup: "animate__animated animate__fadeOutUp",
      },
    }).then(() => {
      localStorage.removeItem("Navigation_state");
      localStorage.removeItem("name");
      localStorage.removeItem("user_type_id");
      localStorage.removeItem("users_id");
      localStorage.removeItem("college_id");
      localStorage.removeItem("branch_id");
      localStorage.removeItem("email");
      localStorage.removeItem("username");
      localStorage.removeItem("user_type");
      navigate("/");
    });
  };

  const handleProfile = () => {
    setProfileModalOpen(true);
    fetchUserProfile();
  };

  const handleChangePassword = () => {
    setChangePasswordModalOpen(true);
  };


  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        background: "linear-gradient(180deg, #E8D5F2 0%, #F5D7CC 50%, #FFE5B4 100%)",
      }}
    >
      <CssBaseline />
      <AppBar
        position="fixed"
        open={open}
        sx={{
          background: "transparent",
          boxShadow: "none",
          color: "#000",
        }}
      >
        <Toolbar
          sx={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: { xs: 1, sm: 2, md: 3 },
          }}
        >
          <IconButton
            aria-label="open drawer"
            onClick={handleDrawerToggle}
            sx={{
              display: { xs: "inline-flex", md: "none" },
              mr: 1,
              color: "#fff",
              backgroundColor: "rgba(236, 0, 140, 0.35)",
              "&:hover": {
                backgroundColor: "rgba(236, 0, 140, 0.55)",
              },
              borderRadius: "12px",
            }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="body1"
            component="div"
            sx={{
              color: "#fff",
              fontSize: { xs: "0.85rem", md: "1rem" },
              fontWeight: 600,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
            }}
          >
            Welcome back, {localStorage.getItem("name") || "User"}
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 1, sm: 1.5 },
            }}
          >
            <Tooltip title="Profile" arrow>
              <IconButton
                onClick={handleProfile}
                sx={{
                  color: "#fff",
                  backgroundColor: "rgba(156, 39, 176, 0.35)",
                  "&:hover": { backgroundColor: "rgba(156, 39, 176, 0.55)" },
                  borderRadius: "12px",
                }}
              >
                <PersonIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Change Password" arrow>
              <IconButton
                onClick={handleChangePassword}
                sx={{
                  color: "#fff",
                  backgroundColor: "rgba(252, 103, 103, 0.35)",
                  "&:hover": { backgroundColor: "rgba(252, 103, 103, 0.55)" },
                  borderRadius: "12px",
                }}
              >
                <LockResetIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Logout" arrow>
              <IconButton
                onClick={handleLogout}
                sx={{
                  color: "#fff",
                  backgroundColor: "rgba(211, 47, 47, 0.35)",
                  "&:hover": { backgroundColor: "rgba(211, 47, 47, 0.55)" },
                  borderRadius: "12px",
                }}
              >
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        open={open}
        sx={{
          display: { xs: "none", md: "block" },
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                color: "#000",
                fontFamily: "Arial, sans-serif",
                letterSpacing: "-0.3px",
                fontSize: "1.05rem",
                alignSelf: "flex-start",
                pl: 0,
                fontSize: "1.05rem",
                alignSelf: "flex-start",
                pl: 0,
              }}
            >
              Connect2Brain
            </Typography>
          </DrawerHeader>

          <List sx={{ flex: 1, px: 2, pt: 1 }}>
            {menuItems.map((item) => (
              <ListItemButton
                key={item.id}
                selected={selectedItem === item.id}
                onClick={() => {
                  setSelectedItem(item.id);
                  navigate(item.path);
                }}
                sx={{
                  minHeight: 90,
                  mb: 1,
                  borderRadius: "14px",
                  color: "#000",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  gap: 0.5,
                  "&:hover": {
                    backgroundColor: "rgba(184, 148, 214, 0.3)",
                  },
                  "&.Mui-selected": {
                    backgroundColor: "rgba(184, 148, 214, 0.55)",
                    borderTop: "4px solid #9C27B0",
                    "&:hover": {
                      backgroundColor: "rgba(184, 148, 214, 0.65)",
                    },
                    "& .MuiListItemIcon-root": {
                      color: "#9C27B0",
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    color: selectedItem === item.id ? "#9C27B0" : "#6A1B9A",
                    display: "flex",
                    justifyContent: "center",
                    "& .MuiSvgIcon-root": {
                      fontSize: 26,
                    },
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: "13px",
                    fontWeight: selectedItem === item.id ? 600 : 500,
                    textAlign: "center",
                    textTransform: "capitalize",
                  }}
                />
              </ListItemButton>
            ))}
          </List>
        </DrawerContent>
      </Drawer>

      <MuiDrawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            border: "none",
            background: "linear-gradient(180deg, #E8D5F2 0%, #F5D7CC 45%, #FFE5B4 100%)",
            boxShadow: "2px 0 10px rgba(0, 0, 0, 0.1)",
            borderTopRightRadius: "24px",
            borderBottomRightRadius: "24px",
          },
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                color: "#000",
                fontFamily: "Arial, sans-serif",
                letterSpacing: "-0.3px",
                fontSize: "0.95rem",
                alignSelf: "flex-start",
                pl: 1,
              }}
            >
              Connect2Brain
            </Typography>
          </DrawerHeader>

          <List sx={{ flex: 1, px: 2, pt: 1 }}>
            {menuItems.map((item) => (
              <ListItemButton
                key={item.id}
                selected={selectedItem === item.id}
                onClick={() => {
                  setSelectedItem(item.id);
                  navigate(item.path);
                  handleDrawerToggle();
                }}
                sx={{
                  minHeight: 76,
                  mb: 0.5,
                  borderRadius: "12px",
                  color: "#000",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 0.5,
                  textAlign: "center",
                  "&:hover": {
                    backgroundColor: "rgba(184, 148, 214, 0.3)",
                  },
                  "&.Mui-selected": {
                    backgroundColor: "rgba(184, 148, 214, 0.5)",
                    borderTop: "4px solid #9C27B0",
                    "&:hover": {
                      backgroundColor: "rgba(184, 148, 214, 0.6)",
                    },
                    "& .MuiListItemIcon-root": {
                      color: "#9C27B0",
                    },
                    "& .MuiListItemText-primary": {
                      fontWeight: 600,
                      color: "#000",
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    color: selectedItem === item.id ? "#9C27B0" : "#6A1B9A",
                    mb: 0.3,
                    display: "flex",
                    justifyContent: "center",
                    "& .MuiSvgIcon-root": {
                      fontSize: 22,
                    },
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: "12px",
                    fontWeight: selectedItem === item.id ? 600 : 500,
                    textAlign: "center",
                  }}
                  sx={{
                    m: 0,
                    "& .MuiTypography-root": {
                      width: "100%",
                    },
                  }}
                />
              </ListItemButton>
            ))}
          </List>
        </DrawerContent>
      </MuiDrawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 0,
          background: "linear-gradient(180deg, #E8D5F2 0%, #F5D7CC 50%, #FFE5B4 100%)",
          minHeight: "100vh",
        }}
      >
        <DrawerHeader />
        <Outlet />
      </Box>

      <Dialog
        open={profileModalOpen}
        onClose={() => {
          setProfileModalOpen(false);
          setProfileError("");
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ color: "#ec008c", fontWeight: "bold" }}>
          <PersonIcon sx={{ mr: 1, verticalAlign: "middle" }} />
          Profile Information
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {profileLoading ? (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  py: 4,
                }}
              >
                <CircularProgress />
              </Box>
            ) : profileError ? (
              <Alert severity="error">{profileError}</Alert>
            ) : profileFields.length > 0 ? (
              profileFields.map((field) => (
                <Box sx={{ mb: 3 }} key={field.label}>
                  <Typography
                    variant="subtitle2"
                    sx={{ color: "#666", fontWeight: "bold", mb: 1 }}
                  >
                    {field.label}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ color: "#333", fontSize: "16px" }}
                  >
                    {field.value || "Not available"}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography
                variant="body1"
                sx={{ color: "#333", fontSize: "16px" }}
              >
                Profile details are not available.
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setProfileModalOpen(false);
              setProfileError("");
            }}
            color="primary"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={changePasswordModalOpen}
        onClose={() => setChangePasswordModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ color: "#ec008c", fontWeight: "bold" }}>
          <LockResetIcon sx={{ mr: 1, verticalAlign: "middle" }} />
          Change Password
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Current Password"
                type="password"
                variant="outlined"
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="New Password"
                type="password"
                variant="outlined"
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Confirm New Password"
                type="password"
                variant="outlined"
                required
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setChangePasswordModalOpen(false)}
            color="primary"
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              setChangePasswordModalOpen(false);
            }}
            variant="contained"
            sx={{
              backgroundColor: "#ec008c",
              "&:hover": { backgroundColor: "#d6007a" },
            }}
          >
            Change Password
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
