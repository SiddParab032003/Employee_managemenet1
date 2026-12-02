import { formatSalary, getInitials } from './employeeUtils.js'

export default function EmployeeTable({
	employees,
	totalEmployees,
	loading,
	error,
	apiUrl,
	selectedEmployeeId,
	onSelect,
	onRetry,
}) {
	return (
		<>
			{error && (
				<div className="error" role="alert">
					<span>{error} Check that the backend is running at {apiUrl}.</span>
					<button className="secondary-button" type="button" onClick={onRetry}>Try again</button>
				</div>
			)}

			<div className="table-wrapper">
				<table>
					<thead>
						<tr>
							<th scope="col">ID</th>
							<th scope="col">Employee</th>
							<th scope="col">Department</th>
							<th scope="col">Designation</th>
							<th scope="col">Salary</th>
						</tr>
					</thead>
					<tbody>
						{!loading && !error && employees.map((employee) => (
							<tr
								key={employee.id}
								className={selectedEmployeeId === employee.id ? 'selected-row' : ''}
								onClick={() => onSelect(employee.id)}
								onKeyDown={(event) => {
									if (event.key === 'Enter' || event.key === ' ') onSelect(employee.id)
								}}
								tabIndex={0}
								aria-selected={selectedEmployeeId === employee.id}
							>
								<td>#{employee.id}</td>
								<td>
									<div className="employee-cell">
										<span className="avatar" aria-hidden="true">{getInitials(employee.name)}</span>
										<span>
											<strong>{employee.name}</strong>
											<small>{employee.email}</small>
										</span>
									</div>
								</td>
								<td>{employee.department || 'Unassigned'}</td>
								<td>{employee.designation || 'Not provided'}</td>
								<td>{formatSalary(employee.salary)}</td>
							</tr>
						))}
						{!loading && !error && employees.length === 0 && (
							<tr>
								<td className="empty-state" colSpan="5">
									{totalEmployees === 0 ? 'No employees have been added yet.' : 'No employees match your search.'}
								</td>
							</tr>
						)}
						{loading && <tr><td className="empty-state" colSpan="5">Loading employee records…</td></tr>}
					</tbody>
				</table>
			</div>
		</>
	)
}