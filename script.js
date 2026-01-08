
let currentUser = "";
let currentPhase = 1;
const phases = {
    1: { limit: 50, label: "Fase 50" },
    2: { limit: 100, label: "Fase 100" },
    3: { limit: 200, label: "Fase 200" }
};


let deposits = JSON.parse(localStorage.getItem('casal_challenge_data')) || [];

function init() {
    updateUI();
}


function selectUser(name) {
    currentUser = name;
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('main-content').classList.remove('hidden');
    document.getElementById('current-user-display').innerText = name;
    updateUI();
}

function logout() {
    currentUser = "";
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('main-content').classList.add('hidden');
}


function confirmDeposit() {
    const input = document.getElementById('deposit-amount');
    const value = parseInt(input.value);
    const limit = phases[currentPhase].limit;

    // Validações
    if (isNaN(value) || value <= 0) {
        alert("Por favor, insira um número inteiro positivo.");
        return;
    }

    if (value > limit) {
        alert(`Nesta fase, você só pode marcar até o número ${limit}.`);
        return;
    }

    
    const isTaken = deposits.find(d => d.phase === currentPhase && d.number === value);
    if (isTaken) {
        alert(`O número ${value} já foi marcado por ${isTaken.user}.`);
        return;
    }

   
    if (confirm(`Marcar o número ${value} para ${currentUser}?`)) {
        const newEntry = {
            phase: currentPhase,
            number: value,
            user: currentUser,
            amount: value,
            timestamp: new Date().toLocaleString('pt-BR')
        };

        deposits.push(newEntry);
        localStorage.setItem('casal_challenge_data', JSON.stringify(deposits));
        
        input.value = "";
        checkUnlock();
        updateUI();
    }
}


function updateUI() {
    renderGrid();
    renderHistory();
    renderStats();
    updatePhaseButtons();
}

function renderGrid() {
    const grid = document.getElementById('deposit-grid');
    grid.innerHTML = "";
    const limit = phases[currentPhase].limit;

    for (let i = 1; i <= limit; i++) {
        const slot = document.createElement('div');
        slot.className = 'slot';
        slot.innerText = i;

        
        const deposit = deposits.find(d => d.phase === currentPhase && d.number === i);
        if (deposit) {
            slot.classList.add('marked');
            slot.classList.add(deposit.user.toLowerCase());
        }

        grid.appendChild(slot);
    }
}

function renderStats() {
    const currentPhaseDeposits = deposits.filter(d => d.phase === currentPhase);
    const limit = phases[currentPhase].limit;
    const count = currentPhaseDeposits.length;

    document.getElementById('fase-label').innerText = phases[currentPhase].label;
    document.getElementById('counter-label').innerText = `${count} / ${limit}`;

    // Progresso das Barras
    const alineCount = currentPhaseDeposits.filter(d => d.user === 'Aline').length;
    const mayconCount = currentPhaseDeposits.filter(d => d.user === 'Maycon').length;

    document.getElementById('progress-aline').style.width = `${(alineCount / limit) * 100}%`;
    document.getElementById('progress-maycon').style.width = `${(mayconCount / limit) * 100}%`;

    // Valor Total Acumulado Global
    const total = deposits.reduce((sum, d) => sum + d.amount, 0);
    document.getElementById('total-value').innerText = `R$ ${total.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`;
}

function renderHistory() {
    const list = document.getElementById('history-list');
    list.innerHTML = "";
    
    [...deposits].reverse().slice(0, 8).forEach(d => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <div>
                <strong>${d.user}</strong> <br>
                <small>${d.timestamp}</small>
            </div>
            <span>F${d.phase} - <strong>R$ ${d.amount}</strong></span>
        `;
        list.appendChild(div);
    });
}

function updatePhaseButtons() {
    const p1Done = deposits.filter(d => d.phase === 1).length >= 50;
    const p2Done = deposits.filter(d => d.phase === 2).length >= 100;

    const b2 = document.getElementById('btn-f2');
    const b3 = document.getElementById('btn-f3');

    if (p1Done) { b2.classList.remove('locked'); b2.disabled = false; }
    if (p2Done) { b3.classList.remove('locked'); b3.disabled = false; }
}

function changePhase(p) {
    currentPhase = p;
    document.querySelectorAll('.phase-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`btn-f${p}`).classList.add('active');
    updateUI();
}

function checkUnlock() {
    const count = deposits.filter(d => d.phase === currentPhase).length;
    if (count === phases[currentPhase].limit) {
        alert(`🏆 Parabéns! Vocês concluíram a ${phases[currentPhase].label}!`);
    }
}

function resetSystem() {
    if (confirm("Isso apagará todos os dados salvos permanentemente. Continuar?")) {
        localStorage.removeItem('casal_challenge_data');
        location.reload();
    }
}

init();