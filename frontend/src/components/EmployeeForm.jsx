import { useState } from 'react'

export default function EmployeeForm({ apiUrl, onCreated, onCancel }) {
	const [formData, setFormData] = useState({
		name: '',
		email: '',
		department: '',
		designation: '',
		salary: '',
	})
	const [submitting, setSubmitting] = useState(false)
	const [error, setError] = useState('')

	async function handleSubmit(event) {
		event.preventDefault()
		setSubmitting(true)
		setError('')

		try {
			const response = await fetch(`${apiUrl}/employees`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: formData.name.trim(),
					email: formData.email.trim(),
					department: formData.department.trim() || null,
					designation: formData.designation.trim() || null,
					salary: formData.salary === '' ? null : Number(formData.salary),
				}),
			})
			const result = await response.json().catch(() => ({}))
			if (!response.ok) {
				throw new Error(result.detail || `Could not add employee (HTTP ${response.status}).`)
			}
			onCreated(result)
		} catch (requestError) {
			setError(requestError.message || 'Unable to add employee.')
		} finally {
			setSubmitting(false)
		}
	}

	function updateField(field, value) {
		setFormData((currentData) => ({ ...currentData, [field]: value }))
	}

	return (
		<div className="add-employee-panel">
			<h3>Add employee</h3>
			<form className="employee-form" onSubmit={handleSubmit}>
				<div className="form-grid">
					<label>
						Name
						<input maxLength="100" required value={formData.name} onChange={(event) => updateField('name', event.target.value)} />
					</label>
					<label>
						Email
						<input type="email" maxLength="100" required value={formData.email} onChange={(event) => updateField('email', event.target.value)} />
					</label>
					<label>
						Department
						<input maxLength="100" value={formData.department} onChange={(event) => updateField('department', event.target.value)} />
					</label>
					<label>
						Designation
						<input maxLength="100" value={formData.designation} onChange={(event) => updateField('designation', event.target.value)} />
					</label>
					<label>
						Salary
						<input type="number" min="0" step="0.01" value={formData.salary} onChange={(event) => updateField('salary', event.target.value)} />
					</label>
				</div>
				{error && <p className="error" role="alert">{error}</p>}
				<div className="form-actions">
					<button type="button" className="secondary-button" onClick={onCancel} disabled={submitting}>Cancel</button>
					<button type="submit" disabled={submitting}>{submitting ? 'Adding…' : 'Add employee'}</button>
				</div>
			</form>
		</div>
	)
}