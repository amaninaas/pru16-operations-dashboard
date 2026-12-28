/**
 * PRU16 Supabase Database Adapter
 * Replaces localStorage with Supabase PostgreSQL
 * Same API as PRU16Database for drop-in compatibility
 */

class SupabaseDatabase {
  constructor() {
    this.supabaseUrl = 'https://apyxdipsbfzmueabknzs.supabase.co';
    this.supabaseKey = 'sb_publishable_p3eqhHOPlIPjKyDdhdSrcQ_ylRfl9De';
    this.supabase = null;
    this.initialized = false;
    this.cache = {};
    this.currentUser = null;
  }

  init() {
    if (this.initialized) return;
    this.supabase = window.supabase.createClient(this.supabaseUrl, this.supabaseKey, {
      auth: { persistSession: true, autoRefreshToken: true }
    });
    this.initialized = true;
  }

  async ensureLoggedIn() {
    const { data: { session } } = await this.supabase.auth.getSession();
    if (!session) return false;
    this.currentUser = session.user;
    return true;
  }

  // ============ AUTH ============

  async authenticate(username, password) {
    // Try to sign in with Supabase Auth
    // Since users are created with email = username@ph.gov.my format
    const email = `${username}@ph.gov.my`;
    
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email: email,
      password: password
    });
    
    if (error || !data.user) {
      return null;
    }
    
    // Get profile
    const { data: profile } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();
    
    if (!profile) return null;
    
    this.currentUser = data.user;
    
    // Log audit
    await this._logAudit(profile.name, 'login', `User ${profile.name} logged in`);
    
    return {
      session: { userId: data.user.id, username: profile.username, name: profile.name, role: profile.role },
      user: profile
    };
  }

  async logout(username) {
    await this._logAudit(username, 'logout', 'User logged out');
    await this.supabase.auth.signOut();
    this.currentUser = null;
  }

  async getCurrentSession() {
    const { data: { session } } = await this.supabase.auth.getSession();
    if (!session) return null;
    
    const { data: profile } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();
    
    if (!profile) return null;
    
    return {
      userId: session.user.id,
      username: profile.username,
      name: profile.name,
      role: profile.role
    };
  }

  // ============ LOOKUP HELPERS ============

  async _getCache(table) {
    if (!this.cache[table]) {
      const { data } = await this.supabase.from(table).select('*');
      this.cache[table] = data || [];
      // Refresh cache every 5 minutes
      setTimeout(() => delete this.cache[table], 5 * 60 * 1000);
    }
    return this.cache[table];
  }

  async getDivisionName(id) {
    const items = await this._getCache('divisions');
    const d = items.find(d => d.id === id);
    return d ? d.name : '';
  }

  async getDivisionCode(id) {
    const items = await this._getCache('divisions');
    const d = items.find(d => d.id === id);
    return d ? d.code : '';
  }

  async getCampaignName(id) {
    const items = await this._getCache('campaign_types');
    const c = items.find(c => c.id === id);
    return c ? c.name : '';
  }

  async getProjectOwnerName(id) {
    const items = await this._getCache('project_owners');
    const p = items.find(p => p.id === id);
    return p ? p.name : '';
  }

  async getOperatorName(id) {
    const items = await this._getCache('operators');
    const o = items.find(o => o.id === id);
    return o ? o.name : '';
  }

  async getOperationName(id) {
    const { data } = await this.supabase.from('operations').select('name').eq('id', id).single();
    return data ? data.name : '';
  }

  // ============ OPERATIONS ============

  async getOperations(filters = {}) {
    let query = this.supabase.from('operations').select('*');
    
    if (filters.division_id) query = query.eq('division_id', filters.division_id);
    if (filters.campaign_type_id) query = query.eq('campaign_type_id', filters.campaign_type_id);
    if (filters.project_owner_id) query = query.eq('project_owner_id', filters.project_owner_id);
    if (filters.operator_id) query = query.eq('operator_id', filters.operator_id);
    if (filters.status) query = query.eq('status', filters.status);
    if (filters.search) query = query.ilike('name', `%${filters.search}%`);
    
    query = query.order('id', { ascending: true });
    
    const { data, error } = await query;
    if (error) throw error;
    
    // Attach related data
    const enriched = [];
    for (const op of (data || [])) {
      enriched.push({
        ...op,
        division_name: await this.getDivisionName(op.division_id),
        campaign_name: await this.getCampaignName(op.campaign_type_id),
        project_owner_name: await this.getProjectOwnerName(op.project_owner_id),
        operator_name: await this.getOperatorName(op.operator_id)
      });
    }
    
    return enriched;
  }

  async getOperation(id) {
    const { data: op, error } = await this.supabase
      .from('operations')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !op) return null;
    
    // Get related data
    const [kpis, milestones, programmes, fieldReports, evidence] = await Promise.all([
      this.getKPIsForOperation(id),
      this.getMilestonesForOperation(id),
      this.getProgrammesForOperation(id),
      this.getFieldReportsForOperation(id),
      this.getEvidenceForOperation(id)
    ]);
    
    return {
      ...op,
      division_name: await this.getDivisionName(op.division_id),
      campaign_name: await this.getCampaignName(op.campaign_type_id),
      project_owner_name: await this.getProjectOwnerName(op.project_owner_id),
      operator_name: await this.getOperatorName(op.operator_id),
      kpis, milestones, programmes, fieldReports, evidence
    };
  }

  async createOperation(opData) {
    const { data, error } = await this.supabase
      .from('operations')
      .insert([{ ...opData, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }])
      .select()
      .single();
    
    if (error) throw error;
    
    await this._logAudit('system', 'create_operation', `Created operation: ${opData.name}`);
    await this._createNotification({
      type: 'info',
      title: `Operasi baru: ${opData.name}`,
      message: `Operasi baru telah ditambah dalam sistem.`,
      severity: 'info',
      related_id: data.id,
      related_type: 'operation'
    });
    
    return data;
  }

  async updateOperation(id, updates) {
    // Get old status for tracking
    const { data: old } = await this.supabase.from('operations').select('status').eq('id', id).single();
    
    updates.updated_at = new Date().toISOString();
    
    const { data, error } = await this.supabase
      .from('operations')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    // Track status changes
    if (updates.status && old && updates.status !== old.status) {
      await this.supabase.from('status_history').insert([{
        operation_id: id,
        old_status: old.status,
        new_status: updates.status,
        changed_by: 'system',
        changed_at: new Date().toISOString()
      }]);
      
      await this._createNotification({
        type: 'status_change',
        title: `Status berubah: ${data.name}`,
        message: `Status bertukar daripada ${old.status} kepada ${updates.status}`,
        severity: updates.status === 'completed' ? 'success' : updates.status === 'delayed' ? 'critical' : 'info',
        related_id: id,
        related_type: 'operation'
      });
    }
    
    return data;
  }

  async deleteOperation(id) {
    const { error } = await this.supabase.from('operations').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  // ============ PROGRAMMES ============

  async getProgrammes(filters = {}) {
    let query = this.supabase.from('programmes').select('*');
    if (filters.operation_id) query = query.eq('operation_id', filters.operation_id);
    if (filters.division_id) query = query.eq('division_id', filters.division_id);
    if (filters.status) query = query.eq('status', filters.status);
    query = query.order('created_at', { ascending: false });
    
    const { data } = await query;
    
    const enriched = [];
    for (const p of (data || [])) {
      enriched.push({
        ...p,
        operation_name: p.operation_id ? await this.getOperationName(p.operation_id) : '',
        division_name: p.division_id ? await this.getDivisionName(p.division_id) : ''
      });
    }
    return enriched;
  }

  async getProgrammesForOperation(operationId) {
    const { data } = await this.supabase
      .from('programmes')
      .select('*')
      .eq('operation_id', operationId)
      .order('created_at', { ascending: false });
    
    const enriched = [];
    for (const p of (data || [])) {
      enriched.push({
        ...p,
        division_name: p.division_id ? await this.getDivisionName(p.division_id) : ''
      });
    }
    return enriched;
  }

  async createProgramme(progData) {
    const { data, error } = await this.supabase
      .from('programmes')
      .insert([{ ...progData, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }])
      .select()
      .single();
    if (error) throw error;
    await this._logAudit('system', 'create_programme', `Created programme: ${progData.title}`);
    return data;
  }

  async updateProgramme(id, updates) {
    updates.updated_at = new Date().toISOString();
    const { data, error } = await this.supabase.from('programmes').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async deleteProgramme(id) {
    await this.supabase.from('programmes').delete().eq('id', id);
    return true;
  }

  // ============ MILESTONES ============

  async getMilestonesForOperation(operationId) {
    const { data } = await this.supabase
      .from('milestones')
      .select('*')
      .eq('operation_id', operationId)
      .order('target_date', { ascending: true });
    return data || [];
  }

  async createMilestone(milestoneData) {
    const { data, error } = await this.supabase.from('milestones').insert([milestoneData]).select().single();
    if (error) throw error;
    return data;
  }

  async updateMilestone(id, updates) {
    const { data, error } = await this.supabase.from('milestones').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async deleteMilestone(id) {
    await this.supabase.from('milestones').delete().eq('id', id);
    return true;
  }

  // ============ KPIs ============

  async getKPIsForOperation(operationId) {
    const { data } = await this.supabase
      .from('kpis')
      .select('*')
      .eq('operation_id', operationId)
      .order('id', { ascending: true });
    return data || [];
  }

  async getAllKPIs() {
    const { data } = await this.supabase.from('kpis').select('*');
    const enriched = [];
    for (const k of (data || [])) {
      enriched.push({
        ...k,
        operation_name: await this.getOperationName(k.operation_id),
        division_name: await this.getDivisionName(
          (await this.supabase.from('operations').select('division_id').eq('id', k.operation_id).single()).data?.division_id
        )
      });
    }
    return enriched;
  }

  async createKPI(kpiData) {
    const { data, error } = await this.supabase.from('kpis').insert([kpiData]).select().single();
    if (error) throw error;
    return data;
  }

  async updateKPI(id, updates) {
    const { data, error } = await this.supabase.from('kpis').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async deleteKPI(id) {
    await this.supabase.from('kpis').delete().eq('id', id);
    return true;
  }

  async submitKPI(submissionData) {
    const { data, error } = await this.supabase.from('kpi_submissions').insert([submissionData]).select().single();
    if (error) throw error;
    
    // Update KPI actual value
    const kpi = await this.supabase.from('kpis').select('*').eq('id', submissionData.kpi_id).single();
    if (kpi.data) {
      const pct = kpi.data.target_value > 0 ? Math.round((submissionData.actual_value / kpi.data.target_value) * 100) : 0;
      await this.supabase.from('kpis').update({
        actual_value: submissionData.actual_value,
        achievement_pct: pct,
        last_updated: new Date().toISOString()
      }).eq('id', submissionData.kpi_id);
    }
    
    return data;
  }

  async getKPISubmissions(kpiId) {
    const { data } = await this.supabase
      .from('kpi_submissions')
      .select('*')
      .eq('kpi_id', kpiId)
      .order('submitted_at', { ascending: false });
    return data || [];
  }

  // ============ FIELD REPORTS ============

  async getFieldReports(filters = {}) {
    let query = this.supabase.from('field_reports').select('*');
    if (filters.operation_id) query = query.eq('operation_id', filters.operation_id);
    if (filters.reported_by) query = query.eq('reported_by', filters.reported_by);
    query = query.order('date', { ascending: false });
    
    const { data } = await query;
    const enriched = [];
    for (const r of (data || [])) {
      enriched.push({
        ...r,
        operation_name: r.operation_id ? await this.getOperationName(r.operation_id) : ''
      });
    }
    return enriched;
  }

  async getFieldReportsForOperation(operationId) {
    const { data } = await this.supabase
      .from('field_reports')
      .select('*')
      .eq('operation_id', operationId)
      .order('date', { ascending: false });
    return data || [];
  }

  async createFieldReport(reportData) {
    const { data, error } = await this.supabase
      .from('field_reports')
      .insert([{ ...reportData, submitted_at: new Date().toISOString(), updated_at: new Date().toISOString() }])
      .select()
      .single();
    if (error) throw error;
    
    await this._createNotification({
      type: 'field_report',
      title: `Laporan lapangan baru`,
      message: `Laporan telah dihantar oleh ${reportData.reported_by}`,
      severity: 'info',
      related_id: data.id,
      related_type: 'field_report'
    });
    
    return data;
  }

  // ============ EVIDENCE ============

  async getEvidenceForOperation(operationId) {
    const { data } = await this.supabase
      .from('evidence_attachments')
      .select('*')
      .eq('operation_id', operationId)
      .order('submitted_at', { ascending: false });
    return data || [];
  }

  async addEvidence(evidence) {
    const { data, error } = await this.supabase.from('evidence_attachments').insert([evidence]).select().single();
    if (error) throw error;
    return data;
  }

  // ============ SOCIAL MEDIA ============

  async getSocialMediaReports(filters = {}) {
    let query = this.supabase.from('social_media_reports').select('*');
    if (filters.operation_id) query = query.eq('operation_id', filters.operation_id);
    if (filters.platform) query = query.eq('platform', filters.platform);
    query = query.order('publish_date', { ascending: false });
    
    const { data } = await query;
    const enriched = [];
    for (const r of (data || [])) {
      enriched.push({
        ...r,
        operation_name: r.operation_id ? await this.getOperationName(r.operation_id) : ''
      });
    }
    return enriched;
  }

  async createSocialMediaReport(reportData) {
    const { data, error } = await this.supabase.from('social_media_reports').insert([reportData]).select().single();
    if (error) throw error;
    return data;
  }

  async deleteSocialMediaReport(id) {
    await this.supabase.from('social_media_reports').delete().eq('id', id);
    return true;
  }

  // ============ NOTIFICATIONS ============

  async getNotifications(filters = {}) {
    let query = this.supabase.from('notifications').select('*');
    if (filters.unread) query = query.eq('read', false);
    if (filters.type) query = query.eq('type', filters.type);
    if (filters.severity) query = query.eq('severity', filters.severity);
    query = query.order('created_at', { ascending: false });
    
    const { data } = await query;
    return data || [];
  }

  async getUnreadCount() {
    const { count } = await this.supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('read', false);
    return count || 0;
  }

  async markNotificationRead(id) {
    await this.supabase.from('notifications').update({ read: true }).eq('id', id);
  }

  async markAllNotificationsRead() {
    await this.supabase.from('notifications').update({ read: true }).eq('read', false);
  }

  async clearNotifications() {
    await this.supabase.from('notifications').delete().neq('id', 0);
  }

  // ============ DIVISION LOOKUPS ============

  async getDivisions() { return this._getCache('divisions'); }
  async getCampaignTypes() { return this._getCache('campaign_types'); }
  async getProjectOwners() { return this._getCache('project_owners'); }
  async getOperators() { return this._getCache('operators'); }
  async getUsers() {
    const { data } = await this.supabase.from('profiles').select('*').order('created_at');
    return data || [];
  }

  async getUser(id) {
    const { data } = await this.supabase.from('profiles').select('*').eq('id', id).single();
    return data;
  }

  async createUser(userData) {
    // Users are created via Supabase Auth admin API, not here
    // This is a placeholder for profile creation after auth signup
    const { data, error } = await this.supabase.from('profiles').insert([userData]).select().single();
    if (error) throw error;
    return data;
  }

  async updateUser(id, updates) {
    const { data, error } = await this.supabase.from('profiles').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async deleteUser(id) {
    await this.supabase.from('profiles').delete().eq('id', id);
    return true;
  }

  // ============ DASHBOARD STATS ============

  async getDashboardStats() {
    const { data: ops } = await this.supabase.from('operations').select('*');
    const { data: divisions } = await this.supabase.from('divisions').select('*');
    
    const total = ops ? ops.length : 0;
    
    const statusCounts = {
      not_started: ops ? ops.filter(o => o.status === 'not_started').length : 0,
      in_progress: ops ? ops.filter(o => o.status === 'in_progress').length : 0,
      pending_approval: ops ? ops.filter(o => o.status === 'pending_approval').length : 0,
      completed: ops ? ops.filter(o => o.status === 'completed').length : 0,
      delayed: ops ? ops.filter(o => o.status === 'delayed').length : 0,
      on_hold: ops ? ops.filter(o => o.status === 'on_hold').length : 0
    };
    
    const noOperator = ops ? ops.filter(o => !o.operator_id).length : 0;
    const needsAttention = ops ? ops.filter(o => o.status === 'delayed' || o.status === 'on_hold').length : 0;
    const avgProgress = total > 0 ? Math.round(ops.reduce((s, o) => s + o.progress, 0) / total) : 0;
    
    const divisionStats = [];
    for (const div of (divisions || [])) {
      const divOps = ops ? ops.filter(o => o.division_id === div.id) : [];
      const divProgress = divOps.length > 0
        ? Math.round(divOps.reduce((s, o) => s + o.progress, 0) / divOps.length)
        : 0;
      divisionStats.push({
        division_id: div.id,
        division_name: div.name,
        total: divOps.length,
        completed: divOps.filter(o => o.status === 'completed').length,
        in_progress: divOps.filter(o => o.status === 'in_progress').length,
        not_started: divOps.filter(o => o.status === 'not_started').length,
        delayed: divOps.filter(o => o.status === 'delayed').length,
        progress: divProgress
      });
    }
    
    return {
      total, divisions: divisions ? divisions.length : 0,
      active: statusCounts.in_progress + statusCounts.pending_approval,
      completed: statusCounts.completed,
      pending: statusCounts.not_started,
      delayed: statusCounts.delayed,
      on_hold: statusCounts.on_hold,
      noOperator, needsAttention, avgProgress,
      statusCounts, divisionStats
    };
  }

  // ============ ACTIVITIES ============

  async getRecentActivities(limit = 20) {
    const activities = [];
    
    // Status changes
    const { data: statusChanges } = await this.supabase
      .from('status_history')
      .select('*')
      .order('changed_at', { ascending: false })
      .limit(limit);
    
    for (const sh of (statusChanges || [])) {
      const opName = await this.getOperationName(sh.operation_id);
      activities.push({
        type: 'status_change',
        description: `Status ${opName || '#'+sh.operation_id}: ${sh.old_status} → ${sh.new_status}`,
        user: sh.changed_by,
        timestamp: sh.changed_at
      });
    }
    
    // Audit logs
    const { data: auditLogs } = await this.supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    
    for (const log of (auditLogs || [])) {
      activities.push({
        type: 'audit',
        description: `${log.action}: ${log.details}`,
        user: log.user_name,
        timestamp: log.created_at
      });
    }
    
    // Field reports
    const { data: fieldReports } = await this.supabase
      .from('field_reports')
      .select('*')
      .order('submitted_at', { ascending: false })
      .limit(limit);
    
    for (const fr of (fieldReports || [])) {
      activities.push({
        type: 'field_report',
        description: `Laporan lapangan: ${fr.activity_description || ''}`,
        user: fr.reported_by,
        timestamp: fr.submitted_at
      });
    }
    
    return activities
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  async getUpcomingDeadlines(limit = 10) {
    const { data: ops } = await this.supabase
      .from('operations')
      .select('*')
      .neq('status', 'completed')
      .not('taqwim', 'is', null)
      .order('taqwim', { ascending: true })
      .limit(limit);
    
    const now = new Date();
    const enriched = [];
    for (const op of (ops || [])) {
      enriched.push({
        ...op,
        deadline: new Date(op.taqwim),
        daysRemaining: Math.ceil((new Date(op.taqwim) - now) / (1000 * 60 * 60 * 24)),
        operator_name: await this.getOperatorName(op.operator_id)
      });
    }
    return enriched;
  }

  // ============ EXPORT ============

  async operationsToCSV() {
    const ops = await this.getOperations();
    const headers = ['Bil.', 'Bahagian', 'Kempen', 'Operasi', 'Project Owner', 'Operator', 'Wakil PKR', 'Wakil DAP', 'Wakil AMANAH', 'Taqwim', 'Status', 'Progress (%)'];
    const rows = ops.map(op => [
      op.id, op.division_name, op.campaign_name, op.name,
      op.project_owner_name, op.operator_name,
      op.wakil_pkr || '', op.wakil_dap || '', op.wakil_amanah || '',
      op.taqwim || '', op.status, op.progress
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    return csv;
  }

  // ============ INTERNAL HELPERS ============

  async _logAudit(user, action, details = '') {
    await this.supabase.from('audit_logs').insert([{
      user_name: user,
      action: action,
      details: details,
      created_at: new Date().toISOString()
    }]);
  }

  async _createNotification(notification) {
    await this.supabase.from('notifications').insert([{
      ...notification,
      read: false,
      created_at: new Date().toISOString()
    }]);
  }
}

// Global database instance
const db = new SupabaseDatabase();