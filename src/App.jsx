import "./App.css";
import { Routes, Route } from "react-router";
import SignIn from "./pages/SignIn";
import MiniDrawer from "./pages/MiniDrawer";
import Connect2Brain from "./pages/Connect2Brain";
import Announcement from "./pages/Studentpages/Announcement";
import Lectures from "./pages/Studentpages/Lectures";
import Quiz from "./pages/Studentpages/Quiz";
import Assignments from "./pages/Studentpages/Assignments";
import SignUp from "./pages/SignUp";
import AddQuiz from "./pages/TeacherPages/AddQuiz";
import Result from "./pages/Studentpages/Result.jsx";
import LinkCourse from "./pages/AdminPages/LinkCourse.jsx";
import StudentResults from "./pages/TeacherPages/StudentResults.jsx";
import StudentPage from "./pages/AdminPages/StudentPage.jsx";
import AddCollege from "./pages/AdminPages/AddCollege.jsx";
import AddBranch from "./pages/AdminPages/AddBranch.jsx";

function App() {
  return (
    <>
      <Routes>
        <Route path="" element={<SignIn />} />
        <Route path="/Signup" element={<SignUp />} />
        <Route path="/Connect2brain" element={<MiniDrawer />}>
          <Route index element={<Connect2Brain />} />
          <Route path="Announcement" element={<Announcement />} />
          <Route path="Lectures" element={<Lectures />} />
          <Route path="Quiz" element={<Quiz />} />
          <Route path="AddQuiz" element={<AddQuiz />} />
          <Route path="Assignments" element={<Assignments />} />
          <Route path="Result" element={<Result />} />
          <Route path="LinkCourse" element={<LinkCourse />} />
          <Route path="StudentResults" element={<StudentResults />} />
          <Route path="StudentPage" element={<StudentPage />} />
          <Route path="AddCollege" element={<AddCollege />} />
          <Route path="AddBranch" element={<AddBranch />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
