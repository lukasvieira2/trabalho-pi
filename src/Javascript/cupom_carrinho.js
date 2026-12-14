const CHAVE_CUPONS_ADM = 'streetpulse_cupons';

function formatarMoedaBR(valor) {
    return 'R$ ' + Number(valor || 0).toFixed(2).replace('.', ',');
}

function extrairNumeroMoeda(texto) {
    if (!texto) return 0;
    const limpo = texto.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
    const numero = parseFloat(limpo);
    return isNaN(numero) ? 0 : numero;
}

function obterSubtotalAtual() {
    const elSubtotal = document.getElementById('subtotal');
    return elSubtotal ? extrairNumeroMoeda(elSubtotal.textContent) : 0;
}

function obterFreteAtual() {
    const elFrete = document.getElementById('valor-frete');
    return elFrete ? extrairNumeroMoeda(elFrete.textContent) : 0;
}

function obterCuponsAtivos() {
    try {
        const salvos = JSON.parse(localStorage.getItem(CHAVE_CUPONS_ADM)) || [];
        return salvos.filter(cupom => cupom && cupom.ativo === true);
    } catch {
        return [];
    }
}

let cupomAplicadoAtual = null;

function calcularDesconto(cupom, subtotal) {
    if (!cupom || subtotal <= 0) return 0;
    const valor = Number(cupom.valor) || 0;
    if (cupom.tipo === 'porcentagem') {
        return Math.min(subtotal, subtotal * (valor / 100));
    }
    return Math.min(subtotal, valor);
}

function atualizarTotaisComCupom() {
    const subtotal = obterSubtotalAtual();
    const frete = obterFreteAtual();
    const linhaDesconto = document.getElementById('linha-desconto-cupom');
    const labelDesconto = document.getElementById('label-desconto-cupom');
    const valorDescontoEl = document.getElementById('valor-desconto-cupom');
    const totalEl = document.getElementById('total');
    const msgEl = document.getElementById('mensagem-cupom');

    const ativos = obterCuponsAtivos();
    if (cupomAplicadoAtual) {
        const atualizado = ativos.find(c => c.codigo === cupomAplicadoAtual.codigo);
        if (!atualizado) {
            cupomAplicadoAtual = null;
            if (msgEl) {
                msgEl.style.color = '#B91C1C';
                msgEl.textContent = 'Este cupom foi desativado pelo administrador.';
            }
        } else {
            cupomAplicadoAtual = atualizado;
        }
    }

    const desconto = calcularDesconto(cupomAplicadoAtual, subtotal);
    const totalFinal = Math.max(0, subtotal + frete - desconto);

    if (linhaDesconto && labelDesconto && valorDescontoEl) {
        if (cupomAplicadoAtual && desconto > 0) {
            linhaDesconto.style.display = 'flex';
            labelDesconto.textContent = `Desconto (${cupomAplicadoAtual.codigo})`;
            valorDescontoEl.textContent = `- ${formatarMoedaBR(desconto)}`;
        } else {
            linhaDesconto.style.display = 'none';
            valorDescontoEl.textContent = '- R$ 0,00';
        }
    }

    if (totalEl) {
        totalEl.textContent = formatarMoedaBR(totalFinal);
    }

    sessionStorage.setItem('streetpulse_cupom_aplicado', JSON.stringify({
        cupom: cupomAplicadoAtual,
        desconto,
        totalFinal
    }));
}

function renderizarCuponsLiberados() {
    const container = document.getElementById('lista-cupons-liberados');
    const inputCupom = document.getElementById('input-cupom');
    if (!container) return;

    const ativos = obterCuponsAtivos();
    if (ativos.length === 0) {
        container.innerHTML = '<span style="font-size:0.78rem;color:#666;">Nenhum cupom ativo no momento.</span>';
        return;
    }

    container.innerHTML = '';
    ativos.forEach(cupom => {
        const botao = document.createElement('button');
        botao.type = 'button';
        const tagDesconto = cupom.tipo === 'porcentagem'
            ? `${cupom.valor}%`
            : formatarMoedaBR(cupom.valor);

        botao.textContent = `${cupom.codigo} (${tagDesconto})`;
        botao.style.cssText = 'padding:4px 8px;border-radius:999px;border:1px solid #4338CA;background:#EEF2FF;color:#4338CA;font-size:0.75rem;font-weight:700;cursor:pointer;';

        botao.addEventListener('click', () => {
            if (inputCupom) inputCupom.value = cupom.codigo;
            aplicarCupomPorCodigo(cupom.codigo);
        });

        container.appendChild(botao);
    });
}

function aplicarCupomPorCodigo(codigoBruto) {
    const codigo = (codigoBruto || '').trim().toUpperCase();
    const msgEl = document.getElementById('mensagem-cupom');

    if (!codigo) {
        cupomAplicadoAtual = null;
        if (msgEl) {
            msgEl.style.color = '#B91C1C';
            msgEl.textContent = 'Digite o código de um cupom.';
        }
        atualizarTotaisComCupom();
        return;
    }

    const ativos = obterCuponsAtivos();
    const encontrado = ativos.find(c => c.codigo.toUpperCase() === codigo);

    if (!encontrado) {
        cupomAplicadoAtual = null;
        if (msgEl) {
            msgEl.style.color = '#B91C1C';
            msgEl.textContent = 'Cupom inválido ou desativado.';
        }
        atualizarTotaisComCupom();
        return;
    }

    cupomAplicadoAtual = encontrado;
    if (msgEl) {
        msgEl.style.color = '#006A61';
        msgEl.textContent = `Cupom ${encontrado.codigo} aplicado!`;
    }
    atualizarTotaisComCupom();
}

document.addEventListener('DOMContentLoaded', () => {
    const btnAplicar = document.getElementById('btn-aplicar-cupom');
    const inputCupom = document.getElementById('input-cupom');
    const btnFinalizar = document.getElementById('botao-finalizar');

    renderizarCuponsLiberados();
    atualizarTotaisComCupom();

    if (btnAplicar && inputCupom) {
        btnAplicar.addEventListener('click', () => {
            aplicarCupomPorCodigo(inputCupom.value);
        });

        inputCupom.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                aplicarCupomPorCodigo(inputCupom.value);
            }
        });
    }

    const elSubtotal = document.getElementById('subtotal');
    if (elSubtotal) {
        const observer = new MutationObserver(() => {
            atualizarTotaisComCupom();
        });
        observer.observe(elSubtotal, { childList: true, characterData: true, subtree: true });
    }

    window.addEventListener('storage', (e) => {
        if (e.key === CHAVE_CUPONS_ADM) {
            renderizarCuponsLiberados();
            atualizarTotaisComCupom();
        }
    });

    if (btnFinalizar) {
        btnFinalizar.addEventListener('click', () => {
            const destino = btnFinalizar.getAttribute('data-destino');
            if (destino && !btnFinalizar.disabled) {
                window.location.href = destino;
            }
        });
    }
});