export default function EmployeeDirectoryControls({
	departments,
	department,
	search,
	employeeIdQuery,
	employeeIdError,
	loading,
	shownCount,
	showEmployeeForm,
	onDepartmentChange,
	onSearchChange,
	onEmployeeIdQueryChange,
	onFindById,
	onToggleEmployeeForm,
}) {
	return (
		<>
			<div className="section-heading">
				<div>
					<p className="eyebrow">TEAM ROSTER</p>
					<h2 id="directory-heading">All employees</h2>
				</div>
				<div className="directory-actions">
					<span className="result-count" aria-live="polite">
						{loading ? 'Loading…' : `${shownCount} shown`}
					</span>
					<button type="button" onClick={onToggleEmployeeForm}>
						{showEmployeeForm ? 'Close form' : 'Add employee'}
					</button>
				</div>
			</div>

			<div className="search-controls">
				<label className="search-input-wrap">
					<span className="visually-hidden">Search employees</span>
					<input
						type="search"
						placeholder="Search name, email, role, or ID…"
						value={search}
						onChange={(event) => onSearchChange(event.target.value)}
					/>
				</label>
				<label className="department-filter">
					<span className="visually-hidden">Filter by department</span>
					<select value={department} onChange={(event) => onDepartmentChange(event.target.value)}>
						<option value="all">All departments</option>
						{departments.map((item) => <option key={item} value={item}>{item}</option>)}
					</select>
				</label>
			</div>

			<form className="id-search" onSubmit={onFindById}>
				<label>
					Find profile by ID
					<input
						type="number"
						min="1"
						max="2147483647"
						step="1"
						placeholder="Employee ID"
						value={employeeIdQuery}
						aria-invalid={Boolean(employeeIdError)}
						aria-describedby={employeeIdError ? 'employee-id-error' : undefined}
						onChange={(event) => onEmployeeIdQueryChange(event.target.value)}
						required
					/>
					{employeeIdError && <small id="employee-id-error" className="field-error">{employeeIdError}</small>}
				</label>
				<button type="submit">Find by ID</button>
			</form>
		</>
	)
}