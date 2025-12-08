import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    TextField,
    Button,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Alert,
    Autocomplete,
} from "@mui/material";
import { CollegeNameAPI, BranchNameAPI } from "../Api";
import Swal from "sweetalert2";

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

export default function AddBranch() {
    const [selectedCollege, setSelectedCollege] = useState(null);
    const [branchName, setBranchName] = useState("");
    const [colleges, setColleges] = useState([]);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchingColleges, setFetchingColleges] = useState(false);
    const [fetchingBranches, setFetchingBranches] = useState(false);

    const fetchColleges = useCallback(async () => {
        try {
            setFetchingColleges(true);
            const response = await CollegeNameAPI.CollegeName().getAllCollegesNames();

            const rawData = response?.data;
            const payload = Array.isArray(rawData)
                ? rawData
                : rawData?.data
                    ? (Array.isArray(rawData.data) ? rawData.data : [rawData.data])
                    : [];

            setColleges(payload);
        } catch (error) {
            console.error("Error fetching colleges:", error);
            Swal.fire({
                title: "Error!",
                text: "Failed to load colleges. Please try again.",
                icon: "error",
                confirmButtonColor: "#ec008c",
            });
            setColleges([]);
        } finally {
            setFetchingColleges(false);
        }
    }, []);

    const fetchBranches = useCallback(async (collegeId) => {
        if (!collegeId) {
            setBranches([]);
            return;
        }

        try {
            setFetchingBranches(true);
            const response = await BranchNameAPI.BranchName().getAllBranchNames(collegeId);

            const rawData = response?.data;
            const payload = Array.isArray(rawData)
                ? rawData
                : rawData?.data
                    ? (Array.isArray(rawData.data) ? rawData.data : [rawData.data])
                    : [];

            setBranches(payload);
        } catch (error) {
            console.error("Error fetching branches:", error);
            Swal.fire({
                title: "Error!",
                text: "Failed to load branches. Please try again.",
                icon: "error",
                confirmButtonColor: "#ec008c",
            });
            setBranches([]);
        } finally {
            setFetchingBranches(false);
        }
    }, []);

    useEffect(() => {
        fetchColleges();
    }, [fetchColleges]);

    useEffect(() => {
        if (selectedCollege) {
            const collegeId = selectedCollege.college_id || selectedCollege.id;
            fetchBranches(collegeId);
        } else {
            setBranches([]);
        }
    }, [selectedCollege, fetchBranches]);

    const handleAddBranch = async () => {
        if (!selectedCollege) {
            Swal.fire({
                title: "Warning!",
                text: "Please select a college",
                icon: "warning",
                confirmButtonColor: "#ec008c",
            });
            return;
        }

        if (!branchName.trim()) {
            Swal.fire({
                title: "Warning!",
                text: "Please enter a branch name",
                icon: "warning",
                confirmButtonColor: "#ec008c",
            });
            return;
        }

        try {
            setLoading(true);
            const collegeId = selectedCollege.college_id || selectedCollege.id;
            const response = await BranchNameAPI.BranchName().createBranch({
                branchName: branchName.trim(),
                college_id: collegeId,
            });

            if (response.data) {
                Swal.fire({
                    title: "Success!",
                    text: "Branch added successfully",
                    icon: "success",
                    confirmButtonColor: "#ec008c",
                    timer: 2000,
                    timerProgressBar: true,
                });

                setBranchName("");

                await fetchBranches(collegeId);
            }
        } catch (error) {
            console.error("Error adding branch:", error);
            const errorMessage = error.response?.data?.message ||
                error.response?.data?.error ||
                "Failed to add branch. Please try again.";
            Swal.fire({
                title: "Error!",
                text: errorMessage,
                icon: "error",
                confirmButtonColor: "#ec008c",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ padding: { xs: "16px", md: "24px" } }}>
            <Typography
                variant="h4"
                sx={{ mb: 3, color: "#ec008c", fontWeight: "bold" }}
            >
                Add Branch
            </Typography>

            <Box
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    alignItems: { xs: "stretch", sm: "flex-end" },
                    gap: 2,
                    mb: 4,
                }}
            >
                <Autocomplete
                    disablePortal
                    options={colleges}
                    value={selectedCollege}
                    loading={fetchingColleges}
                    onChange={(event, newValue) => {
                        setSelectedCollege(newValue);
                        setBranchName("");
                    }}
                    getOptionLabel={(option) => option?.college_name || option?.name || ""}
                    sx={{
                        width: { xs: "100%", sm: "100%", md: "100%", lg: 500 },
                        maxWidth: { xs: "100%", lg: 520 },
                    }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Select College"
                            placeholder="Choose a college"
                            sx={textFieldStyle}
                            InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                    <>
                                        {fetchingColleges ? (
                                            <CircularProgress
                                                color="inherit"
                                                size={20}
                                                sx={{ mr: 1 }}
                                            />
                                        ) : null}
                                        {params.InputProps.endAdornment}
                                    </>
                                ),
                            }}
                        />
                    )}
                />

                <TextField
                    label="Branch Name"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value.toUpperCase())}
                    placeholder="Enter branch name"
                    sx={{
                        ...textFieldStyle,
                        width: { xs: "100%", sm: "100%", md: "100%", lg: 500 },
                        maxWidth: { xs: "100%", lg: 520 },
                    }}
                    disabled={!selectedCollege}
                    onKeyPress={(e) => {
                        if (e.key === "Enter" && !loading && selectedCollege) {
                            handleAddBranch();
                        }
                    }}
                />

                <Button
                    variant="contained"
                    onClick={handleAddBranch}
                    disabled={!selectedCollege || !branchName.trim() || loading}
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
                    {loading ? (
                        <>
                            <CircularProgress size={20} sx={{ mr: 1, color: "#fff" }} />
                            Adding...
                        </>
                    ) : (
                        "Add Branch"
                    )}
                </Button>
            </Box>

            <Box sx={{ mt: 3 }}>
                {!selectedCollege ? (
                    <Alert severity="info" sx={{ borderRadius: "12px" }}>
                        Please select a college to view branches.
                    </Alert>
                ) : fetchingBranches ? (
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
                ) : branches.length > 0 ? (
                    <TableContainer component={Paper} sx={{ borderRadius: "12px" }}>
                        <Table sx={{ minWidth: 650 }} aria-label="branches table">
                            <TableHead>
                                <TableRow sx={{ backgroundColor: "#ec008c" }}>
                                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                                        Sl. No
                                    </TableCell>
                                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                                        Branch Name
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {branches.map((branch, index) => (
                                    <TableRow
                                        key={branch.branch_id || branch.id || index}
                                        sx={{
                                            "&:nth-of-type(odd)": { backgroundColor: "#f5f5f5" },
                                            "&:hover": { backgroundColor: "#e8d5f2", cursor: "pointer" },
                                        }}
                                    >
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>
                                            {branch.branch_name || branch.name || "—"}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : (
                    <Alert severity="info" sx={{ borderRadius: "12px" }}>
                        No branches found for this college. Add a branch to get started.
                    </Alert>
                )}
            </Box>
        </Box>
    );
}
