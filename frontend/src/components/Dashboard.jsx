import { useCallback, useEffect, useMemo, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { api } from "../api.js";
import Button from "./Button.jsx";
import TaskModal from "./TaskModal.jsx";

const STATUS_LABELS = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

// Cell renderers read the shared handlers from `context`.
function StatusCell({ data, context }) {
  return (
    <span className={`status-pill status-${data.status}`}>
      <select
        aria-label="Change status"
        value={data.status}
        onChange={(e) => context.onStatus(data, e.target.value)}
      >
        {Object.entries(STATUS_LABELS).map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </span>
  );
}

function ActionsCell({ data, context }) {
  return (
    <div className="row-actions">
      <Button size="sm" variant="ghost" onClick={() => context.onEdit(data)}>
        Edit
      </Button>
      <Button
        size="sm"
        variant="danger-ghost"
        onClick={() => context.onDelete(data)}
      >
        Delete
      </Button>
    </div>
  );
}

function SkeletonRows() {
  return (
    <div className="skeleton-list" aria-label="Loading tasks">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="skeleton-row" />
      ))}
    </div>
  );
}

export default function Dashboard({ token, onLogout, onUnauthorized }) {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // null | { task: null | task }

  const filtersActive = statusFilter !== "all" || categoryFilter !== "all";

  const handleError = useCallback(
    (err) => {
      if (err.status === 401) return onUnauthorized();
      setError(
        "We could not load your tasks. Check your connection and try again.",
      );
    },
    [onUnauthorized],
  );

  const loadCategories = useCallback(async () => {
    try {
      const res = await api("/categories");
      setCategories(res.data);
    } catch (err) {
      handleError(err);
    }
  }, [handleError]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (categoryFilter !== "all") params.set("category_id", categoryFilter);
    const qs = params.toString() ? `?${params}` : "";
    try {
      const res = await api(`/tasks${qs}`, { token });
      setTasks(res.data);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, categoryFilter, handleError]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);
  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const replaceTask = (updated) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleStatus = async (task, status) => {
    try {
      const res = await api(`/tasks/${task.id}`, {
        method: "PUT",
        body: { status },
        token,
      });
      replaceTask(res.data);
    } catch (err) {
      handleError(err);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This can't be undone.`))
      return;
    try {
      await api(`/tasks/${task.id}`, { method: "DELETE", token });
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      handleError(err);
    }
  };

  const handleSaved = () => {
    setModal(null);
    loadTasks(); // reload so the list still respects the active filters
  };

  const context = {
    onStatus: handleStatus,
    onEdit: (task) => setModal({ task }),
    onDelete: handleDelete,
  };

  const columnDefs = useMemo(
    () => [
      {
        headerName: "#",
        width: 70,
        maxWidth: 80,
        sortable: false,
        resizable: false,
        suppressMovable: true,
        valueGetter: (p) => (p.node?.rowIndex ?? 0) + 1,
        cellStyle: {
          color: "var(--muted)",
          fontVariantNumeric: "tabular-nums",
        },
      },
      { field: "title", headerName: "Title", flex: 2, minWidth: 180 },
      {
        headerName: "Description",
        flex: 3,
        valueGetter: (p) => {
          const d = p.data?.description || "";
          return d.length > 60 ? `${d.slice(0, 60)}…` : d;
        },
      },
      {
        headerName: "Category",
        flex: 1,
        valueGetter: (p) => p.data?.category?.name || "",
        cellRenderer: (p) =>
          p.value ? <span className="chip">{p.value}</span> : null,
      },
      {
        field: "due_date",
        headerName: "Due",
        flex: 1,
        valueFormatter: (p) =>
          p.value
            ? new Date(`${p.value}T00:00`).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "—",
      },
      {
        headerName: "Status",
        cellRenderer: StatusCell,
        flex: 1.4,
        sortable: false,
      },
      {
        headerName: "",
        cellRenderer: ActionsCell,
        flex: 1.2,
        sortable: false,
        filter: false,
      },
    ],
    [],
  );

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            ✓
          </span>
          Task Manager
        </div>
        <div className="topbar-actions">
          <Button
            variant="primary"
            onClick={() => setModal({ task: null })}
            disabled={categories.length === 0}
          >
            New task
          </Button>
          <Button variant="ghost" className="btn-on-dark" onClick={onLogout}>
            Log out
          </Button>
        </div>
      </header>

      <main className="main">
        <div className="page-head">
          <h1>Tasks</h1>
          <p className="muted">
            {loading && tasks.length === 0
              ? "Loading your tasks…"
              : `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}${filtersActive ? " match these filters" : ""}`}
          </p>
        </div>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <Button size="sm" variant="secondary" onClick={loadTasks}>
              Retry
            </Button>
          </div>
        )}

        <section className="card">
          <div className="toolbar">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              {Object.entries(STATUS_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {filtersActive && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStatusFilter("all");
                  setCategoryFilter("all");
                }}
              >
                Clear filters
              </Button>
            )}
          </div>

          {loading && tasks.length === 0 ? (
            <SkeletonRows />
          ) : !loading && tasks.length === 0 ? (
            <div className="empty">
              <span className="empty-icon" aria-hidden="true">
                {filtersActive ? "⌕" : "+"}
              </span>
              <h3>
                {filtersActive
                  ? "No tasks match these filters"
                  : "No tasks yet"}
              </h3>
              <p>
                {filtersActive
                  ? "Try a different status or category."
                  : "Create your first task to get started."}
              </p>
              {filtersActive ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setStatusFilter("all");
                    setCategoryFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => setModal({ task: null })}
                  disabled={categories.length === 0}
                >
                  New task
                </Button>
              )}
            </div>
          ) : (
            <div className="grid-wrap">
              {loading && (
                <div
                  className="grid-loading"
                  role="status"
                  aria-label="Refreshing"
                >
                  <span className="spinner spinner-lg" />
                </div>
              )}
              <div className="grid-area">
                <AgGridReact
                  className="ag-theme-quartz"
                  rowData={tasks}
                  columnDefs={columnDefs}
                  context={context}
                  getRowId={(p) => String(p.data.id)}
                  defaultColDef={{ resizable: true, sortable: true }}
                  pagination={true}
                  paginationPageSize={10}
                  paginationPageSizeSelector={[10, 25, 50]}
                />
              </div>
            </div>
          )}
        </section>
      </main>

      {modal && (
        <TaskModal
          task={modal.task}
          categories={categories}
          token={token}
          onSaved={handleSaved}
          onClose={() => setModal(null)}
          onUnauthorized={onUnauthorized}
        />
      )}
    </>
  );
}
