window.addEventListener('DOMContentLoaded', () => {
    const PIX_BASE = '00020126470014BR.GOV.BCB.PIX0125lukasvieira19@hotmail.com5204000053039865802BR5925Lukas Carneiro Tavares Fo6009SAO PAULO62140510XvusBebmMd63041334'
    const CHAVE_PIX = 'lukasvieira19@hotmail.com'
    const NOME_RECEBEDOR = 'Lukas Carneiro Tavares Fo'
    const CIDADE_RECEBEDOR = 'SAO PAULO'

    const painelPix = document.getElementById('painel-pix')
    const codigoPixEl = document.getElementById('codigo-pix')
    const valorPixEl = document.getElementById('valor-pix')
    const botaoCopiarPix = document.getElementById('btn-copiar-pix')
    const qrcodeContainer = document.getElementById('qrcode-pix')

    const dadosCartao = document.getElementById('dados-cartao')
    const tipoCartao = document.getElementById('tipo-cartao')
    const painelBoleto = document.getElementById('painel-boleto')
    const linhaBoleto = document.getElementById('linha-boleto')

    const opcoesPagamento = document.querySelector('.opcoes-pagamento')
    const botaoConfirmar = document.getElementById('btn-confirmar-pagamento')
    const boxTimer = document.getElementById('box-timer-pagamento')
    const botaoConfirmarAgora = document.getElementById('btn-confirmar-agora')
    const statusPagamento = document.getElementById('status-pagamento')

    const formatador = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    })

    function obterCaminhoPedidosCliente() {
        const pathname = window.location.pathname.replace(/\\/g, '/').toLowerCase()
        if (pathname.includes('/pag_cliente/')) {
            return 'meus_pedidos.html'
        }
        if (pathname.includes('/cliente/')) {
            return 'pag_cliente/meus_pedidos.html'
        }
        if (pathname.includes('/pag/')) {
            return '../Cliente/pag_cliente/meus_pedidos.html'
        }
        return 'src/Cliente/pag_cliente/meus_pedidos.html'
    }

    function lerJsonSeguro(chave, fallback) {
        try {
            const raw = localStorage.getItem(chave)
            return raw ? JSON.parse(raw) : fallback
        } catch {
            return fallback
        }
    }

    function lerSessionJsonSeguro(chave, fallback = {}) {
        try {
            const raw = sessionStorage.getItem(chave)
            if (!raw) return fallback
            const parsed = JSON.parse(raw)
            return parsed && typeof parsed === 'object' ? parsed : { email: String(raw) }
        } catch {
            const raw = sessionStorage.getItem(chave)
            return raw ? { email: String(raw) } : fallback
        }
    }

    function interpretarDesconto(textoDesconto, subtotal) {
        const raw = String(textoDesconto || '').trim()
        if (!raw || subtotal <= 0) return 0

        const matchPercentual = raw.match(/(\d+(?:[.,]\d+)?)\s*%/)
        if (matchPercentual) {
            const pct = parseFloat(matchPercentual[1].replace(',', '.'))
            if (Number.isFinite(pct) && pct > 0) {
                return Math.min(subtotal, Number(((subtotal * pct) / 100).toFixed(2)))
            }
        }

        const matchMoeda = raw.match(/R\$\s*(\d+(?:[.,]\d+)?)/i)
        if (matchMoeda) {
            const valorFixo = parseFloat(matchMoeda[1].replace(',', '.'))
            if (Number.isFinite(valorFixo) && valorFixo > 0) {
                return Math.min(subtotal, Number(valorFixo.toFixed(2)))
            }
        }

        const matchNumero = raw.match(/^(\d+(?:[.,]\d+)?)$/)
        if (matchNumero) {
            const num = parseFloat(matchNumero[1].replace(',', '.'))
            if (Number.isFinite(num) && num > 0) {
                return num <= 100
                    ? Math.min(subtotal, Number(((subtotal * num) / 100).toFixed(2)))
                    : Math.min(subtotal, Number(num.toFixed(2)))
            }
        }

        return 0
    }

    function baixarEstoqueProdutos(itensCarrinho) {
        if (!Array.isArray(itensCarrinho) || itensCarrinho.length === 0) return

        const produtos = lerJsonSeguro('streetPulseProdutos', [])
        if (!Array.isArray(produtos) || produtos.length === 0) return

        const normalizar = (texto) => String(texto || '').trim().toLowerCase()
        const limparTamanho = (nome) => normalizar(nome).replace(/\s*\([^)]*\)\s*$/g, '').trim()

        itensCarrinho.forEach((itemComprado) => {
            const qtdComprada = Math.max(1, Number(itemComprado?.quantidade || itemComprado?.qtd || 1))
            const codigoAlvo = normalizar(itemComprado?.codigo)
            const nomeAlvo = limparTamanho(itemComprado?.nome)

            const indiceProduto = produtos.findIndex((prod) => {
                const codProd = normalizar(prod?.codigo)
                const nomeProd = limparTamanho(prod?.nome)
                if (codigoAlvo && codProd && codigoAlvo === codProd) return true
                if (nomeAlvo && nomeProd && nomeProd === nomeAlvo) return true
                return false
            })

            if (indiceProduto !== -1) {
                const estoqueAtual = Math.max(0, Number(produtos[indiceProduto].estoque || 0))
                produtos[indiceProduto].estoque = Math.max(0, estoqueAtual - qtdComprada)
            }
        })

        localStorage.setItem('streetPulseProdutos', JSON.stringify(produtos))
    }

    const carrinho = lerJsonSeguro('streetPulseCarrinho', [])
    const freteSalvo = lerJsonSeguro('streetPulseFrete', null)
    const cupomSalvo = lerJsonSeguro('streetPulseCupomAplicado', null)
    const dropsSalvos = lerJsonSeguro('streetPulseDrops', [])

    const subtotal = Array.isArray(carrinho)
        ? carrinho.reduce((soma, produto) => soma + Number(produto.preco || 0) * Number(produto.quantidade || 1), 0)
        : 0

    const valorFreteRaw = freteSalvo?.valorFrete ?? freteSalvo?.frete ?? freteSalvo?.valor ?? 0
    const valorFrete = Number.isFinite(Number(valorFreteRaw)) ? Math.max(0, Number(valorFreteRaw)) : 0

    let codigoCupom = ''
    let descontoTextoCupom = ''
    let valorDesconto = 0

    if (cupomSalvo && cupomSalvo.codigo) {
        const codigoUpper = String(cupomSalvo.codigo).toUpperCase()
        const campanhaAtiva = Array.isArray(dropsSalvos)
            ? dropsSalvos.find(
                (c) =>
                    c &&
                    c.tipo === 'cupom' &&
                    (c.status || 'Ativo') === 'Ativo' &&
                    (String(c.codigo || '').toUpperCase() === codigoUpper ||
                        String(c.nome || '').toUpperCase().includes(codigoUpper))
            )
            : null

        if (!Array.isArray(dropsSalvos) || dropsSalvos.length === 0 || campanhaAtiva) {
            codigoCupom = cupomSalvo.codigo
            descontoTextoCupom = campanhaAtiva?.desconto || cupomSalvo.descontoTexto || ''
            valorDesconto = descontoTextoCupom
                ? interpretarDesconto(descontoTextoCupom, subtotal)
                : Math.min(subtotal, Number(cupomSalvo.valorDesconto || 0))
        }
    } else if (freteSalvo && Number(freteSalvo.desconto || 0) > 0) {
        codigoCupom = freteSalvo.cupom || ''
        valorDesconto = Math.min(subtotal, Number(freteSalvo.desconto))
    }

    const totalGeral = Math.max(0, subtotal + valorFrete - valorDesconto)

    const campoSubtotal = document.getElementById('subtotal-pagamento')
    const campoFrete = document.getElementById('frete-pagamento')
    const campoTotal = document.getElementById('total-pagamento')

    if (campoSubtotal) campoSubtotal.textContent = formatador.format(subtotal)
    if (campoFrete) {
        campoFrete.textContent = valorFrete === 0 && freteSalvo
            ? 'Grátis'
            : formatador.format(valorFrete)
    }

    if (campoTotal) {
        const linhaTotal = campoTotal.closest('.linha-total') || campoTotal.parentElement
        const containerResumo = linhaTotal?.parentElement
        let linhaDesconto = document.getElementById('linha-desconto-pagamento')

        if (valorDesconto > 0 && containerResumo && linhaTotal) {
            if (!linhaDesconto) {
                linhaDesconto = document.createElement('div')
                linhaDesconto.id = 'linha-desconto-pagamento'
                linhaDesconto.className = 'linha-resumo'
                linhaDesconto.style.color = '#006A61'
                linhaDesconto.style.fontWeight = '700'
                linhaDesconto.innerHTML = `
                    <span id="label-desconto-pagamento"></span>
                    <span id="valor-desconto-pagamento"></span>
                `
                containerResumo.insertBefore(linhaDesconto, linhaTotal)
            }
            const labelEl = linhaDesconto.querySelector('#label-desconto-pagamento')
            const valorEl = linhaDesconto.querySelector('#valor-desconto-pagamento')
            if (labelEl) {
                const sufixo = codigoCupom
                    ? ` (${codigoCupom}${descontoTextoCupom ? ` - ${descontoTextoCupom}` : ''})`
                    : ''
                labelEl.textContent = `Desconto${sufixo}`
            }
            if (valorEl) {
                valorEl.textContent = `- ${formatador.format(valorDesconto)}`
            }
        } else if (linhaDesconto) {
            linhaDesconto.remove()
        }

        campoTotal.textContent = formatador.format(totalGeral)
    }

    if (valorPixEl) valorPixEl.textContent = formatador.format(totalGeral)

    function emvField(id, valor) {
        const str = String(valor ?? '')
        const tamanho = String(str.length).padStart(2, '0')
        return `${id}${tamanho}${str}`
    }

    function calcularCrc16(payload) {
        let crc = 0xffff
        for (let i = 0; i < payload.length; i++) {
            crc ^= payload.charCodeAt(i) << 8
            for (let bit = 0; bit < 8; bit++) {
                if ((crc & 0x8000) !== 0) {
                    crc = ((crc << 1) ^ 0x1021) & 0xffff
                } else {
                    crc = (crc << 1) & 0xffff
                }
            }
        }
        return crc.toString(16).toUpperCase().padStart(4, '0')
    }

    function montarCodigoPixComValor(valorNumerico) {
        const valorFormatado = Number(valorNumerico || 0).toFixed(2)
        if (!Number.isFinite(Number(valorNumerico)) || Number(valorNumerico) <= 0) {
            return PIX_BASE
        }

        const gui = emvField('00', 'BR.GOV.BCB.PIX')
        const chave = emvField('01', CHAVE_PIX)
        const merchantAccountInfo = emvField('26', `${gui}${chave}`)

        const payloadSemCrc = [
            emvField('00', '01'),
            merchantAccountInfo,
            emvField('52', '0000'),
            emvField('53', '986'),
            emvField('54', valorFormatado),
            emvField('58', 'BR'),
            emvField('59', NOME_RECEBEDOR.slice(0, 25)),
            emvField('60', CIDADE_RECEBEDOR.slice(0, 15)),
            emvField('62', emvField('05', 'STREETPULSE')),
            '6304'
        ].join('')

        return `${payloadSemCrc}${calcularCrc16(payloadSemCrc)}`
    }

    const codigoPixAtual = montarCodigoPixComValor(totalGeral)
    if (codigoPixEl) codigoPixEl.textContent = codigoPixAtual

    if (linhaBoleto) {
        linhaBoleto.textContent = `0260.00100 35909.059400 00000.000000 1 0000${Math.round(totalGeral * 100)}`
    }

    function renderizarQrCodePix() {
        if (!qrcodeContainer) return
        qrcodeContainer.innerHTML = ''

        if (typeof window.QRCode === 'function') {
            new window.QRCode(qrcodeContainer, {
                text: codigoPixAtual,
                width: 184,
                height: 184,
                colorDark: '#000000',
                colorLight: '#ffffff',
                correctLevel: window.QRCode.CorrectLevel.M
            })
            return
        }

        const img = document.createElement('img')
        img.alt = 'QR Code Pix Street Pulse'
        img.width = 184
        img.height = 184
        img.src = `https://api.qrserver.com/v1/create-qr-code/?size=184x184&data=${encodeURIComponent(codigoPixAtual)}`
        qrcodeContainer.appendChild(img)
    }

    function atualizarSecaoPagamento() {
        const selecionada = document.querySelector('input[name="forma-pagamento"]:checked')?.value || 'Pix'

        if (painelPix) painelPix.hidden = selecionada !== 'Pix'
        if (dadosCartao) dadosCartao.hidden = selecionada !== 'Cartão'
        if (painelBoleto) painelBoleto.hidden = selecionada !== 'Boleto'

        if (selecionada === 'Pix') {
            renderizarQrCodePix()
        }
    }

    opcoesPagamento?.addEventListener('change', (evento) => {
        if (evento.target.name === 'forma-pagamento') {
            atualizarSecaoPagamento()
        }
    })

    botaoCopiarPix?.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(codigoPixAtual)
            botaoCopiarPix.textContent = 'Código Pix copiado!'
            setTimeout(() => {
                botaoCopiarPix.textContent = 'Copiar código Pix'
            }, 1800)
        } catch {
            if (statusPagamento) {
                statusPagamento.style.color = '#4338CA'
                statusPagamento.textContent = 'Selecione e copie o código Pix manualmente.'
            }
        }
    })

    function concluirPagamento() {
        try {
            const formaSelecionada = document.querySelector('input[name="forma-pagamento"]:checked')?.value || 'Pix'
            const modalidadeCartao = tipoCartao?.value || 'Crédito'
            const clienteLogado = lerSessionJsonSeguro('streetPulseClienteLogado', {})
            const pedidos = lerJsonSeguro('streetPulsePedidos', [])
            const rotuloPagamento = formaSelecionada === 'Cartão'
                ? `Cartão (${modalidadeCartao})`
                : formaSelecionada

            const itensArray = Array.isArray(carrinho) ? carrinho : []
            const itensDetalhados = itensArray.map((item) => ({
                codigo: item?.codigo || '',
                nome: item?.nome || 'Produto',
                quantidade: Number(item?.quantidade || item?.qtd || 1),
                preco: Number(item?.preco || item?.valor || 0),
                imagem: item?.imagem || item?.img || item?.foto || ''
            }))

            const novoPedido = {
                id: Date.now(),
                codigo: `#SP-${Math.floor(1000 + Math.random() * 9000)}`,
                cliente: clienteLogado.nome || clienteLogado.email || 'Cliente Street Pulse',
                emailCliente: clienteLogado.email || '',
                itens: itensDetalhados.map((item) => `${item.quantidade}x ${item.nome}`).join(', '),
                itensDetalhados,
                subtotal,
                frete: valorFrete,
                prazo: freteSalvo?.prazo || (freteSalvo?.modalidade === 'retirada' ? 'Retirada em Asa Sul - Brasília/DF' : ''),
                detalhesFrete: freteSalvo,
                cupom: codigoCupom || null,
                desconto: valorDesconto,
                total: totalGeral,
                pagamento: rotuloPagamento,
                formaPagamento: rotuloPagamento,
                status: 'pendente',
                data: new Date().toLocaleDateString('pt-BR'),
                dataHora: new Date().toLocaleString('pt-BR')
            }

            const listaAtualizada = Array.isArray(pedidos) ? pedidos : []
            listaAtualizada.unshift(novoPedido)
            localStorage.setItem('streetPulsePedidos', JSON.stringify(listaAtualizada))
            localStorage.setItem('streetPulseUltimoPedido', JSON.stringify(novoPedido))
            baixarEstoqueProdutos(itensArray)
            localStorage.removeItem('streetPulseCarrinho')
            localStorage.removeItem('streetPulseFrete')
            localStorage.removeItem('streetPulseCupomAplicado')
            localStorage.removeItem('streetPulseDescontoCupom')

            if (boxTimer) boxTimer.hidden = true
            if (statusPagamento) {
                statusPagamento.style.color = '#006A61'
                statusPagamento.textContent = 'Pagamento realizado! Redirecionando para seus pedidos...'
            }
            if (botaoConfirmar) botaoConfirmar.disabled = true
            if (botaoConfirmarAgora) botaoConfirmarAgora.disabled = true
        } catch (erro) {
            console.error('Erro ao registrar pedido:', erro)
        }

        window.location.href = obterCaminhoPedidosCliente()
    }

    // Intercepta qualquer clique nos botões de confirmar pagamento ou submissão de formulário
    document.addEventListener('click', (evento) => {
        const alvo = evento.target.closest('#btn-confirmar-pagamento, #btn-confirmar-agora, button[type="submit"]')
        if (!alvo) return

        evento.preventDefault()
        evento.stopPropagation()

        if (alvo.id === 'btn-confirmar-agora') {
            concluirPagamento()
            return
        }

        const formaSelecionada = document.querySelector('input[name="forma-pagamento"]:checked')?.value || 'Pix'
        const modalidadeCartao = tipoCartao?.value || 'Crédito'

        if (!Array.isArray(carrinho) || carrinho.length === 0) {
            if (statusPagamento) {
                statusPagamento.style.color = '#b91c1c'
                statusPagamento.textContent = 'Seu carrinho está vazio.'
            }
            return
        }

        if (formaSelecionada === 'Cartão' && dadosCartao && !dadosCartao.hidden) {
            const camposCartao = Array.from(dadosCartao.querySelectorAll('input')).filter(
                (campo) => campo.offsetParent !== null && !campo.disabled
            )
            const algumVazio = camposCartao.some((campo) => !campo.value.trim())
            if (algumVazio) {
                if (statusPagamento) {
                    statusPagamento.style.color = '#b91c1c'
                    statusPagamento.textContent = `Preencha todos os dados do cartão de ${modalidadeCartao.toLowerCase()}.`
                }
                return
            }
        }

        concluirPagamento()
    }, true)

    atualizarSecaoPagamento()
})