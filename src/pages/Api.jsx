import axios from "axios";

// const baseurl = `http://192.168.1.19:5000/api/`;
const baseurl = `https://brain.connect2future.cloud/api/`;


export const SignUpAPI = {
  SignUp(url = baseurl + "usersinfo") {
    return {
      CreateUsers: (newRecord) => axios.post(url, newRecord),
      checkEmailExists: (email) => axios.get(url + `/checkEmail/${email}`),
      checkUsernameExists: (username) =>
        axios.get(url + `/checkUsername/${username}`),
      getPassword: (username, password) =>
        axios.get(
          url + `/getpassword?username=${username}&password=${password}`
        ),
      getUsersByID: (users_id) => axios.get(url + `/getUsersByID?users_id=${users_id}`),
      getFilteredUsers: (college_id, branch_id) => axios.get(url + `/getFilteredUsers?college_id=${college_id}&branch_id=${branch_id}`),
    };
  },
};

export const EmailVerificationAPI = {
  EmailVerification(url = baseurl + "emailverification/") {
    return {
      SendVerificationCode: (data) =>
        axios.post(url + "send-verification-code", data),
      ResendVerificationCode: (data) =>
        axios.post(url + "resend-verification-code", data),
    };
  },
};

export const CollegeNameAPI = {
  CollegeName(url = baseurl + "collegenames") {
    return {
      getAllCollegesNames: () => axios.get(url),
      createCollege: (newRecord) => axios.post(url, newRecord),
    };
  },
};

export const BranchNameAPI = {
  BranchName(url = baseurl + "branchnames") {
    return {
      getAllBranchNames: (college_id) =>
        axios.get(url + `/getBranchByCollegeID?college_id=${college_id}`),
      createBranch: (newRecord) => axios.post(url, newRecord),
    };
  },
};

export const QuizMasterAPI = {
  QuizMaster(url = baseurl + "quizmaster") {
    return {
      createQuizMaster: (newRecord) => axios.post(url, newRecord),
      getQuizMastID: (college_id, branch_id, course_id) =>
        axios.get(
          url +
          `/getQuizMastID?college_id=${college_id}&branch_id=${branch_id}&course_id=${course_id}`
        ),
      updateRadyForQuiz: (quiz_mas_id) =>
        axios.put(url + `/updateRadyForQuiz?quiz_mas_id=${quiz_mas_id}`),
    };
  },
};

export const QuizDetailsAPI = {
  QuizDetails(url = baseurl + "quizdetails") {
    return {
      createQuizDetails: (newRecord) => axios.post(url, newRecord),
      getQuizDetails: (quiz_mas_id) =>
        axios.get(url + `/getQuizDetails?quiz_mas_id=${quiz_mas_id}`),
      getQuizDetailsByID: (quiz_det_id) =>
        axios.get(url + `?quiz_det_id=${quiz_det_id}`),
      updateQuizDetails: (quiz_det_id, newRecord) =>
        axios.put(url + `?quiz_det_id=${quiz_det_id}`, newRecord),
      updateQuizDeleted: (quiz_det_id) =>
        axios.put(url + `/updateDeleted?quiz_det_id=${quiz_det_id}`),
    };
  },
};

export const CoursesAPI = {
  Courses(url = baseurl + "courses") {
    return {
      getAllCourses: (college_id, branch_id) => axios.get(url + `?college_id=${college_id}&branch_id=${branch_id}`),
      createCourse: (newRecord) => axios.post(url, newRecord),
      getAllCourseByClgIDBranchID: (college_id, branch_id, users_id) =>
        axios.get(
          url +
          `/getAllCourseByClgIDBranchID?college_id=${college_id}&branch_id=${branch_id}&users_id=${users_id}`
        ),
    };
  },
};

export const ExamMasterAPI = {
  ExamMaster(url = baseurl + "exammaster") {
    return {
      createExamMaster: (newRecord) => axios.post(url, newRecord),
      getExamDetails: (users_id, college_id, branch_id) =>
        axios.get(
          url +
          `/getExamDetails?users_id=${users_id}&college_id=${college_id}&branch_id=${branch_id}`
        ),
      getDistinctCourseNameofExam: (college_id, branch_id) =>
        axios.get(
          url +
          `/getDistinctCourseNameofExam?college_id=${college_id}&branch_id=${branch_id}`
        ),
      getStudentExamResults: (course_id, college_id, branch_id) =>
        axios.get(
          url +
          `/getStudentExamResults?course_id=${course_id}&college_id=${college_id}&branch_id=${branch_id}`
        ),
    };
  },
};

export const ExamDetailsAPI = {
  ExamDetails(url = baseurl + "examdetails") {
    return {
      createExamDetails: (newRecord) => axios.post(url, newRecord),
      getExamDetailsByExamMastID: (exam_mas_id) => axios.get(url + `/getExamDetailsByExamMastID?exam_mas_id=${exam_mas_id}`),
    };
  },
};
