import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ExamPage from "./pages/ExamPage";
import ReviewPage from "./pages/ReviewPage";
import ResultsPage from "./pages/ResultsPage";
import HistoryPage from "./pages/HistoryPage";

export default function App() {
  return (
    <div className="min-h-screen bg-sn-navy font-body">
      <Routes>
        <Route path="/"          element={<HomePage />} />
        <Route path="/exam"      element={<ExamPage />} />
        <Route path="/review"    element={<ReviewPage />} />
        <Route path="/results"   element={<ResultsPage />} />
        <Route path="/history"   element={<HistoryPage />} />
        <Route path="*"          element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}
