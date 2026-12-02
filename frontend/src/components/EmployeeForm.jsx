import { useState } from 'react'

export default function EmployeeForm({ apiUrl, employee = null, onCreated, onUpdated, onCancel }) {
	const isEditing = employee !== null
	const [formData, setFormData] = useState(() => ({
		name: employee?.name ?? '',
		email: employee?.email ?? '',
		department: employee?.department ?? '',
		designation: employee?.designation ?? '',
		salary: employee?.salary ?? '',
	}))
	const [submitting, setSubmitting] = useState(false)
	const [error, setError] = useState('')
	const [fieldErrors, setFieldErrors] = useState({})

	async function handleSubmit(event) {
		event.preventDefault()
		setError('')

		const validationErrors = {}
		const name = formData.name.trim()
		const department = formData.department.trim()
		const salary = formData.salary.trim()
		if (!name) validationErrors.name = 'Enter an employee name.'
		else if (name.length > 100) validationErrors.name = 'Name must be 100 characters or fewer.'
		if (department.length > 100) validationErrors.department = 'Department must be 100 characters or fewer.'
		if (salary && !/^\d{1,8}(\.\d{1,2})?$/.test(salary)) {
			validationErrors.salary = 'Enter a salary from 0 to 99,999,999.99 with at most 2 decimal places.'
		}
		setFieldErrors(validationErrors)
		if (Object.keys(validationErrors).length > 0) return

		setSubmitting(true)

		try {
			const endpoint = isEditing ? `${apiUrl}/employees/${employee.id}` : `${apiUrl}/employees`
			const response = await fetch(endpoint, {
				method: isEditing ? 'PUT' : 'POST',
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
				const detail = Array.isArray(result.detail)
					? result.detail.map((item) => item.msg).join(' ')
					: result.detail
				throw new Error(detail || `Could not ${isEditing ? 'update' : 'add'} employee (HTTP ${response.status}).`)
			}
			if (isEditing) onUpdated(result)
			else onCreated(result)
		} catch (requestError) {
			setError(requestError.message || 'Unable to add employee.')
		} finally {
			setSubmitting(false)
		}
	}

	function updateField(field, value) {
		setFormData((currentData) => ({ ...currentData, [field]: value }))
		setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: '' }))
	}

	return (
		<div className="add-employee-panel">
			<h3>{isEditing ? `Update ${employee.name}` : 'Add employee'}</h3>
			<form className="employee-form" onSubmit={handleSubmit}>
				<div className="form-grid">
					<label>
						Name
						<input
							maxLength="100"
							required
							value={formData.name}
							aria-invalid={Boolean(fieldErrors.name)}
							aria-describedby={fieldErrors.name ? 'employee-name-error' : undefined}
							onChange={(event) => updateField('name', event.target.value)}
						/>
						{fieldErrors.name && <small id="employee-name-error" className="field-error">{fieldErrors.name}</small>}
					</label>
					<label>
						Email
						<input type="email" maxLength="100" required value={formData.email} onChange={(event) => updateField('email', event.target.value)} />
					</label>
					<label>
						Department
						<input
							maxLength="100"
							value={formData.department}
							aria-invalid={Boolean(fieldErrors.department)}
							aria-describedby={fieldErrors.department ? 'employee-department-error' : undefined}
							onChange={(event) => updateField('department', event.target.value)}
						/>
						{fieldErrors.department && <small id="employee-department-error" className="field-error">{fieldErrors.department}</small>}
					</label>
					<label>
						Designation
						<input maxLength="100" value={formData.designation} onChange={(event) => updateField('designation', event.target.value)} />
					</label>
					<label>
						Salary
						<input
							type="number"
							min="0"
							max="99999999.99"
							step="0.01"
							value={formData.salary}
							aria-invalid={Boolean(fieldErrors.salary)}
							aria-describedby={fieldErrors.salary ? 'employee-salary-error' : undefined}
							onChange={(event) => updateField('salary', event.target.value)}
						/>
						{fieldErrors.salary && <small id="employee-salary-error" className="field-error">{fieldErrors.salary}</small>}
					</label>
				</div>
				{error && <p className="error" role="alert">{error}</p>}
				<div className="form-actions">
					<button type="button" className="secondary-button" onClick={onCancel} disabled={submitting}>Cancel</button>
					<button type="submit" disabled={submitting}>
						{submitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add employee'}
					</button>
				</div>
			</form>
		</div>
	)
}