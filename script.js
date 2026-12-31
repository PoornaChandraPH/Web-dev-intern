const STORAGE_KEY = 'student-career-roadmap-v1';
const CATEGORY_ORDER = ['Aptitude', 'Technical', 'Projects', 'Communication', 'Resume', 'Interviews'];

const defaultState = {
  profile: {
    name: '',
    college: '',
    degree: '',
    careerGoal: '',
    targetRole: '',
    timeline: ''
  },
  goals: [
    { id: crypto.randomUUID(), role: 'Software Engineer', objective: 'Finish DSA and build 2 projects', deadline: nextDate(24), status: 'active' },
    { id: crypto.randomUUID(), role: 'Data Analyst', objective: 'Practice SQL and dashboards', deadline: nextDate(30), status: 'planning' }
  ],
  roadmaps: [
    { id: crypto.randomUUID(), title: 'Placement Sprint', category: 'Technical', deadline: nextDate(14), steps: ['DSA practice', 'Build 1 portfolio project', 'Mock interviews'] },
    { id: crypto.randomUUID(), title: 'Communication Focus', category: 'Communication', deadline: nextDate(18), steps: ['Daily speaking drill', 'Group discussion practice', 'Presentation review'] }
  ],
  tasks: [
    { id: crypto.randomUUID(), title: 'Solve 20 aptitude questions', category: 'Aptitude', priority: 'high', deadline: nextDate(3), notes: 'Daily practice', status: 'pending', createdAt: now(), completedAt: null },
    { id: crypto.randomUUID(), title: 'Complete Node.js mini project', category: 'Technical', priority: 'high', deadline: nextDate(10), notes: 'Deploy on GitHub Pages', status: 'pending', createdAt: now(), completedAt: null },
    { id: crypto.randomUUID(), title: 'Update resume with internship details', category: 'Resume', priority: 'medium', deadline: nextDate(5), notes: 'Add measurable outcomes', status: 'pending', createdAt: now(), completedAt: null }
  ],
  history: [],
  streaks: {
    current: 0,
    longest: 0,
    dailyActivity: {}
  },
  achievements: []
};

let state = loadState();

const els = {
  profileForm: document.getElementById('profileForm'),
  goalForm: document.getElementById('goalForm'),
  roadmapForm: document.getElementById('roadmapForm'),
  taskForm: document.getElementById('taskForm'),
  exportBtn: document.getElementById('exportBtn'),
  resetBtn: document.getElementById('resetBtn'),
  goalList: document.getElementById('goalList'),
  roadmapList: document.getElementById('roadmapList'),
  taskList: document.getElementById('taskList'),
  taskSearch: document.getElementById('taskSearch'),
  taskCategoryFilter: document.getElementById('taskCategoryFilter'),
  taskStatusFilter: document.getElementById('taskStatusFilter'),
  taskPriorityFilter: document.getElementById('taskPriorityFilter'),
  overallProgressValue: document.getElementById('overallProgressValue'),
  overallProgressBar: document.getElementById('overallProgressBar'),
  readinessScoreValue: document.getElementById('readinessScoreValue'),
  readinessScoreBar: document.getElementById('readinessScoreBar'),
  readinessBadge: document.getElementById('readinessBadge'),
  streakValue: document.getElementById('streakValue'),
  longestStreakValue: document.getElementById('longestStreakValue'),
  achievementCount: document.getElementById('achievementCount'),
  categoryStats: document.getElementById('categoryStats'),
  activityList: document.getElementById('activityList'),
  upcomingGoals: document.getElementById('upcomingGoals'),
  recommendationsList: document.getElementById('recommendationsList'),
  achievementList: document.getElementById('achievementList'),
  historyList: document.getElementById('historyList')
};

initialize();

function initialize() {
  bindEvents();
  populateProfile();
  renderEverything();
}

function bindEvents() {
  els.profileForm.addEventListener('submit', submitProfile);
  els.goalForm.addEventListener('submit', submitGoal);
  els.roadmapForm.addEventListener('submit', submitRoadmap);
  els.taskForm.addEventListener('submit', submitTask);
  els.taskSearch.addEventListener('input', renderTasks);
  els.taskCategoryFilter.addEventListener('change', renderTasks);
  els.taskStatusFilter.addEventListener('change', renderTasks);
  els.taskPriorityFilter.addEventListener('change', renderTasks);
  els.exportBtn.addEventListener('click', exportData);
  els.resetBtn.addEventListener('click', resetDemo);
}

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
    return structuredClone(defaultState);
  }

  try {
    return JSON.parse(stored);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function submitProfile(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  state.profile = Object.fromEntries(formData.entries());
  recordHistory('Profile updated', 'profile');
  saveState();
  populateProfile();
  renderEverything();
}

function submitGoal(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const goal = {
    id: crypto.randomUUID(),
    role: formData.get('role'),
    objective: formData.get('objective'),
    deadline: formData.get('deadline'),
    status: formData.get('status')
  };
  state.goals.unshift(goal);
  recordHistory('Goal added: ' + goal.role, 'goal');
  saveState();
  event.target.reset();
  renderEverything();
}

function submitRoadmap(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const steps = String(formData.get('steps'))
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const roadmap = {
    id: crypto.randomUUID(),
    title: formData.get('title'),
    category: formData.get('category'),
    deadline: formData.get('deadline'),
    steps
  };
  state.roadmaps.unshift(roadmap);
  recordHistory('Roadmap created: ' + roadmap.title, 'roadmap');
  saveState();
  event.target.reset();
  renderEverything();
}

function submitTask(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const task = {
    id: crypto.randomUUID(),
    title: formData.get('title'),
    category: formData.get('category'),
    priority: formData.get('priority'),
    deadline: formData.get('deadline'),
    notes: formData.get('notes'),
    status: 'pending',
    createdAt: now(),
    completedAt: null
  };
  state.tasks.unshift(task);
  recordHistory('Task added: ' + task.title, 'task');
  saveState();
  event.target.reset();
  renderEverything();
}

function renderEverything() {
  renderGoals();
  renderRoadmaps();
  renderTasks();
  renderProfile();
  renderDashboard();
  renderAnalytics();
  renderActivity();
  renderUpcomingGoals();
  renderRecommendations();
  renderAchievements();
  renderHistory();
}

function populateProfile() {
  if (!Object.keys(state.profile).length) return;
  Object.entries(state.profile).forEach(([key, value]) => {
    const field = els.profileForm.elements.namedItem(key);
    if (field) field.value = value || '';
  });
}

function renderProfile() {
  const profile = state.profile;
  const summary = [
    profile.name || 'Student',
    profile.college || 'College not set',
    profile.degree || 'No degree data',
    profile.targetRole || 'No target role' 
  ].join(' • ');
  document.title = `${profile.name || 'Student'} — Career Roadmap Tracker`;
  return summary;
}

function renderGoals() {
  if (!state.goals.length) {
    els.goalList.innerHTML = '<div class="empty-state">No goals yet. Add your target role and deadline.</div>';
    return;
  }

  els.goalList.innerHTML = state.goals.map(goal => `
    <div class="goal-card">
      <strong>${escapeHtml(goal.role)}</strong>
      <div class="small-text">${escapeHtml(goal.objective || 'No objective')}</div>
      <div class="meta-line">Deadline: ${goal.deadline} • Status: ${goal.status}</div>
      <div class="inline-actions">
        <button data-action="goal-delete" data-id="${goal.id}" class="delete-btn">Delete</button>
      </div>
    </div>
  `).join('');

  els.goalList.querySelectorAll('[data-action="goal-delete"]').forEach(button => {
    button.addEventListener('click', () => deleteGoal(button.dataset.id));
  });
}

function deleteGoal(id) {
  state.goals = state.goals.filter(goal => goal.id !== id);
  recordHistory('Goal removed', 'goal');
  saveState();
  renderEverything();
}

function renderRoadmaps() {
  if (!state.roadmaps.length) {
    els.roadmapList.innerHTML = '<div class="empty-state">No roadmap items yet.</div>';
    return;
  }

  els.roadmapList.innerHTML = state.roadmaps.map(roadmap => `
    <div class="card-mini">
      <strong>${escapeHtml(roadmap.title)}</strong>
      <div class="meta-line">Category: ${roadmap.category} • Deadline: ${roadmap.deadline}</div>
      <div class="small-text">${roadmap.steps.map(step => `• ${escapeHtml(step)}`).join('<br/>')}</div>
    </div>
  `).join('');
}

function renderTasks() {
  const search = els.taskSearch.value.toLowerCase();
  const category = els.taskCategoryFilter.value;
  const status = els.taskStatusFilter.value;
  const priority = els.taskPriorityFilter.value;

  let filtered = state.tasks.filter(task => {
    return (
      (category === 'all' || task.category === category) &&
      (status === 'all' || task.status === status) &&
      (priority === 'all' || task.priority === priority) &&
      (search === '' || task.title.toLowerCase().includes(search) || task.notes.toLowerCase().includes(search))
    );
  });

  if (!filtered.length) {
    els.taskList.innerHTML = '<div class="empty-state">No tasks match the current filters.</div>';
    return;
  }

  els.taskList.innerHTML = filtered.map(task => `
    <div class="task-item">
      <strong>${escapeHtml(task.title)}</strong>
      <div class="meta-line">${task.category} • ${task.deadline}</div>
      <div class="small-text">${escapeHtml(task.notes || 'No notes')}</div>
      <div class="task-actions">
        <span class="tag ${task.status}">${task.status}</span>
        <span class="tag ${task.priority}">${task.priority}</span>
      </div>
      <div class="inline-actions">
        <button class="complete-btn" data-action="toggle-task" data-id="${task.id}">${task.status === 'completed' ? 'Mark Pending' : 'Mark Completed'}</button>
        <button class="delete-btn" data-action="delete-task" data-id="${task.id}">Delete</button>
      </div>
    </div>
  `).join('');

  els.taskList.querySelectorAll('[data-action="toggle-task"]').forEach(button => {
    button.addEventListener('click', () => toggleTask(button.dataset.id));
  });
  els.taskList.querySelectorAll('[data-action="delete-task"]').forEach(button => {
    button.addEventListener('click', () => deleteTask(button.dataset.id));
  });
}

function toggleTask(id) {
  const task = state.tasks.find(item => item.id === id);
  if (!task) return;
  task.status = task.status === 'completed' ? 'pending' : 'completed';
  task.completedAt = task.status === 'completed' ? now() : null;
  recordHistory(`Task ${task.status === 'completed' ? 'completed' : 'reopened'}: ${task.title}`, 'task');
  saveState();
  renderEverything();
}

function deleteTask(id) {
  const task = state.tasks.find(item => item.id === id);
  state.tasks = state.tasks.filter(item => item.id !== id);
  recordHistory('Task deleted: ' + task.title, 'task');
  saveState();
  renderEverything();
}

function renderDashboard() {
  const totalTasks = state.tasks.length;
  const completed = state.tasks.filter(task => task.status === 'completed').length;
  const progressPct = totalTasks ? Math.round((completed / totalTasks) * 100) : 0;
  const readiness = computeReadinessScore();
  const readinessLabel = classifyReadiness(readiness);
  const streak = state.streaks.current || 0;
  const achievements = getAchievementList().length;

  els.overallProgressValue.textContent = `${progressPct}%`;
  els.overallProgressBar.style.width = `${progressPct}%`;
  els.readinessScoreValue.textContent = readiness;
  els.readinessScoreBar.style.width = `${readiness}%`;
  els.readinessBadge.textContent = readinessLabel;
  els.streakValue.textContent = `${streak} days`;
  els.longestStreakValue.textContent = `${state.streaks.longest || 0} days`;
  els.achievementCount.textContent = achievements;
}

function renderAnalytics() {
  const categorySummary = CATEGORY_ORDER.map(category => {
    const tasks = state.tasks.filter(task => task.category === category);
    const count = tasks.length;
    const completed = tasks.filter(task => task.status === 'completed').length;
    const pct = count ? Math.round((completed / count) * 100) : 0;
    return { category, count, completed, pct };
  });

  els.categoryStats.innerHTML = categorySummary.map(item => `
    <div class="category-row">
      <div class="label-row">
        <span>${item.category}</span>
        <span>${item.completed}/${item.count} complete</span>
      </div>
      <div class="bar-track"><div style="width:${item.pct}%"></div></div>
    </div>
  `).join('');
}

function renderActivity() {
  const recent = state.history.slice(0, 5);
  if (!recent.length) {
    els.activityList.innerHTML = '<li class="empty-state">No recent activity yet.</li>';
    return;
  }

  els.activityList.innerHTML = recent.map(entry => `<li><strong>${escapeHtml(entry.title)}</strong><div class="meta-line">${formatDateTime(entry.timestamp)}</div></li>`).join('');
}

function renderUpcomingGoals() {
  const upcoming = state.goals
    .filter(goal => goal.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  if (!upcoming.length) {
    els.upcomingGoals.innerHTML = '<li class="empty-state">No upcoming goals.</li>';
    return;
  }

  els.upcomingGoals.innerHTML = upcoming.map(goal => `<li><strong>${escapeHtml(goal.role)}</strong><div class="meta-line">${goal.deadline} • ${goal.status}</div></li>`).join('');
}

function renderRecommendations() {
  const recommendations = generateRecommendations();
  els.recommendationsList.innerHTML = recommendations.map(item => `<li>${escapeHtml(item)}</li>`).join('');
}

function renderAchievements() {
  const achievements = getAchievementList();
  els.achievementList.innerHTML = achievements.map(item => `<li>${escapeHtml(item)}</li>`).join('');
}

function renderHistory() {
  if (!state.history.length) {
    els.historyList.innerHTML = '<div class="empty-state">No history available yet.</div>';
    return;
  }

  els.historyList.innerHTML = state.history.map(entry => `
    <div class="history-item">
      <strong>${escapeHtml(entry.title)}</strong>
      <div class="meta-line">${entry.type} • ${formatDateTime(entry.timestamp)}</div>
    </div>
  `).join('');
}

function recordHistory(title, type) {
  state.history.unshift({ id: crypto.randomUUID(), title, type, timestamp: new Date().toISOString() });
  state.history = state.history.slice(0, 25);
  updateStreak();
  saveState();
}

// Uses the visitor's local date. toISOString() gives the UTC date, which is a day behind in India before 5:30 am.
function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function updateStreak() {
  const date = localDateKey();
  const dailyMap = state.streaks.dailyActivity || {};
  dailyMap[date] = (dailyMap[date] || 0) + 1;

  const sortedDates = Object.keys(dailyMap).sort();
  let current = 0;
  let longest = 0;
  let cursor = null;
  for (const key of sortedDates) {
    const currentDate = new Date(key);
    if (cursor && daysBetween(cursor, currentDate) === 1) {
      current += 1;
    } else {
      current = 1;
    }

    longest = Math.max(longest, current);
    cursor = currentDate;
  }

  state.streaks.dailyActivity = dailyMap;
  state.streaks.current = current;
  state.streaks.longest = longest;
}

function computeReadinessScore() {
  const weights = { Aptitude: 0.15, Technical: 0.25, Projects: 0.2, Communication: 0.15, Resume: 0.1, Interviews: 0.15 };
  let score = 0;

  CATEGORY_ORDER.forEach(category => {
    const relevantTasks = state.tasks.filter(task => task.category === category);
    const completed = relevantTasks.filter(task => task.status === 'completed').length;
    const categoryScore = relevantTasks.length ? Math.round((completed / relevantTasks.length) * 100) : 0;
    score += categoryScore * weights[category];
  });

  score += state.goals.length ? 5 : 0;
  score += state.roadmaps.length ? 5 : 0;
  score = Math.min(100, Math.round(score));
  return score;
}

function classifyReadiness(score) {
  if (score >= 85) return 'Interview Ready';
  if (score >= 70) return 'Advanced';
  if (score >= 50) return 'Intermediate';
  return 'Beginner';
}

function generateRecommendations() {
  const score = computeReadinessScore();
  const lowCategory = CATEGORY_ORDER
    .map(category => {
      const categoryTasks = state.tasks.filter(task => task.category === category);
      const completed = categoryTasks.filter(task => task.status === 'completed').length;
      const pct = categoryTasks.length ? Math.round((completed / categoryTasks.length) * 100) : 0;
      return { category, pct };
    })
    .sort((a, b) => a.pct - b.pct)[0];

  const recommendations = [];

  if (score < 50) {
    recommendations.push('Start with your highest-priority pending tasks to raise readiness quickly.');
  }

  if (lowCategory) {
    recommendations.push(`Focus on ${lowCategory.category} next — it has the lowest completion rate at ${lowCategory.pct}%.`);
  }

  if (state.tasks.some(task => task.status === 'pending')) {
    recommendations.push('Continue with a daily task streak to build consistency before placement cycles.');
  }

  if (score >= 80) {
    recommendations.push('Mock interviews and refined resume tailoring should now be your main emphasis.');
  }

  return recommendations.slice(0, 4);
}

function getAchievementList() {
  const achievements = [];
  const completedCount = state.tasks.filter(task => task.status === 'completed').length;
  const score = computeReadinessScore();
  const streak = state.streaks.current || 0;

  if (completedCount >= 1) achievements.push('First task completed');
  if (completedCount >= 5) achievements.push('5 tasks completed');
  if (streak >= 3) achievements.push('3-day consistency streak');
  if (streak >= 7) achievements.push('Weekly consistency streak');
  if (score >= 70) achievements.push('Advanced readiness unlocked');
  if (score >= 85) achievements.push('Interview-ready goal achieved');

  CATEGORY_ORDER.forEach(category => {
    const tasks = state.tasks.filter(task => task.category === category);
    const allDone = tasks.length > 0 && tasks.every(task => task.status === 'completed');
    if (allDone) achievements.push(`${category} mastery unlocked`);
  });

  return achievements;
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'career-roadmap-report.json';
  anchor.click();
  URL.revokeObjectURL(url);
}

function resetDemo() {
  localStorage.removeItem(STORAGE_KEY);
  state = structuredClone(defaultState);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderEverything();
}

function formatDateTime(iso) {
  return new Date(iso).toLocaleString();
}

function daysBetween(first, second) {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((second - first) / msPerDay);
}

function now() {
  return new Date().toISOString();
}

function nextDate(daysAhead) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return localDateKey(date);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
