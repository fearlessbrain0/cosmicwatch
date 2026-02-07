document.addEventListener("DOMContentLoaded", () => {

const grid = document.querySelector(".watchlist-grid");


let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];

if (watchlist.length === 0) {
	grid.innerHTML = `
	<div class="empty-watchlist">
	🚀 No Asteroids Being Monitored
	<br>
	Track objects from dashboard to begin surveillance.
	</div>
	`;
	return;
}

// Normalize legacy entries (strings) to objects with minimal data
watchlist = watchlist.map(item => {
	if (typeof item === 'string') {
		return { name: item, velocity: 0, distance: 0, date: new Date().toISOString(), risk: 'LOW' };
	}
	return item;
});

/* ================= SORT BY RISK ================= */
const riskPriority = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
watchlist.sort((a, b) => (riskPriority[b.risk] || 0) - (riskPriority[a.risk] || 0));

/* ================= DISPLAY WATCHLIST ================= */
watchlist.forEach(ast => {
	const card = document.createElement('div');
	card.className = 'asteroid-card';

	// header
	const header = document.createElement('div');
	header.className = 'card-header';
	const h4 = document.createElement('h4'); h4.textContent = ast.name || 'Unknown';
	const risk = document.createElement('span');
	const r = (ast.risk || 'LOW').toUpperCase();
	let rClass = 'safe';
	if (r === 'MEDIUM') rClass = 'medium';
	if (r === 'HIGH' || r === 'CRITICAL') rClass = 'danger';
	risk.className = 'risk ' + rClass;
	risk.textContent = r;
	header.appendChild(h4); header.appendChild(risk);

	// data grid
	const dataGrid = document.createElement('div'); dataGrid.className = 'data-grid';

	// Closest Approach (if distance in km, convert to AU)
	const caBox = document.createElement('div'); caBox.className = 'data-box';
	const caLabel = document.createElement('div'); caLabel.className = 'label'; caLabel.textContent = 'Closest Approach';
	const caValue = document.createElement('div'); caValue.className = 'value';
	if (ast.closest_approach) caValue.textContent = ast.closest_approach + ' AU';
	else if (ast.distance) caValue.textContent = (ast.distance / 149597870).toFixed(3) + ' AU';
	else caValue.textContent = 'N/A';
	caBox.appendChild(caLabel); caBox.appendChild(caValue);

	// Velocity
	const vBox = document.createElement('div'); vBox.className = 'data-box';
	const vLabel = document.createElement('div'); vLabel.className = 'label'; vLabel.textContent = 'Velocity';
	const vValue = document.createElement('div'); vValue.className = 'value'; vValue.textContent = (ast.velocity || 0) + ' km/h';
	vBox.appendChild(vLabel); vBox.appendChild(vValue);

	// Diameter
	const dBox = document.createElement('div'); dBox.className = 'data-box';
	const dLabel = document.createElement('div'); dLabel.className = 'label'; dLabel.textContent = 'Estimated Diameter';
	const dValue = document.createElement('div'); dValue.className = 'value'; dValue.textContent = (ast.diameter || 'N/A');
	dBox.appendChild(dLabel); dBox.appendChild(dValue);

	// Orbit Period
	const oBox = document.createElement('div'); oBox.className = 'data-box';
	const oLabel = document.createElement('div'); oLabel.className = 'label'; oLabel.textContent = 'Orbit Period';
	const oValue = document.createElement('div'); oValue.className = 'value'; oValue.textContent = (ast.orbit_period || 'N/A');
	oBox.appendChild(oLabel); oBox.appendChild(oValue);

	dataGrid.appendChild(caBox);
	dataGrid.appendChild(vBox);
	dataGrid.appendChild(dBox);
	dataGrid.appendChild(oBox);

	// remove button
	const btn = document.createElement('button'); btn.className = 'remove-btn'; btn.textContent = 'Stop Tracking';
	btn.addEventListener('click', () => removeAsteroid(ast.name));

	// assemble
	card.appendChild(header);
	card.appendChild(dataGrid);
	card.appendChild(btn);

	grid.appendChild(card);
});

});

/* ================= REMOVE ASTEROID ================= */

function removeAsteroid(name){

let list =
JSON.parse(localStorage.getItem("watchlist")) || [];

list = list.filter(ast => {
	if (typeof ast === 'string') return ast !== name;
	return ast.name !== name;
});

localStorage.setItem("watchlist", JSON.stringify(list));

showToast(`${name} removed from watchlist`);

setTimeout(() => location.reload(), 800);
}

/* ================= COUNTDOWN ================= */

function getCountdown(date){

const today = new Date();
const approach = new Date(date);

const diff = approach - today;

return Math.ceil(diff / (1000*60*60*24));
}

/* ================= TOAST NOTIFICATION ================= */

function showToast(msg){

const toast = document.createElement("div");
toast.className = "toast";
toast.textContent = msg;

document.body.appendChild(toast);

setTimeout(() => toast.remove(), 3000);
}
