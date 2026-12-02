export default function EmployeeHeader({ loading, onRefresh }) {
	return (
		<header className="header">
			<div>
				<p className="eyebrow">PEOPLE OPERATIONS</p>
				<h1>Employee directory</h1>
				<p>Browse your team and find employee details.</p>
			</div>
			<button className="refresh-button" type="button" onClick={onRefresh} disabled={loading}>
				{loading ? 'Refreshing…' : 'Refresh directory'}
			</button>
		</header>
	)
}