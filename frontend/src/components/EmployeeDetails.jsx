import { formatSalary, getInitials } from './employeeUtils.js'

export default function EmployeeDetails({ selectedEmployeeId, result, actionError, actionPending, onEdit, onDelete }) {
	if (selectedEmployeeId === null) return null

	return (
		<section className="employee-details" aria-labelledby="details-heading">
			{!result ? (
				<p className="loading" role="status">Loading employee details…</p>
			) : result.error ? (
				<p className="error" role="alert">{result.error}</p>
			) : (
				<>
					<div className="details-title">
						<div className="avatar avatar-large" aria-hidden="true">{getInitials(result.employee.name)}</div>
						<div>
							<p className="eyebrow">EMPLOYEE PROFILE</p>
							<h2 id="details-heading">{result.employee.name}</h2>
						</div>
					</div>
					<dl className="details-grid">
						<div><dt>Email</dt><dd><a href={`mailto:${result.employee.email}`}>{result.employee.email}</a></dd></div>
						<div><dt>Department</dt><dd>{result.employee.department || 'Unassigned'}</dd></div>
						<div><dt>Designation</dt><dd>{result.employee.designation || 'Not provided'}</dd></div>
						<div><dt>Salary</dt><dd>{formatSalary(result.employee.salary)}</dd></div>
						<div><dt>Employee ID</dt><dd>#{result.employee.id}</dd></div>
					</dl>
					{actionError && <p className="error" role="alert">{actionError}</p>}
					<div className="profile-actions">
						<button type="button" className="secondary-button" onClick={() => onEdit(result.employee)} disabled={actionPending}>
							Edit employee
						</button>
						<button type="button" className="danger-button" onClick={() => onDelete(result.employee)} disabled={actionPending}>
							{actionPending ? 'Deleting…' : 'Delete employee'}
						</button>
					</div>
				</>
			)}
		</section>
	)
}