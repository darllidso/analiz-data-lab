document.addEventListener('DOMContentLoaded', () => {
    // Tab Control
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.tab;

            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            const targetEl = document.getElementById(target);
            if (targetEl) targetEl.classList.add('active');
        });
    });

    // Accordion Control
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        const toggleAccordion = () => {
            const item = header.parentElement;
            const isActive = item.classList.contains('active');

            // Close all other items in the same accordion
            const accordion = item.parentElement;
            accordion.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('active'));

            if (!isActive) {
                item.classList.add('active');
            }
        };

        header.addEventListener('click', toggleAccordion);

        header.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleAccordion();
            }
        });
    });

    // ROI Simulator - Complete Version
    const costDev = document.getElementById('custo-dev');
    const costInfra = document.getElementById('custo-infra');
    const costManutencao = document.getElementById('custo-manutencao');
    const costTreinamento = document.getElementById('custo-treinamento');

    const receitaAdicional = document.getElementById('receita-adicional');
    const economiaCustos = document.getElementById('economia-custos');
    const economiaTempo = document.getElementById('economia-tempo');
    const valorHora = document.getElementById('valor-hora');

    const periodoMeses = document.getElementById('periodo-meses');
    const taxaDesconto = document.getElementById('taxa-desconto');

    const kCustos = document.getElementById('k-custos');
    const kBeneficio = document.getElementById('k-beneficio');
    const kLiquido = document.getElementById('k-liquido');
    const kRoi = document.getElementById('k-roi');
    const kBadge = document.getElementById('k-badge');
    const kPayback = document.getElementById('k-payback');
    const kPaybackLabel = document.getElementById('k-payback-label');
    const kRentabilidade = document.getElementById('k-rentabilidade');

    const brlFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const formatBRL = (val) => brlFormatter.format(val);

    // Aceita: 80000 | 80.000 | 80.000,50 | R$ 80.000,50
    const parseBRL = (value) => {
        if (value === null || value === undefined) return 0;
        const str = String(value).trim();
        if (!str) return 0;

        // remove símbolo e espaços
        let s = str.replace(/\s/g, '').replace(/R\$/g, '');

        // remove separador de milhar e padroniza decimal
        s = s.replace(/\./g, '').replace(',', '.');

        // mantém apenas números, sinal e ponto
        s = s.replace(/[^0-9.-]/g, '');

        const n = Number(s);
        return Number.isFinite(n) ? n : 0;
    };

    /**
     * Máscara de moeda (BRL) estável:
     * - pega só os dígitos
     * - interpreta como CENTAVOS (ex: "80000" => R$ 800,00)
     */
    const formatBRLInput = (inputEl) => {
        // Salva a posição do cursor antes da formatação
        let selectionStart = inputEl.selectionStart;
        let oldLength = inputEl.value.length;

        const digits = String(inputEl.value ?? '').replace(/\D/g, '');
        if (!digits) {
            inputEl.value = '';
            return;
        }

        // Interpretando como centavos para evitar saltos bruscos
        const num = Number(digits) / 100; 
        const formatted = formatBRL(Number.isFinite(num) ? num : 0);
        inputEl.value = formatted;

        // Ajusta a posição do cursor para não pular para o fim
        let newLength = formatted.length;
        let newPos = selectionStart + (newLength - oldLength);
        
        try {
            inputEl.setSelectionRange(newPos, newPos);
        } catch (_) {}
    };

    const attachBRLMask = (inputEl) => {
        if (!inputEl) return;
        inputEl.addEventListener('input', (e) => {
            formatBRLInput(inputEl);
            calculateROI(); // Recalcula a cada dígito
        });
        inputEl.addEventListener('blur', () => formatBRLInput(inputEl));
    };

    // Máscara BRL nos campos de moeda
    [
        costDev,
        costInfra,
        costManutencao,
        costTreinamento,
        receitaAdicional,
        economiaCustos,
        valorHora,
    ].forEach(attachBRLMask);

    const calculateROI = () => {
        // Custos
        const dev = parseBRL(costDev?.value) || 0;
        const infra = parseBRL(costInfra?.value) || 0;
        const manutencao = parseBRL(costManutencao?.value) || 0;
        const treinamento = parseBRL(costTreinamento?.value) || 0;

        // Benefícios
        const receita = parseBRL(receitaAdicional?.value) || 0;
        const economia = parseBRL(economiaCustos?.value) || 0;
        const horas = parseFloat(economiaTempo?.value) || 0;
        const hora = parseBRL(valorHora?.value) || 0;

        // Período
        const meses = parseFloat(periodoMeses?.value) || 12;
        const taxa = parseFloat(taxaDesconto?.value) || 10;

        // Cálculos
        const totalCusto = dev + infra + manutencao + treinamento;

        // horas/mês * R$/hora * meses
        const economiaTempoValor = horas * hora * meses;

        const totalBeneficio = receita + economia + economiaTempoValor;
        const beneficioLiquido = totalBeneficio - totalCusto;
        const roi = totalCusto > 0 ? (beneficioLiquido / totalCusto) * 100 : 0;
        const rentabilidade = totalCusto > 0 ? totalBeneficio / totalCusto : 0;

        // Payback Period (em meses)
        const beneficioMensal = totalBeneficio / (meses || 1);
        const paybackMeses = (totalCusto > 0 && beneficioMensal > 0) ? (totalCusto / beneficioMensal) : Infinity;

        // Atualizar KPIs
        if (kCustos) kCustos.textContent = formatBRL(totalCusto);
        if (kBeneficio) kBeneficio.textContent = formatBRL(totalBeneficio);
        if (kLiquido) kLiquido.textContent = formatBRL(beneficioLiquido);
        if (kRoi) kRoi.textContent = roi.toFixed(2) + '%';
        if (kRentabilidade) kRentabilidade.textContent = rentabilidade.toFixed(2) + 'x';

        // Payback Period
        if (kPayback) {
            if (paybackMeses > 0 && isFinite(paybackMeses)) {
                const anos = Math.floor(paybackMeses / 12);
                const mesesRestantes = Math.round(paybackMeses % 12);

                if (anos > 0) {
                    kPayback.textContent = `${anos}a ${mesesRestantes}m`;
                    if (kPaybackLabel) kPaybackLabel.textContent = `${paybackMeses.toFixed(1)} meses`;
                } else {
                    kPayback.textContent = `${mesesRestantes}m`;
                    if (kPaybackLabel) kPaybackLabel.textContent = `${paybackMeses.toFixed(1)} meses`;
                }
            } else {
                kPayback.textContent = '∞';
                if (kPaybackLabel) kPaybackLabel.textContent = 'Sem retorno';
            }
        }

        // Badge de status
        if (kBadge) {
            if (roi > 100) {
                kBadge.textContent = 'Excelente';
                kBadge.className = 'roi-badge badge-excellent';
            } else if (roi > 0) {
                kBadge.textContent = 'Positivo';
                kBadge.className = 'roi-badge badge-positive';
            } else if (roi < 0) {
                kBadge.textContent = 'Negativo';
                kBadge.className = 'roi-badge badge-negative';
            } else {
                kBadge.textContent = 'Neutro';
                kBadge.className = 'roi-badge';
            }
        }
    };

    // Event listeners para campos numéricos simples
    if (economiaTempo) economiaTempo.addEventListener('input', calculateROI);
    if (periodoMeses) periodoMeses.addEventListener('input', calculateROI);
    if (taxaDesconto) taxaDesconto.addEventListener('input', calculateROI);

    // calcula ao carregar (pra preencher KPIs com zeros)
    calculateROI();
});
