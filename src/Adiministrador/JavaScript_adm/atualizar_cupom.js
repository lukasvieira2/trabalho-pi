const CHAVE_CUPONS = 'streetpulse_cupons';

const formCupom = document.getElementById('form-cupom');
const inputId = document.getElementById('cupom-id');
const inputCodigo = document.getElementById('codigo-cupom');
const selectTipo = document.getElementById('tipo-desconto');
const inputValor = document.getElementById('valor-desconto');
const selectStatus = document.getElementById('status-cupom');
const tbodyCupons = document.getElementById('lista-cupons-tbody');
const contadorCupons = document.getElementById('contador-cupons');
const tituloForm = document.getElementById('titulo-form-cupom');

// Busca os cupons salvos no localStorage
function obterCupons() {
    const dados = localStorage.getItem(CHAVE_CUPONS);
    return dados ? JSON.parse(dados) : [];
}

// Salva a lista atualizada no localStorage
function salvarCupons(cupons) {
    localStorage.setItem(CHAVE_CUPONS, JSON.stringify(cupons));
}

// Renderiza a tabela no painel ADM
function renderizarCupons() {
    const cupons = obterCupons();
    contadorCupons.textContent = `${cupons.length} cupom(ns) encontrado(s)`;

    if (cupons.length === 0) {
        tbodyCupons.innerHTML = `
            <tr class="linha-vazia">
                <td colspan="4">
                    <div class="estado-vazio">
                        <i class="fa-solid fa-ticket"></i>
                        <p>Nenhum cupom cadastrado no momento.</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbodyCupons.innerHTML = cupons.map(cupom => {
        const textoDesconto = cupom.tipo === 'porcentagem'
            ? `${cupom.valor}% OFF`
            : `R$ ${Number(cupom.valor).toFixed(2).replace('.', ',')} OFF`;

        const classeStatus = cupom.ativo ? 'status-ativo' : 'status-inativo';
        const textoStatus = cupom.ativo ? 'Ativo no Carrinho' : 'Desativado';
        const textoBotaoToggle = cupom.ativo ? 'Desativar' : 'Ativar';

        return `
            <tr>
                <td><strong>${cupom.codigo}</strong></td>
                <td>${textoDesconto}</td>
                <td><span class="status-badge ${classeStatus}">${textoStatus}</span></td>
                <td>
                    <div class="acoes-cupom">
                        <button type="button" class="btn-acao btn-toggle" onclick="alternarStatusCupom('${cupom.id}')">
                            ${textoBotaoToggle}
                        </button>
                        <button type="button" class="btn-acao btn-editar" onclick="editarCupom('${cupom.id}')">
                            Editar
                        </button>
                        <button type="button" class="btn-acao btn-excluir" onclick="excluirCupom('${cupom.id}')">
                            Excluir
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Salvar novo cupom ou atualizar existente
formCupom.addEventListener('submit', (e) => {
    e.preventDefault();

    const codigo = inputCodigo.value.trim().toUpperCase();
    const tipo = selectTipo.value;
    const valor = parseFloat(inputValor.value);
    const ativo = selectStatus.value === 'true';
    const idEdicao = inputId.value;

    if (!codigo || isNaN(valor) || valor <= 0) {
        alert('Preencha um código e um valor válido.');
        return;
    }

    let cupons = obterCupons();

    if (idEdicao) {
        // Atualiza cupom existente
        cupons = cupons.map(c => c.id === idEdicao ? { ...c, codigo, tipo, valor, ativo } : c);
        tituloForm.textContent = 'Cadastrar ou Atualizar Cupom';
    } else {
        // Verifica se já existe um cupom com o mesmo código e atualiza, ou cria novo
        const existente = cupons.find(c => c.codigo === codigo);
        if (existente) {
            existente.tipo = tipo;
            existente.valor = valor;
            existente.ativo = ativo;
        } else {
            cupons.push({
                id: Date.now().toString(),
                codigo,
                tipo,
                valor,
                ativo
            });
        }
    }

    salvarCupons(cupons);
    formCupom.reset();
    inputId.value = '';
    renderizarCupons();
});

// Ativar ou desativar cupom para o carrinho
window.alternarStatusCupom = function(id) {
    const cupons = obterCupons().map(cupom => {
        if (cupom.id === id) {
            return { ...cupom, ativo: !cupom.ativo };
        }
        return cupom;
    });
    salvarCupons(cupons);
    renderizarCupons();
};

// Carregar dados no formulário para edição
window.editarCupom = function(id) {
    const cupom = obterCupons().find(c => c.id === id);
    if (!cupom) return;

    inputId.value = cupom.id;
    inputCodigo.value = cupom.codigo;
    selectTipo.value = cupom.tipo;
    inputValor.value = cupom.valor;
    selectStatus.value = String(cupom.ativo);
    tituloForm.textContent = `Editando Cupom: ${cupom.codigo}`;
    inputCodigo.focus();
};

// Excluir cupom
window.excluirCupom = function(id) {
    if (!confirm('Deseja realmente excluir este cupom?')) return;
    const cupons = obterCupons().filter(c => c.id !== id);
    salvarCupons(cupons);
    renderizarCupons();
};

// Inicializa a tabela ao abrir a página
renderizarCupons();