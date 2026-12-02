import { useEffect, useMemo, useState } from 'react'
import './App.css'
import EmployeeDetails from './components/EmployeeDetails.jsx'
import EmployeeDirectoryControls from './components/EmployeeDirectoryControls.jsx'
import EmployeeForm from './components/EmployeeForm.jsx'
import EmployeeHeader from './components/EmployeeHeader.jsx'
import EmployeeSummary from './components/EmployeeSummary.jsx'
import EmployeeTable from './components/EmployeeTable.jsx'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

function App() {
	const [employees, setEmployees] = useState([])
	const [selectedEmployeeId, setSelectedEmployeeId] = useState(null)
	const [employeeDetailsResult, setEmployeeDetailsResult] = useState(null)
	const [search, setSearch] = useState('')
	const [employeeIdQuery, setEmployeeIdQuery] = useState('')
	const [employeeIdError, setEmployeeIdError] = useState('')
	const [department, setDepartment] = useState('all')
	const [showEmployeeForm, setShowEmployeeForm] = useState(false)
	const [editingEmployee, setEditingEmployee] = useState(null)
	const [employeeActionError, setEmployeeActionError] = useState('')
	const [employeeActionPending, setEmployeeActionPending] = useState(false)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

		async function requestEmployees(signal) {
			const response = await fetch(`${API_URL}/employees`, { signal })
			if (!response.ok) throw new Error(`Could not load employees (HTTP ${response.status}).`)

			const data = await response.json()
			if (!Array.isArray(data)) throw new Error('The employee service returned an unexpected response.')
			return data
		}

		async function requestEmployeeById(employeeId, signal) {
			const response = await fetch(`${API_URL}/employees/${employeeId}`, { signal })
			if (!response.ok) throw new Error(`Could not load employee details (HTTP ${response.status}).`)
			return response.json()
		}

		function updateEmployees(data) {
			setEmployees(data)
			setSelectedEmployeeId((currentId) =>
				data.some((employee) => employee.id === currentId) ? currentId : (data[0]?.id ?? null),
			)
		}

	function refreshEmployees() {
		setLoading(true)
		setError('')
		requestEmployees()
			.then(updateEmployees)
			.catch((requestError) => setError(requestError.message || 'Unable to connect to the employee service.'))
			.finally(() => setLoading(false))
	}

	useEffect(() => {
		const controller = new AbortController()
		async function loadInitialEmployees() {
			try {
				const data = await requestEmployees(controller.signal)
				if (!controller.signal.aborted) updateEmployees(data)
			} catch (requestError) {
				if (requestError.name !== 'AbortError') {
					setError(requestError.message || 'Unable to connect to the employee service.')
				}
			} finally {
				if (!controller.signal.aborted) setLoading(false)
			}
		}

		loadInitialEmployees()
		return () => controller.abort()
	}, [])

	useEffect(() => {
		if (selectedEmployeeId === null) return

		const controller = new AbortController()
		async function loadEmployeeDetails() {
			try {
				const employee = await requestEmployeeById(selectedEmployeeId, controller.signal)
				if (!controller.signal.aborted) {
					setEmployeeDetailsResult({ id: selectedEmployeeId, employee })
				}
			} catch (requestError) {
				if (!controller.signal.aborted) {
					setEmployeeDetailsResult({
						id: selectedEmployeeId,
						error: requestError.message || 'Unable to load employee details.',
					})
				}
			}
		}

		loadEmployeeDetails()
		return () => controller.abort()
	}, [selectedEmployeeId])

	const departments = useMemo(
		() => [...new Set(employees.map((employee) => employee.department).filter(Boolean))].sort(),
		[employees],
	)

	const filteredEmployees = useMemo(() => {
		const query = search.trim().toLowerCase()
		return employees.filter((employee) => {
			const matchesDepartment = department === 'all' || employee.department === department
			const searchableFields = [String(employee.id), employee.name, employee.email, employee.department, employee.designation]
			const matchesSearch = !query || searchableFields.some((value) => value?.toLowerCase().includes(query))
			return matchesDepartment && matchesSearch
		})
	}, [employees, search, department])

	const selectedEmployeeResult = employeeDetailsResult?.id === selectedEmployeeId ? employeeDetailsResult : null

	function findEmployeeById(event) {
		event.preventDefault()
		const employeeId = Number(employeeIdQuery)
		if (!Number.isSafeInteger(employeeId) || employeeId < 1 || employeeId > 2_147_483_647) {
			setEmployeeIdError('Enter a whole employee ID from 1 to 2,147,483,647.')
			return
		}
		setEmployeeIdError('')
		selectEmployee(employeeId)
	}

	function selectEmployee(employeeId) {
		setEditingEmployee(null)
		setEmployeeActionError('')
		setSelectedEmployeeId(employeeId)
	}

	function handleEmployeeCreated(employee) {
		setEmployees((currentEmployees) => [employee, ...currentEmployees.filter((item) => item.id !== employee.id)])
		setSearch('')
		setDepartment('all')
		setShowEmployeeForm(false)
		setSelectedEmployeeId(employee.id)
	}

	function handleEmployeeUpdated(employee) {
		setEmployees((currentEmployees) => currentEmployees.map((item) => item.id === employee.id ? employee : item))
		setEmployeeDetailsResult({ id: employee.id, employee })
		setEditingEmployee(null)
		setSelectedEmployeeId(employee.id)
	}

	async function handleEmployeeDelete(employee) {
		if (!window.confirm(`Delete ${employee.name}? This action cannot be undone.`)) return

		setEmployeeActionPending(true)
		setEmployeeActionError('')
		try {
			const response = await fetch(`${API_URL}/employees/${employee.id}`, { method: 'DELETE' })
			const result = await response.json().catch(() => ({}))
			if (!response.ok) throw new Error(result.detail || `Could not delete employee (HTTP ${response.status}).`)

			setEmployees((currentEmployees) => currentEmployees.filter((item) => item.id !== employee.id))
			setEmployeeDetailsResult(null)
			setSelectedEmployeeId(null)
			setEditingEmployee(null)
		} catch (requestError) {
			setEmployeeActionError(requestError.message || 'Unable to delete employee.')
		} finally {
			setEmployeeActionPending(false)
		}
	}

	return (
		<div className="app-container">
			<EmployeeHeader loading={loading} onRefresh={refreshEmployees} />
			<main className="main-content">
				<EmployeeSummary loading={loading} count={employees.length} />
				<section className="search-section" aria-labelledby="directory-heading">
					<EmployeeDirectoryControls
						departments={departments}
						department={department}
						search={search}
						employeeIdQuery={employeeIdQuery}
						employeeIdError={employeeIdError}
						loading={loading}
						shownCount={filteredEmployees.length}
						showEmployeeForm={showEmployeeForm}
						onDepartmentChange={setDepartment}
						onSearchChange={setSearch}
						onEmployeeIdQueryChange={(value) => {
							setEmployeeIdQuery(value)
							setEmployeeIdError('')
						}}
						onFindById={findEmployeeById}
						onToggleEmployeeForm={() => {
							setEditingEmployee(null)
							setShowEmployeeForm((visible) => !visible)
						}}
					/>
					{editingEmployee && (
						<EmployeeForm
							apiUrl={API_URL}
							employee={editingEmployee}
							onUpdated={handleEmployeeUpdated}
							onCancel={() => setEditingEmployee(null)}
						/>
					)}
					{showEmployeeForm && (
						<EmployeeForm
							apiUrl={API_URL}
							onCreated={handleEmployeeCreated}
							onCancel={() => setShowEmployeeForm(false)}
						/>
					)}
					<EmployeeTable
						employees={filteredEmployees}
						totalEmployees={employees.length}
						loading={loading}
						error={error}
						apiUrl={API_URL}
						selectedEmployeeId={selectedEmployeeId}
						onSelect={selectEmployee}
						onRetry={refreshEmployees}
					/>
				</section>
				<EmployeeDetails
					selectedEmployeeId={selectedEmployeeId}
					result={selectedEmployeeResult}
					actionError={employeeActionError}
					actionPending={employeeActionPending}
					onEdit={(employee) => {
						setEmployeeActionError('')
						setShowEmployeeForm(false)
						setEditingEmployee(employee)
					}}
					onDelete={handleEmployeeDelete}
				/>
			</main>
		</div>
	)
}

export default App
