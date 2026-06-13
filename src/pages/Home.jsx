// src/pages/Home.jsx
import { lazy, Suspense } from "react";
import { TaskProvider } from "../context/TaskContext";
import { ErrorBoundary } from "../components/ErrorBoundary";
import Navbar from "../components/Navbar";
import Dashboard from "../components/Dashboard";
import SearchBar from "../components/SearchBar";
import FilterBar from "../components/FilterBar";
import TaskForm from "../components/TaskForm";
import { SkeletonLoader } from "../components/SkeletonLoader";

const LazyTaskList = lazy(() => import("../components/TaskList"));

const HomeContent = () => {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
          <div className="mt-4">
            <Dashboard />
          </div>
          
          <div className="my-6 flex flex-col md:flex-row gap-4">
            <SearchBar />
            <FilterBar />
          </div>
          
          <TaskForm />
          
          <Suspense fallback={<SkeletonLoader type="tasks" />}>
            <LazyTaskList />
          </Suspense>
        </div>
      </main>
    </>
  );
};

const Home = () => {
  return (
    <ErrorBoundary>
      <TaskProvider>
        <HomeContent />
      </TaskProvider>
    </ErrorBoundary>
  );
};

export default Home;