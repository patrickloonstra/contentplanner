'use client';

import { useEffect, useState, useMemo } from 'react';

interface DayData {
  write?: boolean;
  publish?: boolean;
}

interface HabitData {
  [date: string]: DayData;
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

  const writingStreak = useMemo(() => {
    let currentStreak = 0;
    const date = new Date();
    date.setHours(0, 0, 0, 0);

    while (true) {
      const dateStr = date.toISOString().split('T')[0];
      if (habitData[dateStr]?.write) {
        currentStreak++;
        date.setDate(date.getDate() - 1);
      } else {
        break;
      }
    }

    return currentStreak;
  }, [habitData]);

  const publishingStreak = useMemo(() => {
    let currentStreak = 0;
    const date = new Date();
    date.setHours(0, 0, 0, 0);

    while (true) {
      const dateStr = date.toISOString().split('T')[0];
      if (habitData[dateStr]?.publish) {
        currentStreak++;
        date.setDate(date.getDate() - 1);
      } else {
        break;
      }
    }

    return currentStreak;
  }, [habitData]);

  const toggleActivity = (date: Date, activity: 'write' | 'publish') => {
    const dateStr = date.toISOString().split('T')[0];
    setHabitData((prev) => ({
      ...prev,
      [dateStr]: {
        ...prev[dateStr],
        [activity]: !prev[dateStr]?.[activity],
      },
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

  const getDayData = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return habitData[dateStr] || { write: false, publish: false };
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

  const writingDays = Object.values(habitData).filter((day) => day.write).length;
  const publishingDays = Object.values(habitData).filter((day) => day.publish).length;

  const calendarDays = generateCalendarDays();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4">
      <main className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
            ✍️ Writing Habit
          </h1>
          <p className="text-gray-600 dark:text-gray-300">Track your writing and publishing journey</p>
        </div>

        {/* Streak Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Writing Streak Card */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                Writing Streak
              </p>
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-600">
                  {writingStreak}
                </div>
                <div className="text-4xl">📝</div>
              </div>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {writingStreak === 0
                  ? 'Start writing today!'
                  : writingStreak === 1
                    ? 'Great start! Keep writing!'
                    : `Amazing! ${writingStreak} days writing!`}
              </p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-400 to-blue-600 h-full transition-all duration-500"
                  style={{ width: `${Math.min((writingStreak / 30) * 100, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {writingDays} total writing days
              </p>
            </div>
          </div>

          {/* Publishing Streak Card */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                Publishing Streak
              </p>
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-600">
                  {publishingStreak}
                </div>
                <div className="text-4xl">🚀</div>
              </div>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {publishingStreak === 0
                  ? 'Publish your first piece!'
                  : publishingStreak === 1
                    ? 'Great work! Keep publishing!'
                    : `Fantastic! ${publishingStreak} days publishing!`}
              </p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-400 to-purple-600 h-full transition-all duration-500"
                  style={{ width: `${Math.min((publishingStreak / 30) * 100, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {publishingDays} total publishing days
              </p>
            </div>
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

              const dayData = getDayData(date);
              const today = isToday(date);

              return (
                <div
                  key={date.toISOString()}
                  className={`
                    aspect-square rounded-lg p-2 flex flex-col items-center justify-center gap-1 relative
                    ${
                      today
                        ? 'bg-blue-100 dark:bg-blue-900 border-2 border-blue-500'
                        : 'bg-gray-100 dark:bg-slate-700'
                    }
                  `}
                >
                  <div className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                    {date.getDate()}
                  </div>
                  <div className="flex gap-1 w-full justify-center">
                    <button
                      onClick={() => toggleActivity(date, 'write')}
                      className={`
                        flex-1 rounded px-1 py-1 text-xs font-bold transition-all duration-200
                        ${
                          dayData.write
                            ? 'bg-blue-500 text-white shadow-md'
                            : 'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-400 dark:hover:bg-gray-500'
                        }
                      `}
                      title="Writing"
                    >
                      📝
                    </button>
                    <button
                      onClick={() => toggleActivity(date, 'publish')}
                      className={`
                        flex-1 rounded px-1 py-1 text-xs font-bold transition-all duration-200
                        ${
                          dayData.publish
                            ? 'bg-purple-500 text-white shadow-md'
                            : 'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-400 dark:hover:bg-gray-500'
                        }
                      `}
                      title="Publishing"
                    >
                      🚀
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Stats Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{writingDays}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Writing Days</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{writingStreak}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Writing Streak</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{publishingDays}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Publishing Days</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{publishingStreak}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Publishing Streak</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600 dark:text-gray-400 text-sm">
          <p>📝 = Writing • 🚀 = Publishing</p>
          <p className="mt-1">Click the buttons to mark your activities. Progress is saved automatically.</p>
        </div>
      </main>
    </div>
  );
}
