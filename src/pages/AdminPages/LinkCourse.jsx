import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Autocomplete,
    TextField,
    Button,
    Alert,
    Table,
    TableContainer,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Paper,
    CircularProgress,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import Swal from "sweetalert2";
import { CollegeNameAPI, BranchNameAPI, CoursesAPI } from "../Api";

const textFieldStyle = {
    "& .MuiOutlinedInput-root": {
        "& fieldset": { borderColor: "#9c27b0", borderWidth: "1.5px" },
        "&:hover fieldset": { borderColor: "#d81b60" },
        "&.Mui-focused fieldset": { borderColor: "#ec008c" },
        borderRadius: "10px",
    },
    "& .MuiInputLabel-root": {
        color: "#9c27b0",
        "&.Mui-focused": { color: "#ec008c" },
        fontWeight: 600,
    },
    "& .MuiInputBase-input": {
        fontWeight: 600,
    },
};

const autocompleteRootStyle = {
    width: "100%",
    "& .MuiAutocomplete-inputRoot": {
        flexWrap: "wrap",
        alignItems: "flex-start",
        paddingTop: "10px !important",
        paddingBottom: "10px !important",
    },
    "& .MuiAutocomplete-input": {
        width: "100% !important",
        whiteSpace: "normal",
    },
    "& .MuiAutocomplete-option": {
        whiteSpace: "normal",
        lineHeight: 1.4,
    },
};

export default function LinkCourse() {
    const [colleges, setColleges] = useState([]);
    const [branches, setBranches] = useState([]);
    const [selectedCollege, setSelectedCollege] = useState(null);
    const [selectedBranch, setSelectedBranch] = useState(null);
    const [courseName, setCourseName] = useState("");
    const [branchLoading, setBranchLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [assignedCourses, setAssignedCourses] = useState([]);
    const [coursesLoading, setCoursesLoading] = useState(false);

    const loadColleges = useCallback(async () => {
        try {
            const response = await CollegeNameAPI.CollegeName().getAllCollegesNames();
            setColleges(response.data || []);
        } catch (error) {
            console.error("Error fetching colleges:", error);
            Swal.fire({
                title: "Error!",
                text: "Unable to load college names. Please try again.",
                icon: "error",
                confirmButtonColor: "#ec008c",
            });
        }
    }, []);

    const loadBranches = useCallback(async (collegeId) => {
        if (!collegeId) return;
        setBranchLoading(true);
        try {
            const response =
                await BranchNameAPI.BranchName().getAllBranchNames(collegeId);
            setBranches(response.data || []);
        } catch (error) {
            console.error("Error fetching branches:", error);
            Swal.fire({
                title: "Error!",
                text: "Unable to load branches for the selected college.",
                icon: "error",
                confirmButtonColor: "#ec008c",
            });
        } finally {
            setBranchLoading(false);
        }
    }, []);

    const loadAssignedCourses = useCallback(
        async (collegeId, branchId) => {
            if (!collegeId || !branchId) {
                setAssignedCourses([]);
                return;
            }
            try {
                setCoursesLoading(true);
                const response = await CoursesAPI.Courses().getAllCourses(
                    collegeId,
                    branchId
                );
                setAssignedCourses(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error("Error fetching assigned courses:", error);
                setAssignedCourses([]);
                Swal.fire({
                    title: "Error!",
                    text: "Unable to load assigned courses. Please try again.",
                    icon: "error",
                    confirmButtonColor: "#ec008c",
                });
            } finally {
                setCoursesLoading(false);
            }
        },
        []
    );

    useEffect(() => {
        loadColleges();
    }, [loadColleges]);

    const handleCollegeChange = (_event, value) => {
        setSelectedCollege(value || null);
        setSelectedBranch(null);
        setBranches([]);
        setAssignedCourses([]);
        if (value?.college_id) {
            loadBranches(value.college_id);
        }
    };

    const handleBranchChange = (_event, value) => {
        setSelectedBranch(value || null);
    };

    useEffect(() => {
        if (selectedCollege?.college_id && selectedBranch?.branch_id) {
            loadAssignedCourses(selectedCollege.college_id, selectedBranch.branch_id);
        } else {
            setAssignedCourses([]);
        }
    }, [selectedCollege, selectedBranch, loadAssignedCourses]);

    const handleLinkCourse = async () => {
        if (!selectedCollege?.college_id || !selectedBranch?.branch_id) {
            Swal.fire({
                title: "Missing Details",
                text: "Please choose a college and branch before saving.",
                icon: "warning",
                confirmButtonColor: "#ec008c",
            });
            return;
        }

        if (!courseName.trim()) {
            Swal.fire({
                title: "Missing Course Name",
                text: "Please enter a course name to continue.",
                icon: "warning",
                confirmButtonColor: "#ec008c",
            });
            return;
        }

        try {
            setSaving(true);

            const payload = {
                college_id: selectedCollege.college_id,
                branch_id: selectedBranch.branch_id,
                courseName: courseName.trim(),
            };

            const response = await CoursesAPI.Courses().createCourse(payload);
            if (response.data.Status === 1) {
                Swal.fire({
                    title: "Success!",
                    text: `"${courseName.trim()}" has been prepared for linking.`,
                    icon: "success",
                    confirmButtonColor: "#ec008c",
                });
                loadAssignedCourses(
                    selectedCollege.college_id,
                    selectedBranch.branch_id
                );
                setCourseName("");
            } else {
                Swal.fire({
                    title: "Error!",
                    text: response.data.Message,
                    icon: "error",
                    confirmButtonColor: "#ec008c",
                });
            }


        } catch (error) {
            console.error("Error linking course:", error);
            Swal.fire({
                title: "Error!",
                text: "Unable to link the course right now. Please try again later.",
                icon: "error",
                confirmButtonColor: "#ec008c",
            });
        } finally {
            setSaving(false);
        }
    };

    const isSubmissionDisabled =
        saving ||
        !selectedCollege ||
        !selectedBranch ||
        !courseName.trim() ||
        branchLoading;

    return (
        <Box sx={{ padding: { xs: "16px", md: "24px" } }}>
            <Typography
                variant="h4"
                sx={{ mb: 3, color: "#ec008c", fontWeight: "bold" }}
            >
                Link Course to Branch
            </Typography>

            <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                    <Autocomplete
                        options={colleges}
                        value={selectedCollege}
                        getOptionLabel={(option) => option.college_name || ""}
                        onChange={handleCollegeChange}
                        sx={autocompleteRootStyle}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Select College"
                                placeholder="Choose a college"
                                sx={textFieldStyle}
                            />
                        )}
                    />
                </Grid>

                <Grid item xs={12} md={4}>
                    <Autocomplete
                        options={branches}
                        value={selectedBranch}
                        getOptionLabel={(option) => option.branch_name || ""}
                        onChange={handleBranchChange}
                        loading={branchLoading}
                        disabled={!selectedCollege}
                        sx={autocompleteRootStyle}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Select Branch"
                                placeholder={selectedCollege ? "Choose a branch" : "Pick a college first"}
                                sx={textFieldStyle}
                            />
                        )}
                    />
                </Grid>

                <Grid item xs={12} md={4}>
                    <TextField
                        fullWidth
                        label="Course Name"
                        placeholder="Enter course name"
                        value={courseName}
                        onChange={(event) => setCourseName(event.target.value.toUpperCase())}
                        sx={textFieldStyle}
                    />
                </Grid>

                <Grid item xs={12}>
                    <Button
                        variant="contained"
                        onClick={handleLinkCourse}
                        disabled={isSubmissionDisabled}
                        sx={{
                            px: 4,
                            py: 1.5,
                            backgroundColor: "#ec008c",
                            fontWeight: "bold",
                            "&:hover": { backgroundColor: "#d6007a" },
                            "&:disabled": {
                                backgroundColor: "#ccc",
                                color: "#666",
                            },
                        }}
                    >
                        {saving ? "Saving..." : "Link Course"}
                    </Button>
                </Grid>

                {selectedCollege && selectedBranch && (
                    <Grid item xs={12}>
                        <Alert severity="info" sx={{ borderRadius: "12px" }}>
                            Linking course for{" "}
                            <strong>{selectedBranch.branch_name}</strong> in{" "}
                            <strong>{selectedCollege.college_name}</strong>.
                        </Alert>
                    </Grid>
                )}
            </Grid>

            <Box sx={{ mt: 4 }}>
                <Typography
                    variant="h5"
                    sx={{ mb: 2, fontWeight: "bold", color: "#d6007a" }}
                >
                    Assigned Courses
                </Typography>

                {coursesLoading ? (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            py: 4,
                        }}
                    >
                        <CircularProgress sx={{ color: "#ec008c" }} />
                    </Box>
                ) : (
                    <TableContainer component={Paper} elevation={2}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700 }}>Sl. No</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Course Name
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {assignedCourses.length > 0 ? (
                                    assignedCourses.map((course, index) => (
                                        <TableRow key={course.course_id || index}>
                                            <TableCell>{index + 1}</TableCell>
                                            <TableCell sx={{ textTransform: "capitalize" }}>
                                                {course.course_name || "—"}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={3} align="center">
                                            {selectedCollege && selectedBranch
                                                ? "No courses assigned yet."
                                                : "Select a college and branch to view assigned courses."}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Box>
        </Box>
    );
}