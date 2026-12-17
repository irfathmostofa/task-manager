import { useState } from 'react';
import { api, fieldErrors } from '../api.js';
import Button from './Button.jsx';

const STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export default function TaskModal({ task, categories, token, onSaved, onClose, onUnauthorized }) {
  const isEdit = Boolean(task);
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'pending',
    category_id: task?.category_id ?? categories[0]?.id ?? '',
    due_date: task?.due_date ?? '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const body = { ...form, category_id: Number(form.category_id), due_date: form.due_date || null };
    try {
      const data = await api(isEdit ? `/tasks/${task.id}` : '/tasks', {
        method: isEdit ? 'PUT' : 'POST',
        body,
        token,
      });
      onSaved(data.data);
    } catch (err) {
      if (err.status === 422) setErrors(fieldErrors(err));
      else if (err.status === 401) onUnauthorized();
      else setErrors({ form: 'Could not save the task. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3 style={{ marginTop: 0 }}>{isEdit ? 'Edit task' : 'New task'}</h3>
        {errors.form && <div className="error-banner">{errors.form}</div>}

        <div className="field">
          <label>Title</label>
          <input value={form.title} onChange={update('title')} />
          {errors.title && <div className="error-text">{errors.title}</div>}
        </div>

        <div className="field">
          <label>Description</label>
          <textarea rows={3} value={form.description} onChange={update('description')} />
          {errors.description && <div className="error-text">{errors.description}</div>}
        </div>

        <div className="field">
          <label>Category</label>
          <select value={form.category_id} onChange={update('category_id')}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {errors.category_id && <div className="error-text">{errors.category_id}</div>}
        </div>

        <div className="field">
          <label>Status</label>
          <select value={form.status} onChange={update('status')}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          {errors.status && <div className="error-text">{errors.status}</div>}
        </div>

        <div className="field">
          <label>Due date</label>
          <input type="date" value={form.due_date} onChange={update('due_date')} />
          {errors.due_date && <div className="error-text">{errors.due_date}</div>}
        </div>

        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="primary" loading={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </div>
      </form>
    </div>
  );
}
