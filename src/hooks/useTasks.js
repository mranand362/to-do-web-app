// src/hooks/useTasks.js
import { useMemo } from 'react';
import { useTasks as useTasksContext } from '../context/TaskContext';
import { sortTasks, isOverdue } from '../utils/dateHelpers';

export const useTasksHook = () => {
  const { state, dispatch } = useTasksContext();
  const { tasks, filter, searchQuery, sortBy, viewMode } = state;

  const filteredTasks = useMemo(() => {
    let filtered = tasks.filter(task => {
      if (filter === 'active') return !task.completed;
      if (filter === 'completed') return task.completed;
      if (filter === 'overdue') return !task.completed && isOverdue(task.dueDate);
      if (filter === 'high') return task.priority === 'high';
      if (filter === 'medium') return task.priority === 'medium';
      if (filter === 'low') return task.priority === 'low';
      return true;
    });

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.category?.toLowerCase().includes(query)
      );
    }

    return sortTasks(filtered, sortBy);
  }, [tasks, filter, searchQuery, sortBy]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    const overdue = tasks.filter(t => !t.completed && isOverdue(t.dueDate)).length;
    const highPriority = tasks.filter(t => t.priority === 'high' && !t.completed).length;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, active, overdue, highPriority, completionRate };
  }, [tasks]);

  const addTask = (taskData) => {
    const newTask = {
      id: Date.now(),
      ...taskData,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_TASK', payload: newTask });
  };

  const updateTask = (id, updates) => {
    dispatch({ type: 'UPDATE_TASK', payload: { id, updates } });
  };

  const deleteTask = (id) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  };

  const toggleComplete = (id) => {
    dispatch({ type: 'TOGGLE_COMPLETE', payload: id });
  };

  const setFilter = (filter) => {
    dispatch({ type: 'SET_FILTER', payload: filter });
  };

  const setSearchQuery = (query) => {
    dispatch({ type: 'SET_SEARCH', payload: query });
  };

  const setSortBy = (sort) => {
    dispatch({ type: 'SET_SORT_BY', payload: sort });
  };

  const setViewMode = (mode) => {
    dispatch({ type: 'SET_VIEW_MODE', payload: mode });
  };

  return {
    tasks: filteredTasks,
    allTasks: tasks,
    stats,
    filter,
    searchQuery,
    sortBy,
    viewMode,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    setFilter,
    setSearchQuery,
    setSortBy,
    setViewMode,
  };
};