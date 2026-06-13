// src/utils/dateHelpers.js
import { format, formatDistanceToNow, isToday, isTomorrow, isPast, differenceInDays } from 'date-fns';

export const formatDate = (dateString) => {
  if (!dateString) return 'No date set';
  const date = new Date(dateString);
  if (isToday(date)) return `Today, ${format(date, 'h:mm a')}`;
  if (isTomorrow(date)) return `Tomorrow, ${format(date, 'h:mm a')}`;
  if (differenceInDays(date, new Date()) < 7) return format(date, 'EEEE, h:mm a');
  return format(date, 'MMM d, yyyy');
};

export const getRelativeTime = (dateString) => {
  if (!dateString) return null;
  return formatDistanceToNow(new Date(dateString), { addSuffix: true });
};

export const isOverdue = (dueDate) => {
  if (!dueDate) return false;
  return isPast(new Date(dueDate)) && !isToday(new Date(dueDate));
};

export const sortTasks = (tasks, sortBy) => {
  const sorted = [...tasks];
  switch (sortBy) {
    case 'date':
      return sorted.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    case 'created':
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case 'priority':
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    case 'title':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return sorted;
  }
};