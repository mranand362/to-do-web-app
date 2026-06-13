// src/context/TaskContext.jsx
import React, { createContext, useReducer, useCallback, useMemo, useContext } from "react";
import { storage } from "../lib/utils";

// Initial state
const initialState = {
  tasks: [],
  loading: false,
  error: null,
  filter: "all", // all, active, completed
  searchQuery: "",
};

// Action types
const ACTIONS = {
  ADD_TASK: "ADD_TASK",
  UPDATE_TASK: "UPDATE_TASK",
  DELETE_TASK: "DELETE_TASK",
  TOGGLE_TASK: "TOGGLE_TASK",
  SET_FILTER: "SET_FILTER",
  SET_SEARCH: "SET_SEARCH",
  SET_LOADING: "SET_LOADING",
  SET_ERROR: "SET_ERROR",
  LOAD_TASKS: "LOAD_TASKS",
};

// Reducer function
const taskReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.ADD_TASK:
      return {
        ...state,
        tasks: [action.payload, ...state.tasks],
      };
    
    case ACTIONS.UPDATE_TASK:
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.id ? action.payload : task
        ),
      };
    
    case ACTIONS.DELETE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };
    
    case ACTIONS.TOGGLE_TASK:
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload
            ? { ...task, completed: !task.completed }
            : task
        ),
      };
    
    case ACTIONS.SET_FILTER:
      return {
        ...state,
        filter: action.payload,
      };
    
    case ACTIONS.SET_SEARCH:
      return {
        ...state,
        searchQuery: action.payload,
      };
    
    case ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };
    
    case ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
      };
    
    case ACTIONS.LOAD_TASKS:
      return {
        ...state,
        tasks: action.payload,
      };
    
    default:
      return state;
  }
};

// Create context
const TaskContext = createContext();

// Provider component
export const TaskProvider = ({ children }) => {
  const [state, dispatch] = useReducer(taskReducer, initialState, () => {
    // Load saved tasks from localStorage
    const savedTasks = storage.get("tasks", []);
    return { ...initialState, tasks: savedTasks };
  });

  // Memoized actions
  const addTask = useCallback((task) => {
    const newTask = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: ACTIONS.ADD_TASK, payload: newTask });
    
    // Save to localStorage
    const updatedTasks = [newTask, ...state.tasks];
    storage.set("tasks", updatedTasks);
  }, [state.tasks]);

  const updateTask = useCallback((task) => {
    dispatch({ type: ACTIONS.UPDATE_TASK, payload: task });
    
    const updatedTasks = state.tasks.map((t) =>
      t.id === task.id ? task : t
    );
    storage.set("tasks", updatedTasks);
  }, [state.tasks]);

  const deleteTask = useCallback((taskId) => {
    dispatch({ type: ACTIONS.DELETE_TASK, payload: taskId });
    
    const updatedTasks = state.tasks.filter((t) => t.id !== taskId);
    storage.set("tasks", updatedTasks);
  }, [state.tasks]);

  const toggleTask = useCallback((taskId) => {
    dispatch({ type: ACTIONS.TOGGLE_TASK, payload: taskId });
    
    const updatedTasks = state.tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    storage.set("tasks", updatedTasks);
  }, [state.tasks]);

  const setFilter = useCallback((filter) => {
    dispatch({ type: ACTIONS.SET_FILTER, payload: filter });
  }, []);

  const setSearchQuery = useCallback((query) => {
    dispatch({ type: ACTIONS.SET_SEARCH, payload: query });
  }, []);

  // Memoized context value
  const contextValue = useMemo(() => ({
    tasks: state.tasks,
    loading: state.loading,
    error: state.error,
    filter: state.filter,
    searchQuery: state.searchQuery,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    setFilter,
    setSearchQuery,
  }), [state, addTask, updateTask, deleteTask, toggleTask, setFilter, setSearchQuery]);

  return (
    <TaskContext.Provider value={contextValue}>
      {children}
    </TaskContext.Provider>
  );
};

// Custom hook for using task context
export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
};