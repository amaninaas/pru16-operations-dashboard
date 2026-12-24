/**
 * PRU16 Database Module
 * localStorage-based persistence layer with relational-style queries
 */

class PRU16Database {
  constructor() {
    this.initialized = false;
    this.STORAGE_KEY = 'pru16_dashboard_db';
  }

  init() {
    if (this.initialized) return;
    
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        Object.assign(this, data);
        this.initialized = true;
        return;
      } catch(e) {
        console.warn('Corrupted database, reinitializing...');
      }
    }

    // Fresh initialization with seed data
    this.users = PRU16_SEED_DATA.users || [];
    this.divisions = PRU16_SEED_DATA.divisions || [];
    this.campaignTypes = PRU16_SEED_DATA.campaignTypes || [];
    this.projectOwners = PRU16_SEED_DATA.projectOwners || [];
    this.operators = PRU16_SEED_DATA.operators || [];
    this.operations = [];
    this.programmes = [];
    this.activities = [];
    this.milestones = [];
    this.kpis = [];
    this.kpiSubmissions = [];
    this.fieldReports = [];
    this.evidenceAttachments = [];
    this.socialMediaReports = [];
    this.notifications = [];
    this.auditLogs = [];
    this.statusHistory = [];
    this.sessions = [];

    // Import operations from seed data
    if (PRU16_SEED_DATA.operations) {
      this.operations = PRU16_SEED_DATA.operations.map(op => ({
        ...op,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
    }

    this._nextId = {
      operations: this.operations.length + 1,
      programmes: 1,
      activities: 1,
      milestones: 1,
      kpis: 1,
      kpiSubmissions: 1,
      fieldReports: 1,
      evidenceAttachments: 1,
      socialMediaReports: 1,
      notifications: 1,
      auditLogs: 1,
      statusHistory: 1
    };

    this.initialized = true;
    this._persist();
    this._logAudit('system', 'System initialized with seed data');
    
    // Create default notifications
    this._createStartupNotifications();
  }

  _persist() {
    const data = {};
    const keys = ['users', 'divisions', 'campaignTypes', 'projectOwners', 'operators', 
                  'operations', 'programmes', 'activities', 'milestones', 'kpis', 
                  'kpiSubmissions', 'fieldReports', 'evidenceAttachments', 'socialMediaReports',
                  'notifications', 'auditLogs', 'statusHistory', 'sessions', '_nextId'];
    keys.forEach(k => data[k] = this[k]);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
  }

  _nextIdFor(table) {
    return this._nextId[table]++;
  }

  _logAudit(user, action, details = '') {
    const log = {
      id: this._nextIdFor('auditLogs'),
      user,
      action,
      details,
      ip: '127.0.0.1',
      timestamp: new Date().toISOString()
    };
    this.auditLogs.push(log);
    this._persist();
    return log;
  }

  _createNotification(notification) {
    const n = {
      id: this._nextIdFor('notifications'),
      read: false,
      created_at: new Date().toISOString(),
      ...notification
    };
    this.notifications.push(n);
    this._persist();
    return n;
  }

  _createStartupNotifications() {
    const now = new Date();
    this._createNotification({
      type: 'system',
      title: 'Sistem Operasi PRU16 telah diaktifkan',
      message: 'Semua 32 operasi telah dimuatkan ke dalam sistem. Sila lengkapkan maklumat operasi.',
      severity: 'info'
    });
    this._createNotification({
      type: 'warning',
      title: '25 operasi belum mempunyai wakil parti',
      message: 'Sila isikan wakil PKR, DAP dan AMANAH bagi operasi yang berkenaan.',
      severity: 'warning'
    });
    this._createNotification({
      type: 'info',
      title: 'Sistem bersedia untuk kemasukan data',
      message: 'Project owners dan operators boleh mula mengemaskini progress operasi.',
      severity: 'info'
    });
  }

  // ============ AUTH ============

  authenticate(username, password) {
    const user = this.users.find(u => u.username === username && u.password === password);
    if (!user) return null;
    
    const session = {
      userId: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      loginTime: new Date().toISOString()
    };
    this.sessions.push(session);
    this._persist();
    this._logAudit(user.username, 'login', `User ${user.name} logged in`);
    
    const { password: _, ...safeUser } = user;
    return { session, user: safeUser };
  }

  logout(username) {
    this._logAudit(username, 'logout', 'User logged out');
  }

  getCurrentSession() {
    const sessions = this.sessions;
    return sessions.length > 0 ? sessions[sessions.length - 1] : null;
  }

  // ============ USERS ============

  getUsers() {
    return this.users.map(({ password, ...u }) => u);
  }

  getUser(id) {
    const u = this.users.find(u => u.id === id);
    if (!u) return null;
    const { password, ...safe } = u;
    return safe;
  }

  createUser(userData) {
    const maxId = this.users.reduce((max, u) => Math.max(max, u.id), 0);
    const user = { id: maxId + 1, ...userData };
    this.users.push(user);
    this._persist();
    this._logAudit('admin', 'create_user', `Created user ${user.username}`);
    return user;
  }

  updateUser(id, updates) {
    const idx = this.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    this.users[idx] = { ...this.users[idx], ...updates };
    this._persist();
    return this.users[idx];
  }

  deleteUser(id) {
    const idx = this.users.findIndex(u => u.id === id);
    if (idx === -1) return false;
    this.users.splice(idx, 1);
    this._persist();
    return true;
  }

  // ============ OPERATIONS ============

  getOperations(filters = {}) {
    let ops = [...this.operations];
    
    if (filters.division_id) ops = ops.filter(o => o.division_id === filters.division_id);
    if (filters.campaign_type_id) ops = ops.filter(o => o.campaign_type_id === filters.campaign_type_id);
    if (filters.project_owner_id) ops = ops.filter(o => o.project_owner_id === filters.project_owner_id);
    if (filters.operator_id) ops = ops.filter(o => o.operator_id === filters.operator_id);
    if (filters.status) ops = ops.filter(o => o.status === filters.status);
    if (filters.search) {
      const s = filters.search.toLowerCase();
      ops = ops.filter(o => o.name.toLowerCase().includes(s) || (o.description && o.description.toLowerCase().includes(s)));
    }
    
    // Attach related data
    ops = ops.map(op => ({
      ...op,
      division_name: this.getDivisionName(op.division_id),
      campaign_name: this.getCampaignName(op.campaign_type_id),
      project_owner_name: this.getProjectOwnerName(op.project_owner_id),
      operator_name: this.getOperatorName(op.operator_id)
    }));
    
    // Sort by id
    ops.sort((a, b) => a.id - b.id);
    
    return ops;
  }

  getOperation(id) {
    const op = this.operations.find(o => o.id === id);
    if (!op) return null;
    return {
      ...op,
      division_name: this.getDivisionName(op.division_id),
      campaign_name: this.getCampaignName(op.campaign_type_id),
      project_owner_name: this.getProjectOwnerName(op.project_owner_id),
      operator_name: this.getOperatorName(op.operator_id),
      kpis: this.getKPIsForOperation(id),
      milestones: this.getMilestonesForOperation(id),
      programmes: this.getProgrammesForOperation(id),
      fieldReports: this.getFieldReportsForOperation(id),
      evidence: this.getEvidenceForOperation(id)
    };
  }

  createOperation(opData) {
    const maxId = this.operations.reduce((max, o) => Math.max(max, o.id), 0);
    const op = {
      id: maxId + 1,
      ...opData,
      status: opData.status || 'not_started',
      progress: opData.progress || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.operations.push(op);
    this._persist();
    this._logAudit('admin', 'create_operation', `Created operation: ${op.name}`);
    this._createNotification({
      type: 'info',
      title: `Operasi baru: ${op.name}`,
      message: `Operasi baru telah ditambah dalam sistem.`,
      severity: 'info',
      related_id: op.id,
      related_type: 'operation'
    });
    return op;
  }

  updateOperation(id, updates) {
    const idx = this.operations.findIndex(o => o.id === id);
    if (idx === -1) return null;
    
    const oldStatus = this.operations[idx].status;
    updates.updated_at = new Date().toISOString();
    this.operations[idx] = { ...this.operations[idx], ...updates };
    this._persist();
    
    // Track status changes
    if (updates.status && updates.status !== oldStatus) {
      this.statusHistory.push({
        id: this._nextIdFor('statusHistory'),
        operation_id: id,
        old_status: oldStatus,
        new_status: updates.status,
        changed_by: 'system',
        changed_at: new Date().toISOString()
      });
      this._persist();
      
      this._createNotification({
        type: 'status_change',
        title: `Status berubah: ${this.operations[idx].name}`,
        message: `Status bertukar daripada ${oldStatus} kepada ${updates.status}`,
        severity: updates.status === 'completed' ? 'success' : updates.status === 'delayed' ? 'critical' : 'info',
        related_id: id,
        related_type: 'operation'
      });
    }
    
    return this.operations[idx];
  }

  deleteOperation(id) {
    const idx = this.operations.findIndex(o => o.id === id);
    if (idx === -1) return false;
    const name = this.operations[idx].name;
    this.operations.splice(idx, 1);
    this._persist();
    this._logAudit('admin', 'delete_operation', `Deleted operation: ${name}`);
    return true;
  }

  // ============ PROGRAMMES ============

  getProgrammes(filters = {}) {
    let progs = [...this.programmes];
    if (filters.operation_id) progs = progs.filter(p => p.operation_id === filters.operation_id);
    if (filters.division_id) progs = progs.filter(p => p.division_id === filters.division_id);
    if (filters.status) progs = progs.filter(p => p.status === filters.status);
    
    progs = progs.sort((a, b) => new Date(b.date || b.created_at) - new Date(a.date || a.created_at));
    
    return progs.map(p => ({
      ...p,
      operation_name: this.getOperationName(p.operation_id),
      division_name: this.getDivisionName(p.division_id)
    }));
  }

  getProgrammesForOperation(operationId) {
    return this.programmes.filter(p => p.operation_id === operationId)
      .sort((a, b) => new Date(b.date || b.created_at) - new Date(a.date || a.created_at))
      .map(p => ({ ...p, division_name: this.getDivisionName(p.division_id) }));
  }

  createProgramme(progData) {
    const maxId = this.programmes.reduce((max, p) => Math.max(max, p.id), 0);
    const prog = {
      id: maxId + 1,
      ...progData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.programmes.push(prog);
    this._persist();
    this._logAudit('system', 'create_programme', `Created programme: ${prog.title}`);
    return prog;
  }

  updateProgramme(id, updates) {
    const idx = this.programmes.findIndex(p => p.id === id);
    if (idx === -1) return null;
    updates.updated_at = new Date().toISOString();
    this.programmes[idx] = { ...this.programmes[idx], ...updates };
    this._persist();
    return this.programmes[idx];
  }

  deleteProgramme(id) {
    const idx = this.programmes.findIndex(p => p.id === id);
    if (idx === -1) return false;
    this.programmes.splice(idx, 1);
    this._persist();
    return true;
  }

  // ============ ACTIVITIES ============

  getActivities(filters = {}) {
    let acts = [...this.activities];
    if (filters.operation_id) acts = acts.filter(a => a.operation_id === filters.operation_id);
    if (filters.programme_id) acts = acts.filter(a => a.programme_id === filters.programme_id);
    return acts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  createActivity(actData) {
    const maxId = this.activities.reduce((max, a) => Math.max(max, a.id), 0);
    const act = { id: maxId + 1, ...actData, created_at: new Date().toISOString() };
    this.activities.push(act);
    this._persist();
    return act;
  }

  // ============ MILESTONES ============

  getMilestonesForOperation(operationId) {
    return this.milestones.filter(m => m.operation_id === operationId)
      .sort((a, b) => new Date(a.target_date) - new Date(b.target_date));
  }

  createMilestone(milestoneData) {
    const maxId = this.milestones.reduce((max, m) => Math.max(max, m.id), 0);
    const ms = { id: maxId + 1, ...milestoneData, created_at: new Date().toISOString() };
    this.milestones.push(ms);
    this._persist();
    return ms;
  }

  updateMilestone(id, updates) {
    const idx = this.milestones.findIndex(m => m.id === id);
    if (idx === -1) return null;
    this.milestones[idx] = { ...this.milestones[idx], ...updates };
    this._persist();
    return this.milestones[idx];
  }

  deleteMilestone(id) {
    const idx = this.milestones.findIndex(m => m.id === id);
    if (idx === -1) return false;
    this.milestones.splice(idx, 1);
    this._persist();
    return true;
  }

  // ============ KPIs ============

  getKPIsForOperation(operationId) {
    return this.kpis.filter(k => k.operation_id === operationId)
      .sort((a, b) => a.id - b.id);
  }

  getAllKPIs() {
    return this.kpis.map(k => ({
      ...k,
      operation_name: this.getOperationName(k.operation_id),
      division_name: this.getDivisionName(this.getOperationDivision(k.operation_id))
    }));
  }

  createKPI(kpiData) {
    const maxId = this.kpis.reduce((max, k) => Math.max(max, k.id), 0);
    const kpi = { id: maxId + 1, ...kpiData, created_at: new Date().toISOString() };
    this.kpis.push(kpi);
    this._persist();
    return kpi;
  }

  updateKPI(id, updates) {
    const idx = this.kpis.findIndex(k => k.id === id);
    if (idx === -1) return null;
    this.kpis[idx] = { ...this.kpis[idx], ...updates };
    this._persist();
    return this.kpis[idx];
  }

  deleteKPI(id) {
    const idx = this.kpis.findIndex(k => k.id === id);
    if (idx === -1) return false;
    this.kpis.splice(idx, 1);
    this._persist();
    return true;
  }

  submitKPI(submissionData) {
    const maxId = this.kpiSubmissions.reduce((max, s) => Math.max(max, s.id), 0);
    const sub = { id: maxId + 1, ...submissionData, submitted_at: new Date().toISOString() };
    this.kpiSubmissions.push(sub);
    this._persist();
    
    // Update KPI actual value
    const kpi = this.kpis.find(k => k.id === submissionData.kpi_id);
    if (kpi) {
      kpi.actual_value = submissionData.actual_value;
      kpi.achievement_pct = kpi.target_value > 0 
        ? Math.round((submissionData.actual_value / kpi.target_value) * 100) 
        : 0;
      kpi.last_updated = new Date().toISOString();
      this._persist();
    }
    
    return sub;
  }

  getKPISubmissions(kpiId) {
    return this.kpiSubmissions.filter(s => s.kpi_id === kpiId)
      .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at));
  }

  // ============ FIELD REPORTS ============

  getFieldReports(filters = {}) {
    let reports = [...this.fieldReports];
    if (filters.operation_id) reports = reports.filter(r => r.operation_id === filters.operation_id);
    if (filters.programme_id) reports = reports.filter(r => r.programme_id === filters.programme_id);
    if (filters.reported_by) reports = reports.filter(r => r.reported_by === filters.reported_by);
    
    return reports.sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(r => ({
        ...r,
        operation_name: this.getOperationName(r.operation_id),
        programme_title: r.programme_id ? this.getProgrammeTitle(r.programme_id) : ''
      }));
  }

  getFieldReportsForOperation(operationId) {
    return this.fieldReports.filter(r => r.operation_id === operationId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  createFieldReport(reportData) {
    const maxId = this.fieldReports.reduce((max, r) => Math.max(max, r.id), 0);
    const report = { 
      id: maxId + 1, 
      ...reportData, 
      submitted_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.fieldReports.push(report);
    this._persist();
    
    this._createNotification({
      type: 'field_report',
      title: `Laporan lapangan baru: ${report.operation_name || report.operation_id}`,
      message: `Laporan telah dihantar oleh ${report.reported_by}`,
      severity: 'info',
      related_id: report.id,
      related_type: 'field_report'
    });
    
    return report;
  }

  // ============ EVIDENCE ============

  getEvidenceForOperation(operationId) {
    return this.evidenceAttachments.filter(e => e.operation_id === operationId)
      .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at));
  }

  addEvidence(evidence) {
    const maxId = this.evidenceAttachments.reduce((max, e) => Math.max(max, e.id), 0);
    const ev = { 
      id: maxId + 1, 
      ...evidence, 
      submitted_at: new Date().toISOString() 
    };
    this.evidenceAttachments.push(ev);
    this._persist();
    return ev;
  }

  // ============ SOCIAL MEDIA ============

  getSocialMediaReports(filters = {}) {
    let reports = [...this.socialMediaReports];
    if (filters.operation_id) reports = reports.filter(r => r.operation_id === filters.operation_id);
    if (filters.platform) reports = reports.filter(r => r.platform === filters.platform);
    if (filters.reported_by) reports = reports.filter(r => r.reported_by === filters.reported_by);
    
    return reports.sort((a, b) => new Date(b.publish_date) - new Date(a.publish_date))
      .map(r => ({
        ...r,
        operation_name: this.getOperationName(r.operation_id)
      }));
  }

  createSocialMediaReport(reportData) {
    const maxId = this.socialMediaReports.reduce((max, r) => Math.max(max, r.id), 0);
    const report = { 
      id: maxId + 1, 
      ...reportData, 
      submitted_at: new Date().toISOString() 
    };
    this.socialMediaReports.push(report);
    this._persist();
    return report;
  }

  // ============ NOTIFICATIONS ============

  getNotifications(filters = {}) {
    let notifs = [...this.notifications];
    if (filters.unread) notifs = notifs.filter(n => !n.read);
    if (filters.type) notifs = notifs.filter(n => n.type === filters.type);
    if (filters.severity) notifs = notifs.filter(n => n.severity === filters.severity);
    
    return notifs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  getUnreadCount() {
    return this.notifications.filter(n => !n.read).length;
  }

  markNotificationRead(id) {
    const n = this.notifications.find(n => n.id === id);
    if (n) {
      n.read = true;
      this._persist();
    }
  }

  markAllNotificationsRead() {
    this.notifications.forEach(n => n.read = true);
    this._persist();
  }

  clearNotifications() {
    this.notifications = [];
    this._persist();
  }

  // ============ Lookup Helpers ============

  getDivisionName(id) {
    const d = this.divisions.find(d => d.id === id);
    return d ? d.name : '';
  }

  getDivisionCode(id) {
    const d = this.divisions.find(d => d.id === id);
    return d ? d.code : '';
  }

  getCampaignName(id) {
    const c = this.campaignTypes.find(c => c.id === id);
    return c ? c.name : '';
  }

  getProjectOwnerName(id) {
    const p = this.projectOwners.find(p => p.id === id);
    return p ? p.name : '';
  }

  getOperatorName(id) {
    const o = this.operators.find(o => o.id === id);
    return o ? o.name : '';
  }

  getOperationName(id) {
    const o = this.operations.find(o => o.id === id);
    return o ? o.name : '';
  }

  getOperationDivision(operationId) {
    const o = this.operations.find(o => o.id === operationId);
    return o ? o.division_id : null;
  }

  getProgrammeTitle(id) {
    const p = this.programmes.find(p => p.id === id);
    return p ? p.title : '';
  }

  // ============ Division Lookups ============

  getDivisions() {
    return this.divisions;
  }

  getCampaignTypes() {
    return this.campaignTypes;
  }

  getProjectOwners() {
    return this.projectOwners;
  }

  getOperators() {
    return this.operators;
  }

  // ============ Dashboard Analytics ============

  getDashboardStats() {
    const ops = this.operations;
    const total = ops.length;
    
    const statusCounts = {
      not_started: ops.filter(o => o.status === 'not_started').length,
      in_progress: ops.filter(o => o.status === 'in_progress').length,
      pending_approval: ops.filter(o => o.status === 'pending_approval').length,
      completed: ops.filter(o => o.status === 'completed').length,
      delayed: ops.filter(o => o.status === 'delayed').length,
      on_hold: ops.filter(o => o.status === 'on_hold').length
    };
    
    const noOperator = ops.filter(o => !o.operator_id || o.operator_id === 0).length;
    const needsAttention = ops.filter(o => o.status === 'delayed' || o.status === 'on_hold').length;
    const avgProgress = total > 0 ? Math.round(ops.reduce((s, o) => s + o.progress, 0) / total) : 0;
    
    // Division breakdown
    const divisionStats = this.divisions.map(div => {
      const divOps = ops.filter(o => o.division_id === div.id);
      const divProgress = divOps.length > 0 
        ? Math.round(divOps.reduce((s, o) => s + o.progress, 0) / divOps.length) 
        : 0;
      return {
        division_id: div.id,
        division_name: div.name,
        total: divOps.length,
        completed: divOps.filter(o => o.status === 'completed').length,
        in_progress: divOps.filter(o => o.status === 'in_progress').length,
        not_started: divOps.filter(o => o.status === 'not_started').length,
        delayed: divOps.filter(o => o.status === 'delayed').length,
        progress: divProgress
      };
    });

    return {
      total,
      divisions: this.divisions.length,
      active: statusCounts.in_progress + statusCounts.pending_approval,
      completed: statusCounts.completed,
      pending: statusCounts.not_started,
      delayed: statusCounts.delayed,
      on_hold: statusCounts.on_hold,
      noOperator,
      needsAttention,
      avgProgress,
      statusCounts,
      divisionStats
    };
  }

  // ============ Report Generation ============

  getRecentActivities(limit = 20) {
    const activities = [];
    
    // Status changes
    this.statusHistory.slice(-limit).forEach(sh => {
      const op = this.operations.find(o => o.id === sh.operation_id);
      activities.push({
        type: 'status_change',
        description: `Status ${op ? op.name : '#'+sh.operation_id}: ${sh.old_status} → ${sh.new_status}`,
        user: sh.changed_by,
        timestamp: sh.changed_at
      });
    });
    
    // KPI submissions
    this.kpiSubmissions.slice(-limit).forEach(ks => {
      const kpi = this.kpis.find(k => k.id === ks.kpi_id);
      activities.push({
        type: 'kpi_update',
        description: `KPI dikemaskini: ${kpi ? kpi.name : '#'+ks.kpi_id} = ${ks.actual_value}`,
        user: ks.submitted_by || 'system',
        timestamp: ks.submitted_at
      });
    });
    
    // Field reports
    this.fieldReports.slice(-limit).forEach(fr => {
      activities.push({
        type: 'field_report',
        description: `Laporan lapangan: ${fr.operation_name || '#'+fr.operation_id}`,
        user: fr.reported_by,
        timestamp: fr.submitted_at
      });
    });
    
    // Programme additions  
    this.programmes.slice(-limit).forEach(p => {
      activities.push({
        type: 'programme',
        description: `Program baru: ${p.title}`,
        user: p.created_by || 'system',
        timestamp: p.created_at
      });
    });

    // Evidence uploads
    this.evidenceAttachments.slice(-limit).forEach(e => {
      activities.push({
        type: 'evidence',
        description: `Dokumen dimuat naik: ${e.file_name || e.description}`,
        user: e.uploaded_by || 'system',
        timestamp: e.submitted_at
      });
    });

    // Audit logs
    this.auditLogs.slice(-20).forEach(log => {
      activities.push({
        type: 'audit',
        description: `${log.action}: ${log.details}`,
        user: log.user,
        timestamp: log.timestamp
      });
    });

    return activities
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  getUpcomingDeadlines(limit = 10) {
    const now = new Date();
    return this.operations
      .filter(o => o.taqwim && o.status !== 'completed')
      .map(o => ({
        ...o,
        deadline: new Date(o.taqwim),
        daysRemaining: Math.ceil((new Date(o.taqwim) - now) / (1000 * 60 * 60 * 24))
      }))
      .sort((a, b) => a.daysRemaining - b.daysRemaining)
      .slice(0, limit);
  }

  // ============ Reset ============

  resetDatabase() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.initialized = false;
    this.init();
    return true;
  }

  // ============ Export ============

  exportToJSON() {
    return JSON.stringify(localStorage.getItem(this.STORAGE_KEY));
  }

  operationsToCSV() {
    const ops = this.getOperations();
    const headers = ['Bil.', 'Bahagian', 'Kempen', 'Operasi', 'Project Owner', 'Operator', 'Wakil PKR', 'Wakil DAP', 'Wakil AMANAH', 'Taqwim', 'Status', 'Progress (%)'];
    const rows = ops.map(op => [
      op.id,
      op.division_name,
      op.campaign_name,
      op.name,
      op.project_owner_name,
      op.operator_name,
      op.wakil_pkr || '',
      op.wakil_dap || '',
      op.wakil_amanah || '',
      op.taqwim || '',
      op.status,
      op.progress
    ]);
    
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    return csv;
  }
}

// Global database instance
const db = new PRU16Database();