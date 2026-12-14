const CHAVE_DROPS = 'streetpulse_drops_promocoes';

const DROPS_INICIAIS = [
    {
        id: 'DROP-01',
        nome: 'Nova Coleção Streetwear 2026',
        tipo: 'drop',
        desconto: 'Lançamento',
        periodo: '01/12/2026 - 31/12/2026',
        status: 'Ativo'
    },
    {
        id: 'PROMO-01',
        nome: 'Semana Urban Essentials',
        tipo: 'promocao',
        desconto: '20% OFF',
        periodo: '05/12/2026 - 12/12/2026',
        status: 'Encerrando em breve'
    },
    {
        id: 'CUPOM-10',
        nome: 'PULSE10 — Primeira Compra',
        tipo: 'cupom',
        desconto: '10% OFF',
        periodo: '01/12/2026 - 20/12/2026',
        status: 'Ativo'
    },
    {
        id: 'DROP-02',
        nome: 'Cápsula Hoodies & Cargo',
        tipo: 'drop',
        desconto: 'Exclusivo',
        periodo: '08/12/2026 - 11/12/2026',
        status: 'Encerrando em breve'
    }
];

const formDrop = document.getElementById('form-drop');
const inputIdOriginal = document.getElementById('drop-id-original');
const inputCodigo = document.getElementById('codigo-drop');
const inputNome = document.getElementById('nome-drop');
const selectTipo = document.getElementById('tipo-drop');
const inputDesconto = document.getElementById('desconto-drop');
const inputInicio = document.getElementById('data-inicio-drop');
const inputFim = document.getElementById('data-fim-drop');
const selectStatus = document.getElementById('status-drop');
const btnCancelar = document.getElementById('btn-cancelar-drop');
const tituloForm = document.getElementById('titulo-form-drop');
const modoFormBadge = document.getElementById('modo-form-badge');

const inputBusca = document.getElementById('busca-drop');
const selectFiltroTipo = document.getElementById('filtro-tipo-drop');
const tbodyDrops = document.getElementById('tbody-drops');
const badgeTotalDrops = document.getElementById('badge-total-drops');

const kpiDropsAtivos = document.getElementById('kpi-drops-ativos');
const kpiPromocoesVigentes = document.getElementById('kpi-promocoes-vigentes');
const kpiEncerrandoBreve = document.getElementById('kpi-encerrando-breve');
const kpiCuponsAtivos = document.getElementById('kpi-cupons-ativos');

function obterDrops() {
    const salvo = localStorage.getItem(CHAVE_DROPS);
    if (!salvo) {
        localStorage.setItem(CHAVE_DROPS, JSON.stringify(DROPS_INICIAIS));
        return [...DROPS_INICIAIS];
    }
    try {
        const parsed = JSON.parse(salvo);
        return Array.isArray(parsed) ? parsed : [...DROPS_INICIAIS];
    } catch {
        return [...DROPS_INICIAIS];
    }
}

function salvarDrops(lista) {
    localStorage.setItem(CHAVE_DROPS, JSON.stringify(lista));
}

function formatarDataISO(dataISO) {
    if (!dataISO || !dataISO.includes('-')) return dataISO || '';
    const [ano, mes, dia] = dataISO.split('-');
    return `${dia}/${mes}/${ano}`;
}

function parseDataBR(dataBR) {
    if (!dataBR || !dataBR.includes('/')) return '';
    const [dia, mes, ano] = dataBR.trim().split('/');
    if (!dia || !mes || !ano) return '';
    return `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
}

function rotuloTipo(tipo) {
    if (tipo === 'drop') return 'Drop Exclusivo';
    if (tipo === 'promocao') return 'Promoção';
    if (tipo === 'cupom') return 'Cupom de Desconto';
    return tipo;
}

function classeStatus(status) {
    if (status === 'Ativo') return 'status-ativo';
    if (status === 'Encerrando em breve') return 'status-encerrando';
    return 'status-pausado';
}

function atualizarKPIs(listaCompleta) {
    const dropsAtivos = listaCompleta.filter(item => item.tipo === 'drop' && item.status !== 'Pausado').length;
    const promocoesVigentes = listaCompleta.filter(item => item.tipo === 'promocao' && item.status !== 'Pausado').length;
    const encerrandoBreve = listaCompleta.filter(item => item.status === 'Encerrando em breve').length;
    const cuponsAtivos = listaCompleta.filter(item => item.tipo === 'cupom' && item.status !== 'Pausado').length;

    if (kpiDropsAtivos) kpiDropsAtivos.textContent = dropsAtivos;
    if (kpiPromocoesVigentes) kpiPromocoesVigentes.textContent = promocoesVigentes;
    if (kpiEncerrandoBreve) kpiEncerrandoBreve.textContent = encerrandoBreve;
    if (kpiCuponsAtivos) kpiCuponsAtivos.textContent = cuponsAtivos;
}

function resetarFormulario() {
    if (formDrop) formDrop.reset();
    if (inputIdOriginal) inputIdOriginal.value = '';
    if (tituloForm) tituloForm.textContent = 'Nova Campanha, Drop ou Promoção';
    if (modoFormBadge) modoFormBadge.textContent = 'Modo: Cadastro';
    if (btnCancelar) btnCancelar.style.display = 'none';
}

window.editarDrop = function(id) {
    const lista = obterDrops();
    const item = lista.find(d => d.id === id);
    if (!item) return;

    if (inputIdOriginal) inputIdOriginal.value = item.id;
    if (inputCodigo) inputCodigo.value = item.id;
    if (inputNome) inputNome.value = item.nome;
    if (selectTipo) selectTipo.value = item.tipo;
    if (inputDesconto) inputDesconto.value = item.desconto;

    const partesPeriodo = (item.periodo || '').split('-');
    if (inputInicio) inputInicio.value = parseDataBR(partesPeriodo[0] || '');
    if (inputFim) inputFim.value = parseDataBR(partesPeriodo[1] || '');

    if (selectStatus) selectStatus.value = item.status;

    if (tituloForm) tituloForm.textContent = `Editando: ${item.id} — ${item.nome}`;
    if (modoFormBadge) modoFormBadge.textContent = 'Modo: Edição';
    if (btnCancelar) btnCancelar.style.display = 'inline-flex';

    formDrop?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    inputNome?.focus();
};

window.alternarPausaDrop = function(id) {
    const lista = obterDrops().map(item => {
        if (item.id === id) {
            const proximoStatus = item.status === 'Pausado' ? 'Ativo' : 'Pausado';
            return { ...item, status: proximoStatus };
        }
        return item;
    });
    salvarDrops(lista);
    renderizarTudo();
};

window.excluirDrop = function(id) {
    if (!confirm(`Deseja excluir o registro ${id}?`)) return;
    const lista = obterDrops().filter(item => item.id !== id);
    if (inputIdOriginal && inputIdOriginal.value === id) {
        resetarFormulario();
    }
    salvarDrops(lista);
    renderizarTudo();
};

function renderizarTabela(listaCompleta) {
    if (!tbodyDrops) return;

    const termo = (inputBusca?.value || '').trim().toLowerCase();
    const tipoSelecionado = selectFiltroTipo?.value || 'todos';

    const filtrados = listaCompleta.filter(item => {
        const bateTipo = tipoSelecionado === 'todos' || item.tipo === tipoSelecionado;
        const bateTexto =
            !termo ||
            item.id.toLowerCase().includes(termo) ||
            item.nome.toLowerCase().includes(termo) ||
            item.desconto.toLowerCase().includes(termo) ||
            rotuloTipo(item.tipo).toLowerCase().includes(termo);
        return bateTipo && bateTexto;
    });

    if (badgeTotalDrops) {
        badgeTotalDrops.textContent = `${filtrados.length} registro(s) encontrado(s)`;
    }

    if (filtrados.length === 0) {
        tbodyDrops.innerHTML = `
            <tr class="linha-vazia">
                <td colspan="7">
                    <div class="estado-vazio">
                        <i class="fa-solid fa-fire"></i>
                        <p>Nenhum drop ou promoção encontrado com os filtros atuais.</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbodyDrops.innerHTML = filtrados.map(item => {
        const textoPausar = item.status === 'Pausado' ? 'Ativar' : 'Pausar';
        return `
            <tr>
                <td><strong>${item.id}</strong></td>
                <td>${item.nome}</td>
                <td>${rotuloTipo(item.tipo)}</td>
                <td><strong>${item.desconto}</strong></td>
                <td>${item.periodo}</td>
                <td><span class="badge-status-drop ${classeStatus(item.status)}">${item.status}</span></td>
                <td>
                    <div class="acoes-linha-drop">
                        <button type="button" class="btn-drop-acao btn-pausar-drop" onclick="alternarPausaDrop('${item.id}')">
                            ${textoPausar}
                        </button>
                        <button type="button" class="btn-drop-acao btn-editar-drop" onclick="editarDrop('${item.id}')">
                            <i class="fa-solid fa-pen"></i> Editar
                        </button>
                        <button type="button" class="btn-drop-acao btn-excluir-drop" onclick="excluirDrop('${item.id}')">
                            <i class="fa-solid fa-trash"></i> Excluir
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function renderizarTudo() {
    const lista = obterDrops();
    atualizarKPIs(lista);
    renderizarTabela(lista);
}

formDrop?.addEventListener('submit', (e) => {
    e.preventDefault();

    const idOriginal = (inputIdOriginal?.value || '').trim();
    const novoId = (inputCodigo?.value || '').trim().toUpperCase();
    const nome = (inputNome?.value || '').trim();
    const tipo = selectTipo?.value || 'drop';
    const desconto = (inputDesconto?.value || '').trim();
    const dataInicioFormatada = formatarDataISO(inputInicio?.value || '');
    const dataFimFormatada = formatarDataISO(inputFim?.value || '');
    const periodo = dataInicioFormatada && dataFimFormatada
        ? `${dataInicioFormatada} - ${dataFimFormatada}`
        : (dataInicioFormatada || dataFimFormatada);
    const status = selectStatus?.value || 'Ativo';

    if (!novoId || !nome || !desconto || !periodo) return;

    let lista = obterDrops();

    if (idOriginal) {
        lista = lista.map(item => {
            if (item.id === idOriginal) {
                return { id: novoId, nome, tipo, desconto, periodo, status };
            }
            return item;
        });
    } else {
        const existente = lista.find(item => item.id.toUpperCase() === novoId);
        if (existente) {
            existente.nome = nome;
            existente.tipo = tipo;
            existente.desconto = desconto;
            existente.periodo = periodo;
            existente.status = status;
        } else {
            lista.push({ id: novoId, nome, tipo, desconto, periodo, status });
        }
    }

    salvarDrops(lista);
    resetarFormulario();
    renderizarTudo();
});

btnCancelar?.addEventListener('click', resetarFormulario);
inputBusca?.addEventListener('input', renderizarTudo);
selectFiltroTipo?.addEventListener('change', renderizarTudo);

renderizarTudo();