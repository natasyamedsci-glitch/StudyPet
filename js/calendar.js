/**
 * STUDYPET — Academic Calendar System
 * Full-page Google-Calendar-style Month, Week & Agenda Views,
 * Month/Year Navigation, Task & Event Synchronization, and Detail/Edit Modals.
 */

class AcademicCalendar {
  constructor() {
    this.store = window.dataStore;
    this.currentDate = new Date();
    this.viewMode = 'month'; // 'month', 'week', 'agenda'
    this.selectedDateStr = this.formatDateStr(new Date());
  }

  get tasks() {
    return this.store.state.tasks || [];
  }

  get events() {
    return this.store.state.calendarEvents || [];
  }

  formatDateStr(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  parseDateStr(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Unified items retriever for any given date string (YYYY-MM-DD)
  getItemsForDate(dateStr) {
    const items = [];

    // 1. Tasks from Academic Planner (live source of truth)
    this.tasks.forEach(task => {
      if (task.deadline && task.deadline.split('T')[0] === dateStr) {
        const colors = this.getTaskColorScheme(task);
        items.push({
          id: task.id,
          title: task.title,
          type: 'task',
          category: (task.category || 'Assignment').toLowerCase(),
          subject: task.subject || 'General',
          time: task.deadline.includes('T') ? task.deadline.split('T')[1].slice(0, 5) : '23:59',
          priority: task.priority || 'medium',
          status: task.status || 'not-started',
          completed: task.status === 'completed',
          color: colors.border,
          bg: colors.bg,
          raw: task
        });
      }
    });

    // 2. Scheduled Events from Calendar (skip legacy cal_task_ mirrors to avoid duplicates)
    this.events.forEach(evt => {
      if (evt.date === dateStr && !evt.id.startsWith('cal_task_')) {
        const colors = this.getCategoryColorScheme(evt.category);
        items.push({
          id: evt.id,
          title: evt.title,
          type: 'event',
          category: (evt.category || 'personal').toLowerCase(),
          subject: 'Event',
          time: evt.time || '',
          priority: 'normal',
          status: 'scheduled',
          completed: false,
          color: colors.border,
          bg: colors.bg,
          raw: evt
        });
      }
    });

    items.sort((a, b) => (a.time || '23:59').localeCompare(b.time || '23:59'));
    return items;
  }

  getTaskColorScheme(task) {
    if (task.status === 'completed') {
      return { border: '#9CA3AF', bg: '#F3F4F6' };
    }
    const cat = (task.category || '').toLowerCase();
    if (cat.includes('exam')) {
      return { border: '#3B82F6', bg: '#DBEAFE' }; // Soft blue for examinations
    }
    return { border: '#526B55', bg: '#E8EFE5' }; // Forest green for academic tasks
  }

  getTaskColor(task) {
    return this.getTaskColorScheme(task).border;
  }

  getCategoryColorScheme(category) {
    const cat = (category || '').toLowerCase();
    switch (cat) {
      case 'exam':
      case 'examination':
        return { border: '#3B82F6', bg: '#DBEAFE' }; // Soft blue
      case 'personal':
      case 'study':
        return { border: '#D97706', bg: '#FEF3C7' }; // Soft yellow
      case 'meeting':
      case 'organization':
      case 'presentation':
        return { border: '#8B5CF6', bg: '#EDE9FE' }; // Soft lavender
      case 'assignment':
      case 'project':
        return { border: '#526B55', bg: '#E8EFE5' }; // Forest green
      default:
        return { border: '#526B55', bg: '#E8EFE5' };
    }
  }

  getCategoryColor(category) {
    return this.getCategoryColorScheme(category).border;
  }

  getCategoryLabel(category) {
    const map = {
      exam: 'Examination',
      assignment: 'Academic Task / Assignment',
      presentation: 'Presentation / Defense',
      project: 'Project Milestone',
      study: 'Personal / Study Session',
      personal: 'Personal Event',
      meeting: 'Organization / Meeting'
    };
    return map[(category || '').toLowerCase()] || (category || 'Event');
  }

  // Navigation Methods
  nextMonth() {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);
    this.render();
  }

  prevMonth() {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
    this.render();
  }

  nextWeek() {
    const d = new Date(this.currentDate);
    d.setDate(d.getDate() + 7);
    this.currentDate = d;
    this.render();
  }

  prevWeek() {
    const d = new Date(this.currentDate);
    d.setDate(d.getDate() - 7);
    this.currentDate = d;
    this.render();
  }

  setMonth(monthIndex) {
    const year = this.currentDate.getFullYear();
    this.currentDate = new Date(year, parseInt(monthIndex, 10), 1);
    this.render();
  }

  setYear(year) {
    const parsedYear = parseInt(year, 10);
    if (isNaN(parsedYear)) return;
    const month = this.currentDate.getMonth();
    this.currentDate = new Date(parsedYear, month, 1);
    this.render();
  }

  today() {
    const now = new Date();
    this.currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    this.selectedDateStr = this.formatDateStr(now);
    this.render();
  }

  selectDate(dateStr, openModal = true) {
    this.selectedDateStr = dateStr;
    this.render();
    if (openModal) {
      this.showDayModal(dateStr);
    }
  }

  setViewMode(mode) {
    this.viewMode = mode;
    this.render();
  }

  // Event CRUD
  addEvent(eventData) {
    const newEvent = {
      id: 'cal_' + Date.now(),
      title: eventData.title.trim(),
      date: eventData.date,
      time: eventData.time || '',
      category: eventData.category || 'personal',
      color: this.getCategoryColor(eventData.category)
    };

    if (!this.store.state.calendarEvents) this.store.state.calendarEvents = [];
    this.store.state.calendarEvents.push(newEvent);
    this.store.saveState();

    if (window.soundEngine) window.soundEngine.playClick();
    if (window.app) {
      window.app.showToast('Event Scheduled 📅', `Added "${newEvent.title}" to calendar.`, 'exp');
      window.app.renderAll();
    } else {
      this.render();
    }
  }

  updateEvent(eventId, updates) {
    const evt = this.events.find(e => e.id === eventId);
    if (!evt) return;
    evt.title = updates.title.trim();
    evt.date = updates.date;
    evt.time = updates.time || '';
    evt.category = updates.category || evt.category;
    evt.color = this.getCategoryColor(evt.category);

    this.store.saveState();
    if (window.soundEngine) window.soundEngine.playClick();
    if (window.app) {
      window.app.showToast('Event Updated 📅', `Updated "${evt.title}".`, 'info');
      window.app.renderAll();
    } else {
      this.render();
    }
  }

  deleteEvent(eventId) {
    this.store.state.calendarEvents = this.events.filter(e => e.id !== eventId);
    this.store.saveState();
    if (window.soundEngine) window.soundEngine.playClick();
    if (window.app) {
      window.app.showToast('Event Deleted', 'Removed from calendar.', 'default');
      window.app.renderAll();
    } else {
      this.render();
    }
  }

  // Main Render
  render() {
    const container = document.getElementById('calendar-container');
    if (!container) return;

    let bodyHtml = '';
    if (this.viewMode === 'month') {
      bodyHtml = this.renderMonthView();
    } else if (this.viewMode === 'week') {
      bodyHtml = this.renderWeekView();
    } else if (this.viewMode === 'agenda') {
      bodyHtml = this.renderAgendaView();
    }

    container.innerHTML = `
      ${this.renderTopBar()}
      ${bodyHtml}
      ${this.renderLegend()}
    `;
  }

  renderTopBar() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const monthOptions = monthNames.map((m, idx) =>
      `<option value="${idx}" ${idx === month ? 'selected' : ''}>${m}</option>`
    ).join('');

    const minYear = Math.min(2022, year - 3);
    const maxYear = Math.max(2032, year + 5);
    let yearOptions = '';
    for (let y = minYear; y <= maxYear; y++) {
      yearOptions += `<option value="${y}" ${y === year ? 'selected' : ''}>${y}</option>`;
    }

    const prevHandler = this.viewMode === 'week'
      ? 'window.academicCalendar.prevWeek()'
      : 'window.academicCalendar.prevMonth()';
    const nextHandler = this.viewMode === 'week'
      ? 'window.academicCalendar.nextWeek()'
      : 'window.academicCalendar.nextMonth()';

    return `
      <div class="calendar-top-bar">
        <div class="calendar-title-group">
          <button class="btn btn-outline btn-sm" onclick="window.app.navigateTo('planner')" title="Back to Academic Planner">
            ← Planner
          </button>
          <h2>📅 My Calendar</h2>
        </div>

        <div class="calendar-view-tabs" role="tablist">
          <button class="calendar-view-tab ${this.viewMode === 'month' ? 'active' : ''}" onclick="window.academicCalendar.setViewMode('month')">Month</button>
          <button class="calendar-view-tab ${this.viewMode === 'week' ? 'active' : ''}" onclick="window.academicCalendar.setViewMode('week')">Week</button>
          <button class="calendar-view-tab ${this.viewMode === 'agenda' ? 'active' : ''}" onclick="window.academicCalendar.setViewMode('agenda')">Agenda</button>
        </div>
      </div>

      <div class="calendar-view-header">
        <div class="calendar-nav-controls">
          <button class="btn btn-outline btn-sm" onclick="${prevHandler}" title="Previous">◀</button>
          <button class="btn btn-outline btn-sm" onclick="window.academicCalendar.today()">Today</button>
          <button class="btn btn-outline btn-sm" onclick="${nextHandler}" title="Next">▶</button>

          <select class="calendar-select" aria-label="Select Month" onchange="window.academicCalendar.setMonth(this.value)">
            ${monthOptions}
          </select>
          <select class="calendar-select" aria-label="Select Year" onchange="window.academicCalendar.setYear(this.value)">
            ${yearOptions}
          </select>
        </div>

        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="btn btn-secondary btn-sm" onclick="window.app.showAddTaskModal(window.academicCalendar.selectedDateStr)">
            + Add Task
          </button>
          <button class="btn btn-primary btn-sm" onclick="window.academicCalendar.showAddEventModal(window.academicCalendar.selectedDateStr)">
            + Schedule Event
          </button>
        </div>
      </div>
    `;
  }

  renderMonthView() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const labelHeaders = dayLabels.map(d => `<div class="calendar-day-label">${d}</div>`).join('');

    const todayStr = this.formatDateStr(new Date());
    let cellsHtml = '';

    // 1. Previous month trailing days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const prevDateObj = new Date(year, month - 1, daysInPrevMonth - i);
      const dateStr = this.formatDateStr(prevDateObj);
      cellsHtml += this.renderMonthCell(prevDateObj.getDate(), dateStr, true, todayStr);
    }

    // 2. Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cellsHtml += this.renderMonthCell(day, dateStr, false, todayStr);
    }

    // 3. Next month leading days (complete 7-column grid)
    const totalRendered = firstDayIndex + daysInMonth;
    const remainder = totalRendered % 7;
    const nextMonthDays = remainder === 0 ? 0 : 7 - remainder;
    for (let day = 1; day <= nextMonthDays; day++) {
      const nextDateObj = new Date(year, month + 1, day);
      const dateStr = this.formatDateStr(nextDateObj);
      cellsHtml += this.renderMonthCell(day, dateStr, true, todayStr);
    }

    return `
      <div class="calendar-month-grid">
        ${labelHeaders}
        ${cellsHtml}
      </div>
    `;
  }

  renderMonthCell(dayNum, dateStr, isOtherMonth, todayStr) {
    const isToday = dateStr === todayStr;
    const isSelected = dateStr === this.selectedDateStr;
    const dayItems = this.getItemsForDate(dateStr);

    const visibleItems = dayItems.slice(0, 3);
    const hiddenCount = dayItems.length - visibleItems.length;

    const itemsHtml = visibleItems.map(item => `
      <div
        class="calendar-event-pill ${item.completed ? 'completed' : ''}"
        style="background: ${item.bg}; border-left: 3px solid ${item.color};"
        title="${this.escapeHtml(item.title)}${item.time ? ' (' + item.time + ')' : ''}"
        onclick="event.stopPropagation(); window.academicCalendar.showItemDetailModal('${item.type}', '${item.id}')"
      >
        ${item.completed ? '✓ ' : (item.type === 'task' ? '📝 ' : '')}${this.escapeHtml(item.title)}
      </div>
    `).join('');

    return `
      <div
        class="calendar-cell ${isOtherMonth ? 'other-month' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}"
        data-date="${dateStr}"
        onclick="window.academicCalendar.selectDate('${dateStr}', true)"
      >
        <div class="calendar-cell-header">
          <span class="calendar-date-number">${dayNum}</span>
        </div>
        <div class="calendar-cell-events">
          ${itemsHtml}
          ${hiddenCount > 0 ? `<span class="calendar-more-badge">+${hiddenCount} more</span>` : ''}
        </div>
      </div>
    `;
  }

  renderWeekView() {
    const base = new Date(this.currentDate);
    const startOfWeek = new Date(base);
    startOfWeek.setDate(base.getDate() - base.getDay()); // Sunday

    const todayStr = this.formatDateStr(new Date());
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let colsHtml = '';

    for (let i = 0; i < 7; i++) {
      const colDate = new Date(startOfWeek);
      colDate.setDate(startOfWeek.getDate() + i);
      const dateStr = this.formatDateStr(colDate);
      const isToday = dateStr === todayStr;
      const isSelected = dateStr === this.selectedDateStr;
      const items = this.getItemsForDate(dateStr);

      const itemsHtml = items.map(item => `
        <div
          class="calendar-week-item ${item.completed ? 'completed' : ''}"
          style="border-left: 4px solid ${item.color}; background: ${item.bg}; ${item.completed ? 'opacity: 0.65; text-decoration: line-through;' : ''}"
          onclick="event.stopPropagation(); window.academicCalendar.showItemDetailModal('${item.type}', '${item.id}')"
        >
          <div style="font-size: 0.68rem; color: var(--color-muted-text); font-family: var(--font-mono);">
            ${item.time || 'All day'} • ${item.type === 'task' ? 'Task' : this.getCategoryLabel(item.category)}
          </div>
          <div style="font-weight: 700; color: var(--color-dark-text); margin-top: 2px;">
            ${item.completed ? '✓ ' : ''}${this.escapeHtml(item.title)}
          </div>
        </div>
      `).join('');

      colsHtml += `
        <div class="calendar-week-col ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}" data-date="${dateStr}">
          <div class="calendar-week-col-header" onclick="window.academicCalendar.selectDate('${dateStr}', true)">
            <div style="font-size: 0.72rem; font-weight: 800; color: var(--color-muted-text); text-transform: uppercase;">${dayNames[i]}</div>
            <div style="font-size: 1.15rem; font-weight: 800; color: ${isToday ? 'var(--color-terracotta)' : 'var(--color-forest-dark)'};">
              ${colDate.getDate()} ${colDate.toLocaleString('default', { month: 'short' })}
            </div>
          </div>
          <div class="calendar-week-col-body" onclick="window.academicCalendar.selectDate('${dateStr}', true)">
            ${itemsHtml || '<div style="font-size: 0.75rem; color: var(--color-muted-text); text-align: center; padding: 16px 4px;">No activities</div>'}
          </div>
        </div>
      `;
    }

    return `<div class="calendar-week-grid">${colsHtml}</div>`;
  }

  renderAgendaView() {
    const allItems = [];
    this.tasks.forEach(t => {
      if (t.deadline) {
        const colors = this.getTaskColorScheme(t);
        allItems.push({
          id: t.id,
          title: t.title,
          type: 'task',
          date: t.deadline.split('T')[0],
          time: t.deadline.includes('T') ? t.deadline.split('T')[1].slice(0, 5) : '23:59',
          category: t.category || 'Assignment',
          subject: t.subject || 'General',
          status: t.status,
          completed: t.status === 'completed',
          color: colors.border,
          bg: colors.bg
        });
      }
    });

    this.events.forEach(e => {
      if (!e.id.startsWith('cal_task_')) {
        const colors = this.getCategoryColorScheme(e.category);
        allItems.push({
          id: e.id,
          title: e.title,
          type: 'event',
          date: e.date,
          time: e.time || '12:00',
          category: e.category || 'personal',
          subject: 'Event',
          status: 'scheduled',
          completed: false,
          color: colors.border,
          bg: colors.bg
        });
      }
    });

    allItems.sort((a, b) => {
      const da = `${a.date}T${a.time || '23:59'}`;
      const db = `${b.date}T${b.time || '23:59'}`;
      return da.localeCompare(db);
    });

    // Group by date
    const grouped = {};
    allItems.forEach(item => {
      if (!grouped[item.date]) grouped[item.date] = [];
      grouped[item.date].push(item);
    });

    const todayStr = this.formatDateStr(new Date());
    const dateKeys = Object.keys(grouped).sort();

    if (dateKeys.length === 0) {
      return `
        <div style="text-align: center; padding: 40px 20px; color: var(--color-muted-text);">
          <div style="font-size: 2rem; margin-bottom: 8px;">🌿</div>
          <p>No activities scheduled on your calendar yet. Add a task or schedule an event!</p>
        </div>
      `;
    }

    const groupsHtml = dateKeys.map(dateStr => {
      const dateObj = this.parseDateStr(dateStr);
      const formattedDate = dateObj.toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
      });
      const isToday = dateStr === todayStr;

      const itemsHtml = grouped[dateStr].map(item => `
        <div
          class="card"
          style="margin-bottom: 8px; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; border-left: 5px solid ${item.color}; background: ${item.bg}; cursor: pointer; ${item.completed ? 'opacity: 0.7;' : ''}"
          onclick="window.academicCalendar.showItemDetailModal('${item.type}', '${item.id}')"
        >
          <div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span class="badge" style="background: var(--color-white); color: var(--color-forest-dark);">${item.type === 'task' ? 'TASK' : 'EVENT'} • ${this.escapeHtml(this.getCategoryLabel(item.category))}</span>
              ${item.completed ? '<span class="badge" style="background: #D1FAE5; color: #065F46;">✓ Completed</span>' : ''}
            </div>
            <h4 style="margin: 6px 0 2px 0; ${item.completed ? 'text-decoration: line-through;' : ''}">${this.escapeHtml(item.title)}</h4>
            <span style="font-size: 0.8rem; color: var(--color-muted-text); font-family: var(--font-mono);">⏰ ${item.time || 'All day'}</span>
          </div>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-outline btn-sm" onclick="event.stopPropagation(); window.academicCalendar.showItemDetailModal('${item.type}', '${item.id}')">Details</button>
          </div>
        </div>
      `).join('');

      return `
        <div class="calendar-agenda-group">
          <div class="calendar-agenda-date-header" onclick="window.academicCalendar.selectDate('${dateStr}', true)" style="cursor: pointer;">
            <span>📅 ${formattedDate} ${isToday ? '<span class="badge" style="background: var(--color-terracotta); color: #fff; margin-left: 6px;">Today</span>' : ''}</span>
            <span style="font-size: 0.78rem; color: var(--color-muted-text);">${grouped[dateStr].length} item(s)</span>
          </div>
          ${itemsHtml}
        </div>
      `;
    }).join('');

    return `<div style="margin-top: 8px;">${groupsHtml}</div>`;
  }

  renderLegend() {
    return `
      <div class="calendar-legend">
        <span style="display: flex; align-items: center; gap: 6px;">
          <span style="width: 11px; height: 11px; border-radius: 50%; background: #526B55;"></span> Academic Tasks
        </span>
        <span style="display: flex; align-items: center; gap: 6px;">
          <span style="width: 11px; height: 11px; border-radius: 50%; background: #3B82F6;"></span> Examinations
        </span>
        <span style="display: flex; align-items: center; gap: 6px;">
          <span style="width: 11px; height: 11px; border-radius: 50%; background: #D97706;"></span> Personal / Study Events
        </span>
        <span style="display: flex; align-items: center; gap: 6px;">
          <span style="width: 11px; height: 11px; border-radius: 50%; background: #8B5CF6;"></span> Organization / Meetings
        </span>
        <span style="display: flex; align-items: center; gap: 6px;">
          <span style="width: 11px; height: 11px; border-radius: 50%; background: #9CA3AF;"></span> ✓ Completed
        </span>
      </div>
    `;
  }

  // Schedule New Event Modal
  showAddEventModal(prefilledDate = null) {
    const modal = document.getElementById('add-event-modal');
    if (!modal) return;
    const defaultDate = prefilledDate || this.selectedDateStr || this.formatDateStr(new Date());

    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3>Schedule Calendar Event 📅</h3>
          <button class="modal-close-btn" onclick="document.getElementById('add-event-modal').classList.remove('active');">✕</button>
        </div>
        <form onsubmit="event.preventDefault(); window.academicCalendar.handleSubmitNewEvent(this);">
          <div style="display: flex; flex-direction: column; gap: 14px;">
            <div>
              <label style="font-weight: 700; font-size: 0.85rem; color: var(--color-forest-dark);">Event Title</label>
              <input type="text" name="title" required placeholder="e.g. Organic Chemistry Final Exam" style="width: 100%; margin-top: 4px;">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              <div>
                <label style="font-weight: 700; font-size: 0.85rem; color: var(--color-forest-dark);">Date</label>
                <input type="date" name="date" required value="${defaultDate}" style="width: 100%; margin-top: 4px;">
              </div>
              <div>
                <label style="font-weight: 700; font-size: 0.85rem; color: var(--color-forest-dark);">Time</label>
                <input type="time" name="time" value="10:00" style="width: 100%; margin-top: 4px;">
              </div>
            </div>
            <div>
              <label style="font-weight: 700; font-size: 0.85rem; color: var(--color-forest-dark);">Category</label>
              <select name="category" style="width: 100%; margin-top: 4px;">
                <option value="exam">Examination</option>
                <option value="assignment">Assignment / Due Date</option>
                <option value="personal">Personal Event</option>
                <option value="meeting">Organization / Meeting</option>
                <option value="presentation">Presentation / Defense</option>
                <option value="project">Project Milestone</option>
                <option value="study">Group Study / Review</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary" style="margin-top: 10px;">Save to Calendar 🌿</button>
          </div>
        </form>
      </div>
    `;

    modal.classList.add('active');
  }

  handleSubmitNewEvent(form) {
    const formData = new FormData(form);
    this.addEvent({
      title: formData.get('title'),
      date: formData.get('date'),
      time: formData.get('time'),
      category: formData.get('category')
    });
    document.getElementById('add-event-modal').classList.remove('active');
  }

  showEditEventModal(eventId) {
    const evt = this.events.find(e => e.id === eventId);
    if (!evt) return;
    const modal = document.getElementById('add-event-modal');
    if (!modal) return;

    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3>Edit Calendar Event ✏️</h3>
          <button class="modal-close-btn" onclick="document.getElementById('add-event-modal').classList.remove('active');">✕</button>
        </div>
        <form onsubmit="event.preventDefault(); window.academicCalendar.handleSubmitEditEvent(this, '${evt.id}');">
          <div style="display: flex; flex-direction: column; gap: 14px;">
            <div>
              <label style="font-weight: 700; font-size: 0.85rem; color: var(--color-forest-dark);">Event Title</label>
              <input type="text" name="title" required value="${this.escapeHtml(evt.title)}" style="width: 100%; margin-top: 4px;">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              <div>
                <label style="font-weight: 700; font-size: 0.85rem; color: var(--color-forest-dark);">Date</label>
                <input type="date" name="date" required value="${evt.date}" style="width: 100%; margin-top: 4px;">
              </div>
              <div>
                <label style="font-weight: 700; font-size: 0.85rem; color: var(--color-forest-dark);">Time</label>
                <input type="time" name="time" value="${evt.time || ''}" style="width: 100%; margin-top: 4px;">
              </div>
            </div>
            <div>
              <label style="font-weight: 700; font-size: 0.85rem; color: var(--color-forest-dark);">Category</label>
              <select name="category" style="width: 100%; margin-top: 4px;">
                <option value="exam" ${evt.category === 'exam' ? 'selected' : ''}>Examination</option>
                <option value="assignment" ${evt.category === 'assignment' ? 'selected' : ''}>Assignment / Due Date</option>
                <option value="personal" ${evt.category === 'personal' ? 'selected' : ''}>Personal Event</option>
                <option value="meeting" ${evt.category === 'meeting' ? 'selected' : ''}>Organization / Meeting</option>
                <option value="presentation" ${evt.category === 'presentation' ? 'selected' : ''}>Presentation / Defense</option>
                <option value="project" ${evt.category === 'project' ? 'selected' : ''}>Project Milestone</option>
                <option value="study" ${evt.category === 'study' ? 'selected' : ''}>Group Study / Review</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary" style="margin-top: 10px;">Save Changes 🌿</button>
          </div>
        </form>
      </div>
    `;

    modal.classList.add('active');
  }

  handleSubmitEditEvent(form, eventId) {
    const formData = new FormData(form);
    this.updateEvent(eventId, {
      title: formData.get('title'),
      date: formData.get('date'),
      time: formData.get('time'),
      category: formData.get('category')
    });
    document.getElementById('add-event-modal').classList.remove('active');
  }

  // Date Details Modal
  showDayModal(dateStr) {
    const modal = document.getElementById('day-agenda-modal');
    if (!modal) return;

    const dateObj = this.parseDateStr(dateStr);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });

    const items = this.getItemsForDate(dateStr);
    const itemsListHtml = items.map(item => `
      <div style="background: ${item.bg}; padding: 12px 14px; border-radius: var(--radius-sm); border-left: 4px solid ${item.color}; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; gap: 10px; ${item.completed ? 'opacity: 0.75;' : ''}">
        <div style="cursor: pointer; flex: 1;" onclick="window.academicCalendar.showItemDetailModal('${item.type}', '${item.id}')">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span class="badge" style="background: var(--color-white); font-size: 0.68rem;">${item.type.toUpperCase()}: ${this.escapeHtml(this.getCategoryLabel(item.category))}</span>
            ${item.priority === 'urgent' ? '<span class="badge badge-urgent" style="font-size:0.65rem;">URGENT</span>' : ''}
            ${item.completed ? '<span class="badge" style="background:#D1FAE5; color:#065F46; font-size:0.65rem;">✓ Completed</span>' : ''}
          </div>
          <div style="font-weight: 700; color: var(--color-forest-dark); font-size: 0.95rem; margin-top: 4px; ${item.completed ? 'text-decoration: line-through;' : ''}">
            ${this.escapeHtml(item.title)}
          </div>
          <div style="font-size: 0.78rem; color: var(--color-muted-text); font-family: var(--font-mono); margin-top: 2px;">
            ⏰ ${item.time || 'All day'} • ${this.escapeHtml(item.subject)}
          </div>
        </div>

        <div style="display: flex; gap: 6px; flex-shrink: 0;">
          ${item.type === 'task' ? `
            <button class="btn ${item.completed ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="window.taskManager.toggleTaskComplete('${item.id}'); window.academicCalendar.showDayModal('${dateStr}');">
              ${item.completed ? '✓ Done' : 'Complete'}
            </button>
            <button class="btn btn-secondary btn-sm" onclick="window.academicCalendar.showItemDetailModal('task', '${item.id}')">
              Details
            </button>
          ` : `
            <button class="btn btn-secondary btn-sm" onclick="document.getElementById('day-agenda-modal').classList.remove('active'); window.academicCalendar.showEditEventModal('${item.id}');">✏️</button>
            <button class="btn btn-outline btn-sm" onclick="window.academicCalendar.deleteEvent('${item.id}'); window.academicCalendar.showDayModal('${dateStr}');">🗑️</button>
          `}
        </div>
      </div>
    `).join('');

    modal.innerHTML = `
      <div class="modal-card" style="max-width: 540px;">
        <div class="modal-header">
          <div>
            <h3 style="margin: 0;">📅 ${formattedDate}</h3>
            <div style="font-size: 0.78rem; color: var(--color-muted-text); margin-top: 2px;">${dateStr} • ${items.length} scheduled item(s)</div>
          </div>
          <button class="modal-close-btn" onclick="document.getElementById('day-agenda-modal').classList.remove('active');">✕</button>
        </div>
        <div style="max-height: 55vh; overflow-y: auto; margin-top: 12px;">
          ${itemsListHtml || '<p style="color: var(--color-muted-text); text-align: center; padding: 28px 16px;">No activities scheduled for this day. Enjoy your free time! 🌿</p>'}
        </div>
        <div style="display: flex; gap: 10px; margin-top: 16px;">
          <button class="btn btn-primary btn-sm" style="flex: 1;" onclick="document.getElementById('day-agenda-modal').classList.remove('active'); window.app.showAddTaskModal('${dateStr}');">
            + Add Task 📝
          </button>
          <button class="btn btn-secondary btn-sm" style="flex: 1;" onclick="document.getElementById('day-agenda-modal').classList.remove('active'); window.academicCalendar.showAddEventModal('${dateStr}');">
            + Add Event 📅
          </button>
        </div>
      </div>
    `;

    modal.classList.add('active');
  }

  // Item Details Modal (Task or Event)
  showItemDetailModal(type, id) {
    const dayModal = document.getElementById('day-agenda-modal');
    if (dayModal) dayModal.classList.remove('active');

    const modal = document.getElementById('day-agenda-modal');
    if (!modal) return;

    if (type === 'task') {
      const task = this.tasks.find(t => t.id === id);
      if (!task) return;
      const isDone = task.status === 'completed';
      const deadlineDate = task.deadline ? task.deadline.split('T')[0] : 'No deadline';
      const deadlineTime = task.deadline && task.deadline.includes('T') ? task.deadline.split('T')[1].slice(0, 5) : '';

      modal.innerHTML = `
        <div class="modal-card" style="max-width: 480px;">
          <div class="modal-header">
            <div>
              <span class="badge" style="background: var(--color-sage-soft); color: var(--color-forest-dark);">ACADEMIC TASK</span>
              <h3 style="margin: 6px 0 0 0; ${isDone ? 'text-decoration: line-through; opacity: 0.7;' : ''}">${this.escapeHtml(task.title)}</h3>
            </div>
            <button class="modal-close-btn" onclick="document.getElementById('day-agenda-modal').classList.remove('active');">✕</button>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px 0; font-size: 0.85rem;">
            <div style="background: var(--color-warm-cream-alt); padding: 10px; border-radius: var(--radius-xs);">
              <div style="font-size: 0.72rem; color: var(--color-muted-text); font-weight: 700;">DEADLINE</div>
              <div style="font-weight: 700;">📅 ${deadlineDate} ${deadlineTime}</div>
            </div>
            <div style="background: var(--color-warm-cream-alt); padding: 10px; border-radius: var(--radius-xs);">
              <div style="font-size: 0.72rem; color: var(--color-muted-text); font-weight: 700;">STATUS</div>
              <div style="font-weight: 700;">${isDone ? '✓ Completed' : '⏳ ' + (task.status || 'Pending')}</div>
            </div>
            <div style="background: var(--color-warm-cream-alt); padding: 10px; border-radius: var(--radius-xs);">
              <div style="font-size: 0.72rem; color: var(--color-muted-text); font-weight: 700;">CATEGORY</div>
              <div style="font-weight: 700;">${this.escapeHtml(task.category || 'Assignment')}</div>
            </div>
            <div style="background: var(--color-warm-cream-alt); padding: 10px; border-radius: var(--radius-xs);">
              <div style="font-size: 0.72rem; color: var(--color-muted-text); font-weight: 700;">PRIORITY</div>
              <div style="font-weight: 700; text-transform: uppercase;">${this.escapeHtml(task.priority || 'medium')}</div>
            </div>
          </div>

          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px;">
            <button class="btn ${isDone ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="window.taskManager.toggleTaskComplete('${task.id}'); window.academicCalendar.showItemDetailModal('task', '${task.id}');">
              ${isDone ? 'Reopen Task' : '✓ Mark Complete'}
            </button>
            <button class="btn btn-secondary btn-sm" onclick="document.getElementById('day-agenda-modal').classList.remove('active'); window.app.navigateTo('planner');">
              Go to Academic Planner 📝
            </button>
            <button class="btn btn-outline btn-sm" onclick="document.getElementById('day-agenda-modal').classList.remove('active'); window.taskManager.showTaskTimeline('${task.id}');">
              Timeline ⏳
            </button>
          </div>
        </div>
      `;
      modal.classList.add('active');
    } else if (type === 'event') {
      const evt = this.events.find(e => e.id === id);
      if (!evt) return;

      modal.innerHTML = `
        <div class="modal-card" style="max-width: 460px;">
          <div class="modal-header">
            <div>
              <span class="badge" style="background: ${this.getCategoryColorScheme(evt.category).bg}; color: var(--color-dark-text);">CALENDAR EVENT</span>
              <h3 style="margin: 6px 0 0 0;">${this.escapeHtml(evt.title)}</h3>
            </div>
            <button class="modal-close-btn" onclick="document.getElementById('day-agenda-modal').classList.remove('active');">✕</button>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px 0; font-size: 0.85rem;">
            <div style="background: var(--color-warm-cream-alt); padding: 10px; border-radius: var(--radius-xs);">
              <div style="font-size: 0.72rem; color: var(--color-muted-text); font-weight: 700;">DATE</div>
              <div style="font-weight: 700;">📅 ${evt.date}</div>
            </div>
            <div style="background: var(--color-warm-cream-alt); padding: 10px; border-radius: var(--radius-xs);">
              <div style="font-size: 0.72rem; color: var(--color-muted-text); font-weight: 700;">TIME</div>
              <div style="font-weight: 700;">⏰ ${evt.time || 'All day'}</div>
            </div>
          </div>
          <div style="background: var(--color-warm-cream-alt); padding: 10px; border-radius: var(--radius-xs); font-size: 0.85rem;">
            <div style="font-size: 0.72rem; color: var(--color-muted-text); font-weight: 700;">CATEGORY</div>
            <div style="font-weight: 700;">${this.escapeHtml(this.getCategoryLabel(evt.category))}</div>
          </div>
          <div style="display: flex; gap: 10px; margin-top: 18px;">
            <button class="btn btn-secondary btn-sm" style="flex: 1;" onclick="document.getElementById('day-agenda-modal').classList.remove('active'); window.academicCalendar.showEditEventModal('${evt.id}');">
              ✏️ Edit Event
            </button>
            <button class="btn btn-outline btn-sm" style="flex: 1; color: #DC2626; border-color: #FCA5A5;" onclick="document.getElementById('day-agenda-modal').classList.remove('active'); window.academicCalendar.deleteEvent('${evt.id}');">
              🗑️ Delete Event
            </button>
          </div>
        </div>
      `;
      modal.classList.add('active');
    }
  }
}

// Global Calendar Instance
const academicCalendar = new AcademicCalendar();
window.academicCalendar = academicCalendar;
