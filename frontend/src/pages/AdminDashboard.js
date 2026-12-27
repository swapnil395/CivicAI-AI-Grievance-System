
import React, { useEffect, useState } from "react";
import api from "../services/api";

const ITEMS_PER_PAGE = 5;

// ==========================================
// CSV DOWNLOAD HELPER
// ==========================================

function downloadCSV(filename, headers, rows) {
  const escapeCSV = (value) => {
    let text = String(value ?? "");

    // Prevent spreadsheet formula injection.
    if (/^[\s]*[=+\-@]/.test(text)) {
      text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
  };

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Release the temporary download URL.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ==========================================
// ADMIN DASHBOARD
// ==========================================

function AdminDashboard({ user, onLogout }) {
  // Dashboard data
  const [complaints, setComplaints] = useState([]);
  const [staff, setStaff] = useState([]);
  const [allStaff, setAllStaff] = useState([]);

  // Loading and messages
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Complaint search and filters
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Staff search and filters
  const [staffSearch, setStaffSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [staffStatusFilter, setStaffStatusFilter] = useState("All");

  // Pagination
  const [performancePage, setPerformancePage] = useState(1);
  const [complaintPage, setComplaintPage] = useState(1);
  const [staffPage, setStaffPage] = useState(1);

  // Complaint assignment
  const [selectedStaff, setSelectedStaff] = useState({});
  const [assigning, setAssigning] = useState("");

  // Complaint status management
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [updatingStatus, setUpdatingStatus] = useState("");

  const complaintStatuses = [
    "Pending",
    "In Progress",
    "Resolved",
  ];

  // Add staff
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [savingStaff, setSavingStaff] = useState(false);

  const [newStaff, setNewStaff] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    phone: "",
    department: "",
  });

  // Edit staff
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [togglingStaff, setTogglingStaff] = useState(null);

  const [editStaff, setEditStaff] = useState({
    email: "",
    first_name: "",
    last_name: "",
    phone: "",
    department: "",
  });

  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        complaintResponse,
        staffResponse,
        allStaffResponse,
      ] = await Promise.all([
        api.get("admin/complaints/"),
        api.get("admin/staff/"),
        api.get("admin/staff/?include_inactive=true"),
      ]);

      const complaintData = complaintResponse.data;
      const staffData = staffResponse.data;
      const allStaffData = allStaffResponse.data;

      const complaintList = Array.isArray(complaintData)
        ? complaintData
        : complaintData.results || [];

      setComplaints(complaintList);

      setStaff(
        Array.isArray(staffData)
          ? staffData
          : staffData.results || []
      );

      setAllStaff(
        Array.isArray(allStaffData)
          ? allStaffData
          : allStaffData.results || []
      );

      setSelectedStatuses((previous) => {
        const updated = { ...previous };

        complaintList.forEach((complaint) => {
          updated[complaint.complaint_id] = complaint.status;
        });

        return updated;
      });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load administrator data. Check your login and backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // ==========================================
  // EXPORT COMPLAINTS CSV
  // ==========================================

  const exportComplaints = () => {
    if (complaints.length === 0) {
      setMessage("No complaint records available to export.");
      return;
    }

    const headers = [
      "Complaint ID",
      "Category",
      "Description",
      "Status",
      "Urgency",
      "AI Department",
      "AI Analysis Status",
      "AI Summary",
      "AI Explanation",
      "Assigned Staff",
    ];

    const rows = complaints.map((complaint) => [
      complaint.complaint_id,
      complaint.category,
      complaint.text,
      complaint.status,
      complaint.urgency,
      complaint.ai_department,
      complaint.ai_analysis_status,
      complaint.ai_summary,
      complaint.ai_explanation,
      complaint.assigned_to_username,
    ]);

    downloadCSV(
      "CivicAI_Complaints.csv",
      headers,
      rows
    );

    setMessage("Complaint report downloaded successfully.");
  };

  // ==========================================
  // EXPORT STAFF CSV
  // ==========================================

  const exportStaff = () => {
    if (allStaff.length === 0) {
      setMessage("No staff records available to export.");
      return;
    }

    const headers = [
      "Staff ID",
      "Username",
      "First Name",
      "Last Name",
      "Email",
      "Phone",
      "Department",
      "Account Status",
    ];

    const rows = allStaff.map((person) => [
      person.id,
      person.username,
      person.first_name,
      person.last_name,
      person.email,
      person.phone,
      person.department,
      person.is_active ? "Active" : "Inactive",
    ]);

    downloadCSV(
      "CivicAI_Staff.csv",
      headers,
      rows
    );

    setMessage("Staff report downloaded successfully.");
  };

  // ==========================================
  // EXPORT STAFF PERFORMANCE CSV
  // ==========================================

  const exportPerformance = () => {
    if (staffPerformance.length === 0) {
      setMessage("No staff performance records available to export.");
      return;
    }

    const headers = [
      "Staff ID",
      "Username",
      "Staff Name",
      "Department",
      "Total Assigned",
      "Pending",
      "In Progress",
      "Resolved",
      "Account Status",
    ];

    const rows = staffPerformance.map((person) => [
      person.id,
      person.username,
      `${person.first_name || ""} ${person.last_name || ""}`.trim(),
      person.department,
      person.totalAssigned,
      person.pending,
      person.inProgress,
      person.resolved,
      person.is_active ? "Active" : "Inactive",
    ]);

    downloadCSV(
      "CivicAI_Staff_Performance.csv",
      headers,
      rows
    );

    setMessage("Staff performance report downloaded successfully.");
  };

  // ==========================================
  // UPDATE COMPLAINT STATUS
  // ==========================================

  const updateComplaintStatus = async (complaint) => {
    const complaintId = complaint.complaint_id;
    const newStatus = selectedStatuses[complaintId];

    if (!newStatus || !complaintStatuses.includes(newStatus)) {
      setMessage("Please select a valid complaint status.");
      return;
    }

    if (newStatus === complaint.status) {
      setMessage("The complaint already has this status.");
      return;
    }

    setUpdatingStatus(complaintId);
    setMessage("");
    setError("");

    try {
      const response = await api.patch(
        `admin/complaints/${complaintId}/status/`,
        { status: newStatus }
      );

      setMessage(
        response.data.message ||
        "Complaint status updated successfully."
      );

      await loadDashboard();
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const errors = Object.entries(data)
          .map(([field, messages]) => {
            const text = Array.isArray(messages)
              ? messages.join(", ")
              : String(messages);

            return `${field}: ${text}`;
          })
          .join(" | ");

        setMessage(errors || "Unable to update complaint status.");
      } else {
        setMessage(
          "Unable to update complaint status. Please try again."
        );
      }

      setSelectedStatuses((previous) => ({
        ...previous,
        [complaintId]: complaint.status,
      }));
    } finally {
      setUpdatingStatus("");
    }
  };

  // ==========================================
  // ASSIGN COMPLAINT TO STAFF
  // ==========================================

  const assignComplaint = async (complaint) => {
    const staffId = selectedStaff[complaint.complaint_id];

    if (!staffId) {
      setMessage("Please select a staff member.");
      return;
    }

    const selected = staff.find(
      (person) => String(person.id) === String(staffId)
    );

    if (
      !selected ||
      selected.department?.trim().toLowerCase() !==
        complaint.ai_department?.trim().toLowerCase()
    ) {
      setMessage(
        "Please select staff from the matching department."
      );
      return;
    }

    setAssigning(complaint.complaint_id);
    setMessage("");

    try {
      const response = await api.post(
        `admin/complaints/${complaint.complaint_id}/assign/`,
        { staff_id: staffId }
      );

      setMessage(
        response.data.message ||
        "Complaint assigned successfully."
      );

      await loadDashboard();
    } catch (err) {
      setMessage(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Assignment failed. Please try again."
      );
    } finally {
      setAssigning("");
    }
  };

  // ==========================================
  // ADD STAFF
  // ==========================================

  const handleNewStaffChange = (e) => {
    const { name, value } = e.target;

    setNewStaff((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();

    setSavingStaff(true);
    setMessage("");

    try {
      const response = await api.post("admin/staff/", newStaff);

      setMessage(
        response.data.message ||
        "Staff account created successfully."
      );

      setNewStaff({
        username: "",
        email: "",
        first_name: "",
        last_name: "",
        password: "",
        phone: "",
        department: "",
      });

      setShowAddStaff(false);
      setStaffPage(1);

      await loadDashboard();
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const errors = Object.entries(data)
          .map(([field, messages]) => {
            const text = Array.isArray(messages)
              ? messages.join(", ")
              : String(messages);

            return `${field}: ${text}`;
          })
          .join(" | ");

        setMessage(errors || "Unable to create staff account.");
      } else {
        setMessage(
          "Unable to create staff account. Please try again."
        );
      }
    } finally {
      setSavingStaff(false);
    }
  };

  // ==========================================
  // EDIT STAFF
  // ==========================================

  const startEditingStaff = (person) => {
    setEditingStaffId(person.id);

    setEditStaff({
      email: person.email || "",
      first_name: person.first_name || "",
      last_name: person.last_name || "",
      phone: person.phone || "",
      department: person.department || "",
    });

    setMessage("");
  };

  const handleEditStaffChange = (e) => {
    const { name, value } = e.target;

    setEditStaff((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdateStaff = async (e) => {
    e.preventDefault();

    setSavingEdit(true);
    setMessage("");

    try {
      const response = await api.patch(
        `admin/staff/${editingStaffId}/`,
        editStaff
      );

      setMessage(
        response.data.message ||
        "Staff details updated successfully."
      );

      setEditingStaffId(null);

      await loadDashboard();
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const errors = Object.entries(data)
          .map(([field, messages]) => {
            const text = Array.isArray(messages)
              ? messages.join(", ")
              : String(messages);

            return `${field}: ${text}`;
          })
          .join(" | ");

        setMessage(errors || "Unable to update staff details.");
      } else {
        setMessage(
          "Unable to update staff details. Please try again."
        );
      }
    } finally {
      setSavingEdit(false);
    }
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE STAFF
  // ==========================================

  const handleToggleStaffStatus = async (person) => {
    const action = person.is_active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${person.username}?`
    );

    if (!confirmed) return;

    setTogglingStaff(person.id);
    setMessage("");

    try {
      await api.patch(
        `admin/staff/${person.id}/`,
        { is_active: !person.is_active }
      );

      setMessage(
        `${person.username} has been ${action}d successfully.`
      );

      await loadDashboard();
    } catch (err) {
      setMessage(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        `Unable to ${action} staff account.`
      );
    } finally {
      setTogglingStaff(null);
    }
  };

  // ==========================================
  // FILTER COMPLAINTS
  // ==========================================

  const filteredComplaints = complaints.filter((complaint) => {
    const query = search.toLowerCase();

    const matchesSearch =
      String(complaint.complaint_id || "")
        .toLowerCase().includes(query) ||
      String(complaint.text || "")
        .toLowerCase().includes(query) ||
      String(complaint.category || "")
        .toLowerCase().includes(query) ||
      String(complaint.ai_department || "")
        .toLowerCase().includes(query);

    const matchesFilter =
      filter === "All" || complaint.status === filter;

    return matchesSearch && matchesFilter;
  });

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const stats = {
    total: complaints.length,

    pending: complaints.filter(
      (c) => c.status === "Pending"
    ).length,

    progress: complaints.filter(
      (c) => c.status === "In Progress"
    ).length,

    resolved: complaints.filter(
      (c) => c.status === "Resolved"
    ).length,
  };

  // ==========================================
  // STAFF PERFORMANCE STATISTICS
  // ==========================================

  const staffPerformance = allStaff.map((person) => {
    const assignedComplaints = complaints.filter(
      (complaint) =>
        String(complaint.assigned_to_username || "")
          .trim()
          .toLowerCase() ===
        String(person.username || "")
          .trim()
          .toLowerCase()
    );

    return {
      ...person,

      totalAssigned: assignedComplaints.length,

      pending: assignedComplaints.filter(
        (complaint) =>
          String(complaint.status || "").toLowerCase() === "pending"
      ).length,

      inProgress: assignedComplaints.filter(
        (complaint) =>
          String(complaint.status || "").toLowerCase() === "in progress"
      ).length,

      resolved: assignedComplaints.filter(
        (complaint) =>
          String(complaint.status || "").toLowerCase() === "resolved"
      ).length,
    };
  });

  // ==========================================
  // MATCHING ACTIVE DEPARTMENT STAFF
  // ==========================================

  const getMatchingStaff = (complaint) =>
    staff.filter(
      (person) =>
        person.department?.trim().toLowerCase() ===
        complaint.ai_department?.trim().toLowerCase()
    );

  // ==========================================
  // UNIQUE DEPARTMENTS
  // ==========================================

  const departments = [
    ...new Set(
      allStaff
        .map((person) => person.department)
        .filter(Boolean)
    ),
  ];

  // ==========================================
  // FILTER STAFF
  // ==========================================

  const filteredStaff = allStaff.filter((person) => {
    const query = staffSearch.toLowerCase();

    const fullName =
      `${person.first_name || ""} ${person.last_name || ""}`
        .toLowerCase();

    const matchesSearch =
      String(person.username || "").toLowerCase().includes(query) ||
      fullName.includes(query) ||
      String(person.email || "").toLowerCase().includes(query);

    const matchesDepartment =
      departmentFilter === "All" ||
      person.department === departmentFilter;

    const matchesStatus =
      staffStatusFilter === "All" ||
      (staffStatusFilter === "Active" && person.is_active) ||
      (staffStatusFilter === "Inactive" && !person.is_active);

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // ==========================================
  // PAGINATION
  // ==========================================

  const performanceTotalPages = Math.max(
    1,
    Math.ceil(staffPerformance.length / ITEMS_PER_PAGE)
  );

  const complaintTotalPages = Math.max(
    1,
    Math.ceil(filteredComplaints.length / ITEMS_PER_PAGE)
  );

  const staffTotalPages = Math.max(
    1,
    Math.ceil(filteredStaff.length / ITEMS_PER_PAGE)
  );

  const paginatedPerformance = staffPerformance.slice(
    (performancePage - 1) * ITEMS_PER_PAGE,
    performancePage * ITEMS_PER_PAGE
  );

  const paginatedComplaints = filteredComplaints.slice(
    (complaintPage - 1) * ITEMS_PER_PAGE,
    complaintPage * ITEMS_PER_PAGE
  );

  const paginatedStaff = filteredStaff.slice(
    (staffPage - 1) * ITEMS_PER_PAGE,
    staffPage * ITEMS_PER_PAGE
  );

  // Reset pagination when filters change.
  useEffect(() => {
    setComplaintPage(1);
  }, [search, filter]);

  useEffect(() => {
    setStaffPage(1);
  }, [staffSearch, departmentFilter, staffStatusFilter]);

  // Keep page numbers within valid limits.
  useEffect(() => {
    setPerformancePage((page) =>
      Math.min(page, performanceTotalPages)
    );
  }, [performanceTotalPages]);

  useEffect(() => {
    setComplaintPage((page) =>
      Math.min(page, complaintTotalPages)
    );
  }, [complaintTotalPages]);

  useEffect(() => {
    setStaffPage((page) =>
      Math.min(page, staffTotalPages)
    );
  }, [staffTotalPages]);

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div style={styles.center}>
        Loading Admin Dashboard...
      </div>
    );
  }

  // ==========================================
  // DASHBOARD UI
  // ==========================================

  return (
    <div style={styles.page}>

      {/* SIDEBAR */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>CivicAI</h2>

        <p style={styles.sidebarText}>ADMINISTRATION</p>

        <div style={styles.activeNav}>Dashboard</div>

        <div style={styles.sidebarBottom}>
          <p>{user?.username || "Administrator"}</p>

          <button style={styles.logout} onClick={onLogout}>
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main style={styles.main}>

        {/* HEADER */}
        <header style={styles.header}>
          <div>
            <h1>Admin Dashboard</h1>
            <p>
              Manage complaints, departments and staff assignments.
            </p>
          </div>

          <span style={styles.adminBadge}>Administrator</span>
        </header>

        {error && <div style={styles.error}>{error}</div>}
        {message && <div style={styles.message}>{message}</div>}

        {/* ================================== */}
        {/* STATISTICS */}
        {/* ================================== */}

        <section style={styles.stats}>
          <Stat title="Total Complaints" value={stats.total} />
          <Stat title="Pending" value={stats.pending} />
          <Stat title="In Progress" value={stats.progress} />
          <Stat title="Resolved" value={stats.resolved} />
        </section>

        {/* ================================== */}
        {/* STAFF PERFORMANCE */}
        {/* ================================== */}

        <section style={styles.panel}>

          <div style={styles.panelHeader}>
            <div>
              <h2>Staff Performance</h2>
              <p>
                Monitor complaint assignments and resolution progress
                for each staff member.
              </p>
            </div>

            <div style={styles.exportActions}>
              <span style={styles.adminBadge}>
                Total Staff: {staffPerformance.length}
              </span>

              <button
                type="button"
                style={styles.exportButton}
                onClick={exportPerformance}
              >
                Export Performance
              </button>
            </div>
          </div>

          {staffPerformance.length === 0 ? (
            <p style={styles.empty}>
              No staff performance records available.
            </p>
          ) : (
            <>
              <div style={styles.performanceTableWrapper}>
                <table style={styles.performanceTable}>

                  <thead>
                    <tr>
                      <th style={styles.performanceTh}>Staff Member</th>
                      <th style={styles.performanceTh}>Department</th>
                      <th style={styles.performanceTh}>Assigned</th>
                      <th style={styles.performanceTh}>Pending</th>
                      <th style={styles.performanceTh}>In Progress</th>
                      <th style={styles.performanceTh}>Resolved</th>
                      <th style={styles.performanceTh}>Account</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedPerformance.map((person) => (
                      <tr key={person.id}>

                        <td style={styles.performanceTd}>
                          <b>
                            {person.first_name || person.username}{" "}
                            {person.last_name || ""}
                          </b>
                          <br />
                          <small>@{person.username}</small>
                        </td>

                        <td style={styles.performanceTd}>
                          {person.department || "Not assigned"}
                        </td>

                        <td style={styles.performanceTd}>
                          <b>{person.totalAssigned}</b>
                        </td>

                        <td style={styles.performanceTd}>
                          <span style={styles.pendingCount}>
                            {person.pending}
                          </span>
                        </td>

                        <td style={styles.performanceTd}>
                          <span style={styles.progressCount}>
                            {person.inProgress}
                          </span>
                        </td>

                        <td style={styles.performanceTd}>
                          <span style={styles.resolvedCount}>
                            {person.resolved}
                          </span>
                        </td>

                        <td style={styles.performanceTd}>
                          <span
                            style={{
                              ...styles.accountStatus,
                              background: person.is_active
                                ? "#dcfce7"
                                : "#fee2e2",
                              color: person.is_active
                                ? "#15803d"
                                : "#dc2626",
                            }}
                          >
                            {person.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

              <Pagination
                currentPage={performancePage}
                totalPages={performanceTotalPages}
                onPageChange={setPerformancePage}
                totalItems={staffPerformance.length}
              />
            </>
          )}
        </section>

        {/* ================================== */}
        {/* COMPLAINT MANAGEMENT */}
        {/* ================================== */}

        <section style={styles.panel}>

          <div style={styles.panelHeader}>
            <div>
              <h2>Complaint Management</h2>
              <p>
                Review complaints, update their status and assign them
                to department staff.
              </p>
            </div>

            <div style={styles.exportActions}>

              <button
                type="button"
                style={styles.exportButton}
                onClick={exportComplaints}
              >
                Export Complaints
              </button>

              <button
                style={styles.refresh}
                onClick={loadDashboard}
              >
                Refresh
              </button>

            </div>
          </div>

          {/* Complaint Search and Filter */}
          <div style={styles.filters}>

            <input
              style={styles.input}
              placeholder="Search complaints..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              style={styles.input}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Resolved</option>
            </select>

          </div>

          <p style={styles.resultCount}>
            Showing{" "}
            {filteredComplaints.length === 0
              ? 0
              : (complaintPage - 1) * ITEMS_PER_PAGE + 1}
            {" - "}
            {Math.min(
              complaintPage * ITEMS_PER_PAGE,
              filteredComplaints.length
            )}
            {" of "}
            {filteredComplaints.length} complaints
          </p>

          {filteredComplaints.length === 0 ? (
            <p style={styles.empty}>No complaints found.</p>
          ) : (
            <>

              {paginatedComplaints.map((complaint) => {
                const matchingStaff = getMatchingStaff(complaint);

                return (
                  <article
                    key={complaint.complaint_id}
                    style={styles.complaint}
                  >

                    <div style={styles.complaintHeader}>
                      <div>
                        <h3>
                          {complaint.category || "Uncategorized"} Complaint
                        </h3>

                        <small>ID: {complaint.complaint_id}</small>
                      </div>

                      <span
                        style={{
                          ...styles.status,
                          ...(complaint.status === "Resolved"
                            ? styles.resolvedStatus
                            : complaint.status === "In Progress"
                              ? styles.progressStatus
                              : styles.pendingStatus),
                        }}
                      >
                        {complaint.status}
                      </span>
                    </div>

                    <p>{complaint.text}</p>

                    <div style={styles.details}>

                      <span>
                        Urgency: <b>{complaint.urgency}</b>
                      </span>

                      <span>
                        AI Department:{" "}
                        <b>{complaint.ai_department || "Not available"}</b>
                      </span>

                      <span>
                        AI Analysis:{" "}
                        <b>{complaint.ai_analysis_status || "Pending"}</b>
                      </span>

                    </div>

                    {complaint.ai_summary && (
                      <div style={styles.aiBox}>
                        <b>AI Summary</b>
                        <p>{complaint.ai_summary}</p>
                      </div>
                    )}

                    {complaint.ai_explanation && (
                      <p style={styles.explanation}>
                        <b>AI Explanation:</b>{" "}
                        {complaint.ai_explanation}
                      </p>
                    )}

                    {/* COMPLAINT STATUS MANAGEMENT */}

                    <div style={styles.statusManagement}>

                      <div>
                        <b>Update Complaint Status</b>

                        <p style={styles.statusDescription}>
                          Current status: {complaint.status}
                        </p>
                      </div>

                      <div style={styles.statusControls}>

                        <select
                          style={styles.input}
                          value={
                            selectedStatuses[complaint.complaint_id] ??
                            complaint.status
                          }
                          disabled={
                            updatingStatus === complaint.complaint_id
                          }
                          onChange={(e) =>
                            setSelectedStatuses((previous) => ({
                              ...previous,
                              [complaint.complaint_id]: e.target.value,
                            }))
                          }
                        >
                          {complaintStatuses.map((statusOption) => (
                            <option
                              key={statusOption}
                              value={statusOption}
                            >
                              {statusOption}
                            </option>
                          ))}
                        </select>

                        <button
                          style={styles.updateStatusButton}
                          disabled={
                            updatingStatus === complaint.complaint_id ||
                            (selectedStatuses[complaint.complaint_id] ??
                              complaint.status) === complaint.status
                          }
                          onClick={() =>
                            updateComplaintStatus(complaint)
                          }
                        >
                          {updatingStatus === complaint.complaint_id
                            ? "Updating..."
                            : "Update Status"}
                        </button>

                      </div>
                    </div>

                    {/* STAFF ASSIGNMENT */}

                    <div style={styles.assignment}>

                      <div>
                        <b>Assigned Staff</b>
                        <p>
                          {complaint.assigned_to_username || "Not assigned"}
                        </p>
                      </div>

                      <div style={styles.assignControls}>

                        <select
                          style={styles.input}
                          value={
                            selectedStaff[complaint.complaint_id] || ""
                          }
                          onChange={(e) =>
                            setSelectedStaff((previous) => ({
                              ...previous,
                              [complaint.complaint_id]: e.target.value,
                            }))
                          }
                        >
                          <option value="">Select matching staff</option>

                          {matchingStaff.map((person) => (
                            <option key={person.id} value={person.id}>
                              {person.username} ({person.department})
                            </option>
                          ))}

                        </select>

                        <button
                          style={styles.assignButton}
                          disabled={
                            assigning === complaint.complaint_id ||
                            matchingStaff.length === 0
                          }
                          onClick={() => assignComplaint(complaint)}
                        >
                          {assigning === complaint.complaint_id
                            ? "Assigning..."
                            : "Assign"}
                        </button>

                      </div>
                    </div>

                    {matchingStaff.length === 0 && (
                      <small style={styles.warning}>
                        No active staff found for this AI department.
                      </small>
                    )}

                  </article>
                );
              })}

              <Pagination
                currentPage={complaintPage}
                totalPages={complaintTotalPages}
                onPageChange={setComplaintPage}
                totalItems={filteredComplaints.length}
              />

            </>
          )}
        </section>

        {/* ================================== */}
        {/* DEPARTMENT STAFF MANAGEMENT */}
        {/* ================================== */}

        <section style={styles.panel}>

          <div style={styles.panelHeader}>

            <div>
              <h2>Department Staff</h2>
              <p>
                Manage all registered department staff accounts.
              </p>
            </div>

            <div style={styles.staffHeaderActions}>

              <span style={styles.adminBadge}>
                Total Staff: {allStaff.length}
              </span>

              <button
                type="button"
                style={styles.addStaffButton}
                onClick={() => {
                  setShowAddStaff(!showAddStaff);
                  setMessage("");
                }}
              >
                {showAddStaff ? "Close Form" : "+ Add Staff"}
              </button>

              <button
                type="button"
                style={styles.exportButton}
                onClick={exportStaff}
              >
                Export Staff
              </button>

            </div>
          </div>

          {/* ADD STAFF FORM */}

          {showAddStaff && (
            <form
              onSubmit={handleAddStaff}
              style={styles.addStaffForm}
            >

              <h3>Add New Department Staff</h3>

              <p style={styles.formDescription}>
                Enter the details below to create a new staff account.
              </p>

              <div style={styles.formGrid}>

                {[
                  { name: "username", label: "Username", type: "text" },
                  { name: "email", label: "Email", type: "email" },
                  { name: "first_name", label: "First Name", type: "text" },
                  { name: "last_name", label: "Last Name", type: "text" },
                  { name: "password", label: "Password", type: "password" },
                  { name: "phone", label: "Phone Number", type: "tel" },
                  { name: "department", label: "Department", type: "text" },
                ].map((field) => (
                  <div key={field.name}>

                    <label style={styles.formLabel}>
                      {field.label}
                    </label>

                    <input
                      type={field.type}
                      name={field.name}
                      value={newStaff[field.name]}
                      onChange={handleNewStaffChange}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      required
                      disabled={savingStaff}
                      style={styles.formInput}
                    />

                  </div>
                ))}

              </div>

              <div style={styles.formActions}>

                <button
                  type="submit"
                  style={styles.createStaffButton}
                  disabled={savingStaff}
                >
                  {savingStaff ? "Creating..." : "Create Staff"}
                </button>

                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={() => setShowAddStaff(false)}
                  disabled={savingStaff}
                >
                  Cancel
                </button>

              </div>

            </form>
          )}

          {/* STAFF SEARCH AND FILTERS */}

          <div style={styles.staffFilters}>

            <input
              type="text"
              placeholder="Search by name, username or email..."
              value={staffSearch}
              onChange={(e) => setStaffSearch(e.target.value)}
              style={styles.staffSearchInput}
            />

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              style={styles.staffFilterInput}
            >
              <option value="All">All Departments</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}

            </select>

            <select
              value={staffStatusFilter}
              onChange={(e) => setStaffStatusFilter(e.target.value)}
              style={styles.staffFilterInput}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

          </div>

          <p style={styles.staffResultCount}>
            Showing{" "}
            {filteredStaff.length === 0
              ? 0
              : (staffPage - 1) * ITEMS_PER_PAGE + 1}
            {" - "}
            {Math.min(staffPage * ITEMS_PER_PAGE, filteredStaff.length)}
            {" of "}
            {filteredStaff.length} matching staff members
          </p>

          {/* ALL STAFF LIST */}

          {filteredStaff.length === 0 ? (
            <p style={styles.empty}>
              {allStaff.length === 0
                ? "No staff accounts found."
                : "No staff members match your search or filters."}
            </p>
          ) : (
            <>

              <div style={styles.staffGrid}>

                {paginatedStaff.map((person) => (
                  <div key={person.id} style={styles.staffCard}>

                    <h3>
                      {person.first_name || person.username}{" "}
                      {person.last_name || ""}
                    </h3>

                    <p>
                      <b>Username:</b> {person.username}
                    </p>

                    <p>
                      <b>Department:</b>{" "}
                      {person.department || "Not assigned"}
                    </p>

                    <p>
                      <b>Email:</b> {person.email || "Not available"}
                    </p>

                    <p>
                      <b>Phone:</b> {person.phone || "Not available"}
                    </p>

                    <p
                      style={{
                        marginTop: "12px",
                        fontWeight: "bold",
                        color: person.is_active
                          ? "#15803d"
                          : "#dc2626",
                      }}
                    >
                      {person.is_active ? "Active" : "Inactive"}
                    </p>

                    {/* EDIT STAFF BUTTON */}

                    <button
                      type="button"
                      style={styles.editButton}
                      onClick={() => startEditingStaff(person)}
                    >
                      Edit Staff
                    </button>

                    {/* ACTIVATE / DEACTIVATE */}

                    <button
                      type="button"
                      style={
                        person.is_active
                          ? styles.deactivateButton
                          : styles.activateButton
                      }
                      disabled={togglingStaff === person.id}
                      onClick={() => handleToggleStaffStatus(person)}
                    >
                      {togglingStaff === person.id
                        ? "Updating..."
                        : person.is_active
                          ? "Deactivate"
                          : "Activate"}
                    </button>

                    {/* EDIT STAFF FORM */}

                    {editingStaffId === person.id && (
                      <form
                        onSubmit={handleUpdateStaff}
                        style={styles.editForm}
                      >

                        <h4>Edit Staff Details</h4>

                        {[
                          { name: "email", label: "Email", type: "email" },
                          { name: "first_name", label: "First Name", type: "text" },
                          { name: "last_name", label: "Last Name", type: "text" },
                          { name: "phone", label: "Phone Number", type: "tel" },
                          { name: "department", label: "Department", type: "text" },
                        ].map((field) => (
                          <div
                            key={field.name}
                            style={{ marginBottom: "12px" }}
                          >

                            <label style={styles.formLabel}>
                              {field.label}
                            </label>

                            <input
                              type={field.type}
                              name={field.name}
                              value={editStaff[field.name]}
                              onChange={handleEditStaffChange}
                              required
                              disabled={savingEdit}
                              style={styles.formInput}
                            />

                          </div>
                        ))}

                        <div style={styles.formActions}>

                          <button
                            type="submit"
                            style={styles.createStaffButton}
                            disabled={savingEdit}
                          >
                            {savingEdit ? "Saving..." : "Save Changes"}
                          </button>

                          <button
                            type="button"
                            style={styles.cancelButton}
                            onClick={() => setEditingStaffId(null)}
                            disabled={savingEdit}
                          >
                            Cancel
                          </button>

                        </div>

                      </form>
                    )}

                  </div>
                ))}

              </div>

              <Pagination
                currentPage={staffPage}
                totalPages={staffTotalPages}
                onPageChange={setStaffPage}
                totalItems={filteredStaff.length}
              />

            </>
          )}

        </section>

      </main>
    </div>
  );
}

// ==========================================
// REUSABLE PAGINATION COMPONENT
// ==========================================

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
}) {
  if (totalItems <= ITEMS_PER_PAGE) {
    return null;
  }

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    let start = Math.max(
      1,
      currentPage - Math.floor(maxVisiblePages / 2)
    );

    let end = Math.min(
      totalPages,
      start + maxVisiblePages - 1
    );

    start = Math.max(1, end - maxVisiblePages + 1);

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    return pages;
  };

  return (
    <div style={styles.pagination}>

      <button
        type="button"
        style={{
          ...styles.pageButton,
          ...(currentPage === 1
            ? styles.disabledPageButton
            : {}),
        }}
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Previous
      </button>

      {getPageNumbers().map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          style={{
            ...styles.pageNumberButton,
            ...(currentPage === page
              ? styles.activePageButton
              : {}),
          }}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        style={{
          ...styles.pageButton,
          ...(currentPage === totalPages
            ? styles.disabledPageButton
            : {}),
        }}
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </button>

      <span style={styles.pageInfo}>
        Page {currentPage} of {totalPages}
      </span>

    </div>
  );
}

// ==========================================
// STATISTICS CARD
// ==========================================

function Stat({ title, value }) {
  return (
    <div style={styles.statCard}>
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

// ==========================================
// DASHBOARD STYLES
// ==========================================

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    background: "#f4f6fb",
    color: "#1f2937",
    fontFamily: "Arial, sans-serif",
  },

  sidebar: {
    width: "230px",
    background: "#172554",
    color: "white",
    padding: "28px 20px",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    flexShrink: 0,
  },

  logo: {
    fontSize: "26px",
    margin: "0 0 35px",
  },

  sidebarText: {
    color: "#a5b4fc",
    fontSize: "11px",
    letterSpacing: "1px",
  },

  activeNav: {
    background: "#263b75",
    padding: "13px",
    borderRadius: "8px",
    marginTop: "12px",
  },

  sidebarBottom: {
    marginTop: "auto",
    paddingTop: "40px",
  },

  logout: {
    width: "100%",
    padding: "11px",
    background: "#dc2626",
    border: 0,
    borderRadius: "7px",
    color: "white",
    cursor: "pointer",
  },

  main: {
    flex: 1,
    padding: "30px",
    minWidth: 0,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "25px",
  },

  adminBadge: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "9px 14px",
    borderRadius: "20px",
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "16px",
    marginBottom: "25px",
  },

  statCard: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px #00000008",
  },

  panel: {
    background: "white",
    padding: "24px",
    borderRadius: "12px",
    marginBottom: "25px",
    boxShadow: "0 2px 10px #00000008",
  },

  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },

  refresh: {
    padding: "10px 16px",
    border: 0,
    borderRadius: "7px",
    background: "#e0e7ff",
    cursor: "pointer",
  },

  exportActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },

  exportButton: {
    padding: "10px 16px",
    background: "#15803d",
    color: "white",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  filters: {
    display: "flex",
    gap: "12px",
    margin: "20px 0",
    flexWrap: "wrap",
  },

  input: {
    padding: "11px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    minWidth: "180px",
    maxWidth: "100%",
    boxSizing: "border-box",
    background: "white",
  },

  complaint: {
    border: "1px solid #e5e7eb",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "16px",
  },

  complaintHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
    flexWrap: "wrap",
  },

  status: {
    padding: "6px 10px",
    borderRadius: "15px",
    fontSize: "12px",
    fontWeight: "bold",
  },

  pendingStatus: {
    background: "#fef3c7",
    color: "#92400e",
  },

  progressStatus: {
    background: "#dbeafe",
    color: "#1d4ed8",
  },

  resolvedStatus: {
    background: "#dcfce7",
    color: "#15803d",
  },

  details: {
    display: "flex",
    flexWrap: "wrap",
    gap: "18px",
    fontSize: "13px",
    margin: "14px 0",
  },

  aiBox: {
    background: "#eef2ff",
    padding: "12px",
    borderRadius: "8px",
    marginTop: "12px",
  },

  explanation: {
    fontSize: "13px",
    lineHeight: 1.6,
  },

  statusManagement: {
    borderTop: "1px solid #e5e7eb",
    paddingTop: "15px",
    marginTop: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
  },

  statusDescription: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  statusControls: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
    alignItems: "center",
  },

  updateStatusButton: {
    padding: "11px 18px",
    background: "#15803d",
    color: "white",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  assignment: {
    borderTop: "1px solid #e5e7eb",
    paddingTop: "15px",
    marginTop: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
  },

  assignControls: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },

  assignButton: {
    padding: "11px 18px",
    background: "#2563eb",
    color: "white",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
  },

  warning: {
    color: "#b45309",
  },

  message: {
    background: "#dcfce7",
    color: "#166534",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
    overflowWrap: "anywhere",
  },

  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
  },

  empty: {
    textAlign: "center",
    padding: "30px",
    color: "#6b7280",
  },

  staffHeaderActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },

  addStaffButton: {
    padding: "10px 16px",
    border: 0,
    borderRadius: "7px",
    background: "#2563eb",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
  },

  addStaffForm: {
    padding: "22px",
    marginTop: "22px",
    marginBottom: "22px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
  },

  formDescription: {
    color: "#64748b",
    fontSize: "14px",
    marginBottom: "20px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  },

  formLabel: {
    display: "block",
    marginBottom: "7px",
    fontWeight: "600",
    fontSize: "14px",
  },

  formInput: {
    width: "100%",
    padding: "11px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    boxSizing: "border-box",
    fontSize: "14px",
  },

  formActions: {
    display: "flex",
    gap: "10px",
    marginTop: "22px",
    flexWrap: "wrap",
  },

  createStaffButton: {
    padding: "11px 20px",
    background: "#2563eb",
    color: "white",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  cancelButton: {
    padding: "11px 20px",
    background: "#e5e7eb",
    color: "#374151",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
  },

  staffFilters: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "12px",
    marginTop: "22px",
    marginBottom: "12px",
  },

  staffSearchInput: {
    width: "100%",
    padding: "11px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    boxSizing: "border-box",
    fontSize: "14px",
  },

  staffFilterInput: {
    width: "100%",
    padding: "11px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    background: "white",
    boxSizing: "border-box",
    fontSize: "14px",
  },

  staffResultCount: {
    fontSize: "13px",
    color: "#64748b",
    marginBottom: "18px",
  },

  resultCount: {
    fontSize: "13px",
    color: "#64748b",
    marginBottom: "18px",
  },

  staffGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "15px",
    marginTop: "20px",
  },

  staffCard: {
    border: "1px solid #e5e7eb",
    borderRadius: "9px",
    padding: "15px",
    overflowWrap: "anywhere",
  },

  editButton: {
    marginTop: "12px",
    padding: "9px 15px",
    background: "#e0e7ff",
    color: "#1d4ed8",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  editForm: {
    marginTop: "15px",
    padding: "15px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "9px",
  },

  activateButton: {
    marginTop: "12px",
    marginLeft: "8px",
    padding: "9px 15px",
    background: "#dcfce7",
    color: "#15803d",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  deactivateButton: {
    marginTop: "12px",
    marginLeft: "8px",
    padding: "9px 15px",
    background: "#fee2e2",
    color: "#dc2626",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  center: {
    padding: "60px",
    textAlign: "center",
  },

  // STAFF PERFORMANCE TABLE

  performanceTableWrapper: {
    width: "100%",
    overflowX: "auto",
    marginTop: "22px",
  },

  performanceTable: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "750px",
    textAlign: "left",
  },

  performanceTh: {
    padding: "14px 12px",
    background: "#f1f5f9",
    color: "#334155",
    fontSize: "13px",
    borderBottom: "1px solid #e2e8f0",
    whiteSpace: "nowrap",
  },

  performanceTd: {
    padding: "15px 12px",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "13px",
    verticalAlign: "middle",
  },

  pendingCount: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "5px 10px",
    borderRadius: "12px",
    fontWeight: "bold",
  },

  progressCount: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "5px 10px",
    borderRadius: "12px",
    fontWeight: "bold",
  },

  resolvedCount: {
    background: "#dcfce7",
    color: "#15803d",
    padding: "5px 10px",
    borderRadius: "12px",
    fontWeight: "bold",
  },

  accountStatus: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "bold",
  },

  // PAGINATION

  pagination: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px",
    marginTop: "22px",
    padding: "15px 0",
    flexWrap: "wrap",
  },

  pageButton: {
    padding: "9px 14px",
    background: "#2563eb",
    color: "white",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  pageNumberButton: {
    minWidth: "36px",
    padding: "9px 12px",
    background: "#e2e8f0",
    color: "#334155",
    border: 0,
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  activePageButton: {
    background: "#172554",
    color: "white",
  },

  disabledPageButton: {
    background: "#cbd5e1",
    color: "#64748b",
    cursor: "not-allowed",
  },

  pageInfo: {
    color: "#475569",
    fontSize: "13px",
    fontWeight: "600",
    marginLeft: "5px",
  },
};

export default AdminDashboard;
