'use client';

import { useEffect, useState, useMemo } from 'react';

interface HabitData {
  [date: string]: boolean;
}

function getInitialHabitData(): HabitData {
  if (typeof window === 'undefined') {
    return {};
  }
  const saved = localStorage.getItem('habitData');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return {};
    }
  }
  return {};
}

export default function Home() {
  const [habitData, setHabitData] = useState<HabitData>(getInitialHabitData);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    localStorage.setItem('habitData', JSON.stringify(habitData));
  }, [habitData]);

  const streak = useMemo(() => {
    let currentStreak = 0;
    const date = new Date();
    date.setHours(0, 0, 0, 0);

    while (true) {
      const dateStr = date.toISOString().split('T')[0];
      if (habitData[dateStr]) {
        currentStreak++;
        date.setDate(date.getDate() - 1);
      } else {
        break;
      }
    }

    return currentStreak;
  }, [habitData]);

  const toggleDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    setHabitData((prev) => ({
      ...prev,
      [dateStr]: !prev[dateStr],
    }));
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isCompleted = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return habitData[dateStr] || false;
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const getDayNames = () => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getMonthYear = () => {
    return currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const days: (Date | null)[] = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i));
    }

    return days;
  };

  const completedDays = Object.values(habitData).filter(Boolean).length;

  const calendarDays = generateCalendarDays();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4">
      <main className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
            ✍️ Writing Habit
          </h1>
          <p className="text-gray-600 dark:text-gray-300">Track your daily writing journey</p>
        </div>

        {/* Streak Card */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8 mb-8">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              Current Streak
            </p>
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-600">
                {streak}
              </div>
              <div className="text-4xl">🔥</div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {streak === 0
                ? 'Start your streak today!'
                : streak === 1
                  ? 'You are on fire! Keep it up!'
                  : `Amazing! ${streak} days in a row!`}
            </p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-orange-400 to-red-600 h-full transition-all duration-500"
                style={{ width: `${Math.min((streak / 30) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {completedDays} total days completed
            </p>
          </div>
        </div>

        {/* Calendar Card */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={prevMonth}
              className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              aria-label="Previous month"
            >
              ←
            </button>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{getMonthYear()}</h2>
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              aria-label="Next month"
            >
              →
            </button>
          </div>

          {/* Day Names */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {getDayNames().map((day) => (
              <div
                key={day}
                className="text-center font-semibold text-gray-600 dark:text-gray-400 text-sm py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="aspect-square"></div>;
              }

              const completed = isCompleted(date);
              const today = isToday(date);

              return (
                <button
                  key={date.toISOString()}
                  onClick={() => toggleDate(date)}
                  className={`
                    aspect-square rounded-lg font-semibold transition-all duration-200 flex items-center justify-center relative
                    ${
                      completed
                        ? 'bg-gradient-to-br from-green-400 to-green-600 text-white shadow-lg scale-105'
                        : today
                          ? 'bg-blue-100 dark:bg-blue-900 text-gray-900 dark:text-white border-2 border-blue-500'
                          : 'bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                    }
                  `}
                >
                  {date.getDate()}
                  {completed && (
                    <span className="absolute text-lg">✓</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Stats Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{completedDays}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Days Completed</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{streak}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Current Streak</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.round((completedDays / (new Date().getDate() + 10)) * 100) || 0}%
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600 dark:text-gray-400 text-sm">
          <p>Click on a date to mark it as completed.</p>
          <p className="mt-1">Your progress is saved automatically.</p>
        </div>
      </main>
    </div>
  );
}
