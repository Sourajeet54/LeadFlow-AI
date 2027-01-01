import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from 'recharts'

import './App.css'

const API_URL = 'https://leadflow-ai-backend-d93e.onrender.com/api/leads/'
const COLORS = ['#6366f1', '#f59e0b', '#ef4444', '#10b981']

function App() {
  const [leads, setLeads] = useState([])
  const [filteredLeads, setFilteredLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [tableLoading, setTableLoading] = useState(false)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [refreshKey, setRefreshKey] = useState(0)

  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedLead, setSelectedLead] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [busyLeadId, setBusyLeadId] = useState(null)

  // Edit Lead state
  const [isEditingLead, setIsEditingLead] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    requirements: '',
    budget: '',
  })

  // Lead activity timeline state
  const [activities, setActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(false)
  const [activityError, setActivityError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    requirements: '',
    budget: '',
  })

  // Fetch all leads for dashboard statistics and charts
  const fetchLeads = async () => {
    try {
      setError('')

      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to fetch leads.')
      }

      const data = await response.json()

      const leadList = Array.isArray(data)
        ? data
        : data.leads || []

      setLeads(leadList)
    } catch (err) {
      console.error('Fetch leads error:', err)
      setError(
        'Backend connection failed. Make sure your FastAPI server is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Fetch filtered and sorted leads from backend
  const fetchFilteredLeads = async () => {
    try {
      setTableLoading(true)

      const params = new URLSearchParams()

      if (search.trim()) {
        params.append('search', search.trim())
      }

      if (categoryFilter !== 'all') {
        params.append('category', categoryFilter)
      }

      if (priorityFilter !== 'all') {
        params.append('priority', priorityFilter)
      }

      params.append('sort_by', sortBy)

      const response = await fetch(`${API_URL}?${params.toString()}`)

      if (!response.ok) {
        throw new Error('Unable to load filtered leads.')
      }

      const data = await response.json()

      setFilteredLeads(
        Array.isArray(data) ? data : data.leads || []
      )
    } catch (err) {
      console.error('Filter error:', err)
      setError('Unable to load filtered leads.')
    } finally {
      setTableLoading(false)
    }
  }

  // Initial dashboard loading
  useEffect(() => {
    fetchLeads()
  }, [])

  // Automatically update table whenever filters change
  useEffect(() => {
    fetchFilteredLeads()
  }, [search, categoryFilter, priorityFilter, sortBy, refreshKey])

  // Refresh dashboard
  const handleRefresh = async () => {
    await fetchLeads()
    setRefreshKey((previous) => previous + 1)
  }

  // Update a lead's status in the backend and refresh the dashboard.
  const handleStatusChange = async (lead, newStatus) => {
    const leadId = lead.lead_id || lead.id

    if (!leadId || newStatus === (lead.status || 'New')) return

    try {
      setBusyLeadId(leadId)
      setError('')

      const response = await fetch(`${API_URL}${leadId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || 'Unable to update lead status.'
        )
      }

      const updatedLead = {
        ...lead,
        ...(data.lead || data),
        status: newStatus,
      }

      setLeads((previous) =>
        previous.map((item) =>
          (item.lead_id || item.id) === leadId
            ? { ...item, ...updatedLead }
            : item
        )
      )

      setFilteredLeads((previous) =>
        previous.map((item) =>
          (item.lead_id || item.id) === leadId
            ? { ...item, ...updatedLead }
            : item
        )
      )

      setSelectedLead((previous) =>
        previous && (previous.lead_id || previous.id) === leadId
          ? { ...previous, ...updatedLead }
          : previous
      )

      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      console.error('Update status error:', err)
      setError(err.message || 'Unable to update lead status.')
    } finally {
      setBusyLeadId(null)
    }
  }

  // Delete a lead after user confirmation
  const handleDeleteLead = async (lead) => {
    const leadId = lead.lead_id || lead.id

    if (!leadId) {
      setError('Cannot delete this lead because its ID is missing.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${lead.name || 'this lead'}? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      setBusyLeadId(leadId)
      setError('')

      const response = await fetch(`${API_URL}${leadId}`, {
        method: 'DELETE',
        headers: {
          accept: 'application/json',
        },
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(
          data.detail || data.message || 'Unable to delete lead.'
        )
      }

      setLeads((previous) =>
        previous.filter(
          (item) => (item.lead_id || item.id) !== leadId
        )
      )

      setFilteredLeads((previous) =>
        previous.filter(
          (item) => (item.lead_id || item.id) !== leadId
        )
      )

      setSelectedLead((previous) =>
        previous && (previous.lead_id || previous.id) === leadId
          ? null
          : previous
      )

      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      console.error('Delete lead error:', err)
      setError(err.message || 'Unable to delete lead.')
    } finally {
      setBusyLeadId(null)
    }
  }

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Add new lead and qualify through backend
  const handleAddLead = async (e) => {
    e.preventDefault()

    try {
      setSubmitting(true)
      setError('')

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          budget: Number(formData.budget),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || 'Failed to add lead.'
        )
      }

      await fetchLeads()

      setRefreshKey((previous) => previous + 1)

      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        requirements: '',
        budget: '',
      })

      setShowAddModal(false)
    } catch (err) {
      setError(err.message || 'Something went wrong while adding the lead.')
      console.error('Add lead error:', err)
    } finally {
      setSubmitting(false)
    }
  }

  // Start editing the currently selected lead
  const handleStartEdit = () => {
    if (!selectedLead) return

    setEditForm({
      name: selectedLead.name || '',
      email: selectedLead.email || '',
      phone: selectedLead.phone || '',
      company: selectedLead.company || '',
      requirements: selectedLead.requirements || '',
      budget: selectedLead.budget ?? '',
    })

    setIsEditingLead(true)
  }

  // Handle edit form input changes
  const handleEditInputChange = (e) => {
    const { name, value } = e.target
    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Save edited lead details
  const handleSaveLeadEdit = async (e) => {
    e.preventDefault()
    if (!selectedLead) return

    const leadId = selectedLead.lead_id || selectedLead.id
    if (!leadId) {
      setError('Cannot update this lead because its ID is missing.')
      return
    }

    try {
      setSavingEdit(true)
      setError('')

      const response = await fetch(`${API_URL}${leadId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          ...editForm,
          budget: editForm.budget === '' ? null : Number(editForm.budget),
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || 'Unable to update lead details.'
        )
      }

      const updatedLead = {
        ...selectedLead,
        ...(data.lead || data),
        ...editForm,
        budget: editForm.budget === '' ? null : Number(editForm.budget),
      }

      setSelectedLead(updatedLead)
      setIsEditingLead(false)

      await fetchLeads()
      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      console.error('Edit lead error:', err)
      setError(err.message || 'Unable to update lead details.')
    } finally {
      setSavingEdit(false)
    }
  }

  // Load activity history whenever the selected lead changes or is updated
  useEffect(() => {
    if (!selectedLead) {
      setActivities([])
      setActivityError('')
      return
    }

    const leadId = selectedLead.lead_id || selectedLead.id
    if (!leadId) {
      setActivities([])
      return
    }

    const fetchActivities = async () => {
      try {
        setActivitiesLoading(true)
        setActivityError('')

        const response = await fetch(`${API_URL}${leadId}/activities`)
        if (!response.ok) {
          throw new Error('Unable to load activity history.')
        }

        const data = await response.json()
        setActivities(data.activities || [])
      } catch (err) {
        console.error('Activity history error:', err)
        setActivityError('Unable to load activity history.')
      } finally {
        setActivitiesLoading(false)
      }
    }

    fetchActivities()
  }, [selectedLead?.lead_id, selectedLead?.id, refreshKey])

  // Dashboard statistics
  const totalLeads = leads.length

  const hotLeads = leads.filter(
    (lead) => String(lead.category || '').toLowerCase() === 'hot'
  ).length

  const warmLeads = leads.filter(
    (lead) => String(lead.category || '').toLowerCase() === 'warm'
  ).length

  const coldLeads = leads.filter(
    (lead) => String(lead.category || '').toLowerCase() === 'cold'
  ).length

  const averageScore = totalLeads
    ? Math.round(
        leads.reduce(
          (total, lead) => total + Number(lead.score || 0),
          0
        ) / totalLeads
      )
    : 0

  const categoryData = [
    { name: 'Hot', value: hotLeads },
    { name: 'Warm', value: warmLeads },
    { name: 'Cold', value: coldLeads },
  ].filter((item) => item.value > 0)

  const priorityData = [
    {
      priority: 'High',
      count: leads.filter(
        (lead) => String(lead.priority || '').toLowerCase() === 'high'
      ).length,
    },
    {
      priority: 'Medium',
      count: leads.filter(
        (lead) => String(lead.priority || '').toLowerCase() === 'medium'
      ).length,
    },
    {
      priority: 'Low',
      count: leads.filter(
        (lead) => String(lead.priority || '').toLowerCase() === 'low'
      ).length,
    },
  ]

  const scoreData = [
    {
      range: '0–25',
      count: leads.filter((lead) => Number(lead.score || 0) <= 25).length,
    },
    {
      range: '26–50',
      count: leads.filter(
        (lead) =>
          Number(lead.score || 0) > 25 &&
          Number(lead.score || 0) <= 50
      ).length,
    },
    {
      range: '51–75',
      count: leads.filter(
        (lead) =>
          Number(lead.score || 0) > 50 &&
          Number(lead.score || 0) <= 75
      ).length,
    },
    {
      range: '76–100',
      count: leads.filter((lead) => Number(lead.score || 0) > 75).length,
    },
  ]

  const trendData = useMemo(() => {
    const days = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)

      const dateKey = date.toLocaleDateString('en-CA')

      const count = leads.filter((lead) => {
        if (!lead.created_at) return false

        const leadDate = new Date(lead.created_at)
          .toLocaleDateString('en-CA')

        return leadDate === dateKey
      }).length

      days.push({
        day: date.toLocaleDateString('en-US', {
          weekday: 'short',
        }),
        leads: count,
      })
    }

    return days
  }, [leads])

  const getCategoryClass = (category) => {
    const value = String(category || 'cold').toLowerCase()

    if (value === 'hot') return 'hot'
    if (value === 'warm') return 'warm'
    return 'cold'
  }

  const getLeadDate = (lead) => {
    if (!lead.created_at) return 'Not available'

    const date = new Date(lead.created_at)

    if (Number.isNaN(date.getTime())) return 'Not available'

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const getLeadReasoning = (lead) => {
    return (
      lead.ai_reasoning ||
      lead.reasoning ||
      lead.analysis ||
      lead.ai_analysis ||
      'AI qualification information is not available for this lead.'
    )
  }

  const getNextAction = (lead) => {
    return (
      lead.recommended_action ||
      lead.next_action ||
      lead.action ||
      'Contact the lead to understand their requirements and schedule a follow-up.'
    )
  }

  const getInitials = (name) => {
    if (!name) return 'LD'

    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()
  }

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">LF</div>

          <div>
            <h2>
              LeadFlow <span>AI</span>
            </h2>
            <small>INTELLIGENT CRM</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <div className="nav-item active">
          <span>▦</span>
          Dashboard
        </div>

        <div className="nav-item">
          <span>♡</span>
          Lead Management
        </div>

        <div className="nav-item">
          <span>◷</span>
          Activity History
        </div>

        <p className="nav-label">SYSTEM</p>

        <div className="nav-item">
          <span>✦</span>
          AI Qualification
        </div>

        <div className="nav-item">
          <span>⚙</span>
          Settings
        </div>

        <div className="sidebar-bottom">
          <span className="status-dot"></span>
          Backend connection
          <strong>LIVE</strong>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOP HEADER */}
        <header className="topbar">

          <div>
            <p className="breadcrumb">
              Workspace / Dashboard
            </p>

            <h1>Dashboard Overview</h1>
          </div>

          <div className="topbar-right">

            <div className="live-indicator">
              <span className="status-dot"></span>
              SYSTEM LIVE
            </div>

            <div className="avatar">SA</div>

          </div>

        </header>

        {/* WELCOME SECTION */}
        <section className="welcome-section">

          <div>
            <p className="eyebrow">
              AI-POWERED LEAD INTELLIGENCE
            </p>

            <h2>Welcome to LeadFlow AI</h2>

            <p>
              Manage, qualify and convert your leads with intelligent
              AI-powered automation.
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={() => setShowAddModal(true)}
          >
            + Add New Lead
          </button>

        </section>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-top">
              Total Leads
              <span className="stat-icon purple">♡</span>
            </div>

            <h2>{totalLeads}</h2>
            <p>All registered leads</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              Hot Leads
              <span className="stat-icon red">🔥</span>
            </div>

            <h2>{hotLeads}</h2>
            <p>High conversion potential</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              Warm Leads
              <span className="stat-icon orange">☀</span>
            </div>

            <h2>{warmLeads}</h2>
            <p>Potential opportunities</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              Cold Leads
              <span className="stat-icon blue">❄</span>
            </div>

            <h2>{coldLeads}</h2>
            <p>Needs further nurturing</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              Average AI Score
              <span className="stat-icon green">✦</span>
            </div>

            <h2>
              {averageScore}
              <small>/100</small>
            </h2>

            <p>Average qualification score</p>
          </div>

        </section>

        {/* ANALYTICS */}
        <section className="analytics-section">

          <div className="section-heading analytics-heading">
            <div>
              <h2>Analytics Overview</h2>
              <p>Understand your lead performance at a glance.</p>
            </div>

            <div className="analytics-live">
              <span className="status-dot"></span>
              LIVE ANALYTICS
            </div>
          </div>

          <div className="analytics-grid">

            {/* CATEGORY CHART */}
            <div className="analytics-card">

              <div className="analytics-card-heading">
                <h3>Lead Distribution</h3>
                <p>Breakdown by AI lead category</p>
              </div>

              <div className="chart-container">

                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={85}
                        innerRadius={48}
                        paddingAngle={4}
                        label
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="chart-empty">
                    No lead data available
                  </div>
                )}

              </div>

            </div>

            {/* PRIORITY CHART */}
            <div className="analytics-card">

              <div className="analytics-card-heading">
                <h3>Lead Priority Analysis</h3>
                <p>Distribution by priority level</p>
              </div>

              <div className="chart-container">

                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priorityData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="priority" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />

                    <Bar
                      dataKey="count"
                      name="Leads"
                      fill="#6366f1"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>

              </div>

            </div>

            {/* SCORE CHART */}
            <div className="analytics-card">

              <div className="analytics-card-heading">
                <h3>AI Score Distribution</h3>
                <p>Lead qualification score ranges</p>
              </div>

              <div className="chart-container">

                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scoreData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="range" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />

                    <Bar
                      dataKey="count"
                      name="Leads"
                      fill="#8b5cf6"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>

              </div>

            </div>

            {/* TREND CHART */}
            <div className="analytics-card">

              <div className="analytics-card-heading">
                <h3>Lead Generation Trend</h3>
                <p>New leads created over the last seven days</p>
              </div>

              <div className="chart-container">

                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="day" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />

                    <Line
                      type="monotone"
                      dataKey="leads"
                      name="New Leads"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>

              </div>

            </div>

          </div>

        </section>

        {/* LEAD MANAGEMENT TABLE */}
        <section className="leads-section">

          <div className="section-heading">

            <div>
              <h2>Lead Management</h2>
              <p>View and manage your AI-qualified leads.</p>
            </div>

            <button
              className="refresh-btn"
              onClick={handleRefresh}
            >
              ↻ Refresh
            </button>

          </div>

          {/* SEARCH AND FILTER TOOLBAR */}
          <div className="table-toolbar">

            <input
              type="text"
              placeholder="Search by name, email or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="Hot">Hot Leads</option>
              <option value="Warm">Warm Leads</option>
              <option value="Cold">Cold Leads</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="score_desc">Highest Score</option>
              <option value="score_asc">Lowest Score</option>
              <option value="name_asc">Name A-Z</option>
              <option value="name_desc">Name Z-A</option>
            </select>

            <span>
              Showing {filteredLeads.length} of {totalLeads} leads
            </span>

          </div>

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>LEAD DETAILS</th>
                  <th>COMPANY</th>
                  <th>CATEGORY</th>
                  <th>PRIORITY</th>
                  <th>AI SCORE</th>
                  <th>STATUS</th>
                  <th>DATE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {loading || tableLoading ? (
                  <tr>
                    <td colSpan="8" className="empty-state">
                      Loading leads...
                    </td>
                  </tr>
                ) : filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-state">
                      No leads found.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead, index) => (
                    <tr
                      key={lead.id || lead.lead_id || lead.email || index}
                      className="clickable-row"
                      onClick={() => setSelectedLead(lead)}
                    >

                      <td>
                        <div className="lead-name">
                          {lead.name || 'Unnamed Lead'}
                        </div>

                        <div className="lead-email">
                          {lead.email || 'No email'}
                        </div>
                      </td>

                      <td>
                        {lead.company || 'N/A'}
                      </td>

                      <td>
                        <span
                          className={`category-badge ${getCategoryClass(lead.category)}`}
                        >
                          {lead.category || 'Cold'}
                        </span>
                      </td>

                      <td>
                        {lead.priority || 'N/A'}
                      </td>

                      <td>
                        <div className="score-cell">

                          <strong>
                            {Number(lead.score || 0)}
                          </strong>

                          <div className="score-track">
                            <div
                              className="score-fill"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(0, Number(lead.score || 0))
                                )}%`,
                              }}
                            />
                          </div>

                        </div>
                      </td>

                      {/* STATUS DROPDOWN */}
                      <td>
                        <select
                          className="lead-status-select"
                          value={lead.status || 'New'}
                          disabled={busyLeadId === (lead.lead_id || lead.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            handleStatusChange(lead, e.target.value)
                          }
                          aria-label={`Update status for ${lead.name || 'lead'}`}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Qualified">Qualified</option>
                          <option value="Converted">Converted</option>
                          <option value="Lost">Lost</option>
                        </select>
                      </td>

                      <td>
                        {getLeadDate(lead)}
                      </td>

                      {/* DELETE BUTTON */}
                      <td>
                        <button
                          type="button"
                          className="delete-lead-btn"
                          disabled={busyLeadId === (lead.lead_id || lead.id)}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteLead(lead)
                          }}
                        >
                          {busyLeadId === (lead.lead_id || lead.id)
                            ? 'Please wait...'
                            : 'Delete'}
                        </button>
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>

          <p className="table-hint">
            Click any lead to view its complete details and AI insights.
          </p>

        </section>

        {/* FOOTER */}
        <footer className="footer">
          <span>© 2026 LeadFlow AI. Intelligent Lead Management.</span>
          <span>Powered by AI Automation</span>
        </footer>

      </main>

      {/* ADD LEAD MODAL */}
      {showAddModal && (
        <div
          className="modal-overlay"
          onClick={() => {
            if (!submitting) setShowAddModal(false)
          }}
        >

          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-heading">

              <div>
                <h2>Add New Lead</h2>
                <p>Enter lead details for AI qualification.</p>
              </div>

              <button
                className="close-btn"
                onClick={() => setShowAddModal(false)}
                disabled={submitting}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleAddLead}>

              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleInputChange}
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleInputChange}
                required
              />

              <label>Company</label>
              <input
                type="text"
                name="company"
                placeholder="Enter company name"
                value={formData.company}
                onChange={handleInputChange}
                required
              />

              <label>Requirements</label>
              <textarea
                name="requirements"
                placeholder="Describe the lead's requirements..."
                value={formData.requirements}
                onChange={handleInputChange}
                required
              />

              <label>Budget (INR ₹)</label>
              <input
                type="number"
                name="budget"
                placeholder="Enter budget in INR"
                value={formData.budget}
                onChange={handleInputChange}
                min="0"
                required
              />

              <button
                type="submit"
                className="primary-btn submit-btn"
                disabled={submitting}
              >
                {submitting
                  ? 'AI is qualifying the lead...'
                  : 'Submit & Qualify Lead'}
              </button>

            </form>

          </div>

        </div>
      )}

      {/* LEAD DETAILS MODAL */}
      {selectedLead && (
        <div
          className="modal-overlay"
          onClick={() => {
            if (!savingEdit) {
              setSelectedLead(null)
              setIsEditingLead(false)
            }
          }}
        >

          <div
            className="modal lead-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-heading">

              <div>
                <h2>Lead Details</h2>
                <p>Complete lead information and AI insights.</p>
              </div>

              <div className="modal-header-actions">
                {!isEditingLead && (
                  <button
                    type="button"
                    className="edit-lead-btn"
                    onClick={handleStartEdit}
                  >
                    ✎ Edit Lead
                  </button>
                )}

                <button
                  type="button"
                  className="close-btn"
                  onClick={() => {
                    if (!savingEdit) {
                      setSelectedLead(null)
                      setIsEditingLead(false)
                    }
                  }}
                  disabled={savingEdit}
                >
                  ×
                </button>
              </div>

            </div>

            {isEditingLead ? (
              <form className="edit-lead-form" onSubmit={handleSaveLeadEdit}>
                <h3>Edit Lead Information</h3>

                <label htmlFor="edit-lead-name">Full Name</label>
                <input
                  id="edit-lead-name"
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditInputChange}
                  required
                />

                <label htmlFor="edit-lead-email">Email Address</label>
                <input
                  id="edit-lead-email"
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditInputChange}
                  required
                />

                <label htmlFor="edit-lead-phone">Phone Number</label>
                <input
                  id="edit-lead-phone"
                  type="tel"
                  name="phone"
                  value={editForm.phone}
                  onChange={handleEditInputChange}
                  required
                />

                <label htmlFor="edit-lead-company">Company</label>
                <input
                  id="edit-lead-company"
                  type="text"
                  name="company"
                  value={editForm.company}
                  onChange={handleEditInputChange}
                />

                <label htmlFor="edit-lead-requirements">Requirements</label>
                <textarea
                  id="edit-lead-requirements"
                  name="requirements"
                  value={editForm.requirements}
                  onChange={handleEditInputChange}
                  required
                />

                <label htmlFor="edit-lead-budget">Budget (INR ₹)</label>
                <input
                  id="edit-lead-budget"
                  type="number"
                  name="budget"
                  min="0"
                  value={editForm.budget}
                  onChange={handleEditInputChange}
                />

                <div className="edit-form-actions">
                  <button
                    type="button"
                    className="refresh-btn"
                    onClick={() => setIsEditingLead(false)}
                    disabled={savingEdit}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-btn"
                    disabled={savingEdit}
                  >
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <>
            <div className="details-profile">

              <div className="details-avatar">
                {getInitials(selectedLead.name)}
              </div>

              <div>
                <h2>{selectedLead.name || 'Unnamed Lead'}</h2>
                <p>{selectedLead.company || 'Company not available'}</p>
              </div>

            </div>

            <div className="details-stats">

              <div className="ai-score-stat">
                <span>AI Qualification Score</span>
                <strong>
                  {Number(selectedLead.score || 0)}/100
                </strong>
                <div className="details-score-track">
                  <div
                    className="details-score-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(selectedLead.score || 0))
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <span>Category</span>
                <strong>{selectedLead.category || 'N/A'}</strong>
              </div>

              <div>
                <span>Priority</span>
                <strong>{selectedLead.priority || 'N/A'}</strong>
              </div>

            </div>

            <div className="details-section">

              <h3>Contact Information</h3>

              <p>
                <strong>Email:</strong>{' '}
                {selectedLead.email ? (
                  <a href={`mailto:${selectedLead.email}`}>
                    {selectedLead.email}
                  </a>
                ) : (
                  'N/A'
                )}
              </p>

              <p>
                <strong>Phone:</strong>{' '}
                {selectedLead.phone ? (
                  <a href={`tel:${selectedLead.phone}`}>
                    {selectedLead.phone}
                  </a>
                ) : (
                  'N/A'
                )}
              </p>

              <p>
                <strong>Company:</strong> {selectedLead.company || 'N/A'}
              </p>

              <p>
                <strong>Budget:</strong>{' '}
                {selectedLead.budget !== undefined &&
                selectedLead.budget !== null
                  ? `₹${Number(selectedLead.budget).toLocaleString('en-IN')}`
                  : 'N/A'}
              </p>

              {/* EDIT STATUS INSIDE DETAILS */}
              <p className="details-status-row">
                <strong>Status:</strong>{' '}
                <select
                  className="lead-status-select"
                  value={selectedLead.status || 'New'}
                  disabled={
                    busyLeadId ===
                    (selectedLead.lead_id || selectedLead.id)
                  }
                  onChange={(e) =>
                    handleStatusChange(selectedLead, e.target.value)
                  }
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Converted">Converted</option>
                  <option value="Lost">Lost</option>
                </select>
              </p>

              <p>
                <strong>Created:</strong> {getLeadDate(selectedLead)}
              </p>

            </div>

            <div className="details-section">

              <h3>Lead Requirements</h3>

              <p>
                {selectedLead.requirements || 'No requirements provided.'}
              </p>

            </div>

            <div className="details-section ai-insight">

              <h3>✦ AI Qualification Insights</h3>

              <p>{getLeadReasoning(selectedLead)}</p>

            </div>

            <div className="details-section next-action">

              <h3>Recommended Next Action</h3>

              <p>{getNextAction(selectedLead)}</p>

            </div>

            <div className="details-section activity-timeline">

              <h3>◷ Activity Timeline</h3>

              {activitiesLoading ? (
                <p>Loading activity history...</p>
              ) : activityError ? (
                <p>{activityError}</p>
              ) : activities.length === 0 ? (
                <p>No activity recorded yet.</p>
              ) : (
                <div className="activity-list">
                  {activities.map((activity) => (
                    <div
                      className="activity-item"
                      key={activity.activity_id}
                    >
                      <span className="activity-dot"></span>

                      <div>
                        <strong>
                          {String(activity.activity_type || 'activity')
                            .replaceAll('_', ' ')
                            .replace(/\b\w/g, (letter) =>
                              letter.toUpperCase()
                            )}
                        </strong>

                        <p>{activity.description}</p>

                        <small>
                          {activity.created_at
                            ? new Date(activity.created_at).toLocaleString(
                                'en-IN'
                              )
                            : 'Date unavailable'}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>

              </>
            )}

          </div>

        </div>
      )}

    </div>
  )
}

export default App