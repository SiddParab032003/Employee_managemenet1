export function formatSalary(salary) {
	if (salary === null || salary === undefined || salary === '') return 'Not provided'

	const amount = Number(salary)
	return Number.isFinite(amount)
		? new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(amount)
		: salary
}

export function getInitials(name = '') {
	return name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase()
}