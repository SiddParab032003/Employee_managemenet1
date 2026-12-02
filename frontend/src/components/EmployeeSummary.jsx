export default function EmployeeSummary({ loading, count }) {
	return (
		<section className="summary-card" aria-label="Employee count">
			<div>
				<p>Employees</p>
				<h2>{loading ? '—' : count}</h2>
			</div>
			<span className="employee-icon" aria-hidden="true">◉</span>
		</section>
	)
}