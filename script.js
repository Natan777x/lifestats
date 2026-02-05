const canvas = document.getElementById('financeChart').getContext('2d');
let myChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
        labels: ['Essencial', 'Lazer', 'Saúde', 'Outros'],
        datasets: [{
            data: [0, 0, 0, 0],
            backgroundColor: ['#6366f1', '#f59e0b', '#10b981', '#f472b6'],
            borderWidth: 0
        }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, cutout: '85%' }
});

function moveIndicator(idx) {
    const indicator = document.querySelector('.nav-indicator');
    const links = document.querySelectorAll('.nav-link');
    indicator.style.transform = `translateY(${idx * 60}px)`;
    links.forEach(l => l.classList.remove('active'));
    links[idx].classList.add('active');
}

function update() {
    const renda = parseFloat(document.getElementById('in-total').value) || 0;
    let gastos = 0, cats = [0, 0, 0, 0];

    document.querySelectorAll('.exp-input').forEach(el => {
        let val = parseFloat(el.value) || 0;
        gastos += val;
        cats[el.dataset.cat] += val;
    });

    const saldo = renda - gastos;
    const resBal = document.getElementById('res-balance');
    resBal.innerText = saldo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    resBal.style.color = saldo < 0 ? '#f43f5e' : '#ffffff';

    const perc = renda > 0 ? (gastos / renda) * 100 : 0;
    document.getElementById('meter-fill').style.width = Math.min(perc, 100) + '%';
    document.getElementById('health-txt').innerText = `Comprometimento: ${perc.toFixed(1)}%`;

    if(gastos > 0) {
        document.getElementById('ins-reserva').innerHTML = `💡 Reserva ideal (6 meses): <b>${(gastos * 6).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</b>`;
    } else {
        document.getElementById('ins-reserva').innerText = "Defina seus gastos para calcular a reserva.";
    }

    const projCont = document.getElementById('proj-container');
    projCont.innerHTML = "";
    
    if(saldo > 0) {
        [1, 2, 3, 5, 10, 20].forEach(ano => {
            let total = saldo * 12 * ano;
            projCont.innerHTML += `
                <div class="proj-item">
                    <small>${ano} Ano(s)</small>
                    <strong>${total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
                </div>`;
        });
        document.getElementById('ins-compra').innerHTML = `🚀 Saldo de 1 ano compra <b>${(saldo*12/7800).toFixed(1)}</b> iPhones 15 Pro.`;
    } else {
        projCont.innerHTML = "<p style='color:var(--danger); font-size:0.8rem;'>Saldo negativo não gera acúmulo.</p>";
        document.getElementById('ins-compra').innerHTML = "Poder de compra indisponível.";
    }

    myChart.data.datasets[0].data = cats;
    myChart.update();
    
    const state = {};
    document.querySelectorAll('input').forEach(i => state[i.id] = i.value);
    localStorage.setItem('lifeStats_mega_final', JSON.stringify(state));
}

const themeBtn = document.getElementById('theme-toggle');
themeBtn.onclick = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeBtn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
};

function clearData() { if(confirm("Deseja apagar todos os dados salvos?")) { localStorage.clear(); location.reload(); } }

document.querySelectorAll('input').forEach(i => i.addEventListener('input', update));

window.onload = () => {
    const saved = JSON.parse(localStorage.getItem('lifeStats_mega_final'));
    if(saved) {
        Object.keys(saved).forEach(k => { if(document.getElementById(k)) document.getElementById(k).value = saved[k]; });
        update();
    }
};