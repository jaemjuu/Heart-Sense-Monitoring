const CHANNEL_ID = '3355537'; // Ganti dgan ID kau
const READ_API_KEY = '3MZ5TYVHOGVLDQ2F'; 

// CONFIGURATION
const LOGIN_EMAIL = "admin@health.com";
const LOGIN_PASS = "123456";

let chart;
let updateTimer;

// 1. LOGIN SYSTEM
function checkLogin() {
    const email = document.getElementById('email').value;
    const pass = document.getElementById('password').value;
    const error = document.getElementById('login-error');

    if (email === LOGIN_EMAIL && pass === LOGIN_PASS) {
        document.getElementById('login-screen').classList.add('d-none');
        document.getElementById('dashboard-screen').classList.remove('d-none');
        
        initChart();
        startFetching();
    } else {
        error.classList.remove('d-none');
    }
}

function logout() {
    location.reload(); // Lock balik website
}

// 2. CHART INITIALIZATION
function initChart() {
    const ctx = document.getElementById('heartChart').getContext('2d');
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Heart Rate (BPM)',
                data: [],
                borderColor: '#ff4d4d',
                backgroundColor: 'rgba(255, 77, 77, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: false, grid: { color: '#333' } } }
        }
    });
}

// 3. DATA FETCHING (THINGSPEAK)
function startFetching() {
    fetchData();
    updateTimer = setInterval(fetchData, 15000); // 15 saat limit ThingSpeak
}

function fetchData() {
    fetch(`https://api.thingspeak.com/channels/${CHANNEL_ID}/feeds.json?api_key=${READ_API_KEY}&results=10`)
    .then(res => res.json())
    .then(data => {
        const feeds = data.feeds;
        const latest = feeds[feeds.length - 1];

        const bpm = parseInt(latest.field1) || 0;
        const xd = parseInt(latest.field2) || 0;

        // Update Text
        document.getElementById('bpm-val').innerText = bpm;
        document.getElementById('xd-val').innerText = xd;

        // Update Status Badge
        const status = document.getElementById('bpm-status');
        if (bpm < 60) { status.innerText = "LOW"; status.className = "badge bg-warning text-dark"; }
        else if (bpm > 100) { status.innerText = "HIGH"; status.className = "badge bg-danger"; }
        else { status.innerText = "NORMAL"; status.className = "badge bg-success"; }

        // Update Chart
        chart.data.labels = feeds.map((f, i) => i + 1);
        chart.data.datasets[0].data = feeds.map(f => f.field1);
        chart.update();

        // Update History Log
        addHistory(bpm, xd, status.innerText);
    })
    .catch(err => console.log("Error:", err));
}

function addHistory(bpm, xd, statusText) {
    const log = document.getElementById('history-log');
    const time = new Date().toLocaleTimeString();
    
    const row = document.createElement('tr');
    row.innerHTML = `<td>${time}</td><td>${bpm}</td><td>${xd}</td><td>${statusText}</td>`;
    
    log.insertBefore(row, log.firstChild);
    if (log.children.length > 10) log.removeChild(log.lastChild);
}

// 4. FLOATING SYMBOLS GENERATOR
function createSymbols() {
    const container = document.getElementById('floating-bg');
    const icons = ['✚', '♥', '⚕', '💊', '⚕'];
    for (let i = 0; i < 15; i++) {
        const span = document.createElement('span');
        span.className = 'symbol';
        span.innerText = icons[Math.floor(Math.random() * icons.length)];
        span.style.left = Math.random() * 100 + "vw";
        span.style.animationDelay = Math.random() * 20 + "s";
        container.appendChild(span);
    }
}
createSymbols();