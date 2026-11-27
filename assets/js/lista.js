(function () {
    const tabela = document.getElementById('produtos');
    const historico = document.getElementById('historico');
    const busca = document.getElementById('busca');
    const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

    let produtos = [];
    let produtoParaExcluir = null;
    let consultaHistorico = 0;

    function linhaAviso(tbody, colunas, texto) {
        tbody.replaceChildren();
        const celula = tbody.insertRow().insertCell();
        celula.colSpan = colunas;
        celula.className = 'text-center text-muted py-4';
        celula.textContent = texto;
    }

    function botaoIcone(icone, classe, titulo, acao) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-sm btn-icon ' + classe;
        b.title = titulo;
        b.setAttribute('aria-label', titulo);
        b.innerHTML = '<i class="bi ' + icone + '"></i>';
        b.addEventListener('click', acao);
        return b;
    }

    function formatarData(texto) {
        const data = new Date(String(texto).replace(' ', 'T'));
        return isNaN(data) ? String(texto) : data.toLocaleString('pt-BR');
    }

    function atualizarResumo() {
        const itens = produtos.reduce((soma, p) => soma + Number(p.quantidade), 0);
        const valor = produtos.reduce((soma, p) => soma + Number(p.preco) * Number(p.quantidade), 0);
        document.getElementById('infoProdutos').textContent = produtos.length;
        document.getElementById('infoItens').textContent = itens.toLocaleString('pt-BR');
        document.getElementById('infoValor').textContent = moeda.format(valor);
    }

    function selo(quantidade) {
        const q = Number(quantidade);
        const span = document.createElement('span');
        span.className = 'badge ' + (q === 0 ? 'text-bg-danger' : q <= 5 ? 'text-bg-warning' : 'text-bg-success');
        span.textContent = q === 0 ? 'Sem estoque' : q;
        return span;
    }

    function renderizar() {
        const termo = busca.value.trim().toLowerCase();
        const filtrados = produtos.filter(p =>
            !termo ||
            p.nome.toLowerCase().includes(termo) ||
            (p.descricao || '').toLowerCase().includes(termo)
        );

        tabela.replaceChildren();
        if (!filtrados.length) {
            linhaAviso(tabela, 6, produtos.length ? 'Nenhum produto encontrado para essa busca.' : 'Nenhum produto cadastrado.');
            return;
        }

        for (const p of filtrados) {
            const linha = tabela.insertRow();
            linha.insertCell().textContent = p.id;
            linha.insertCell().textContent = p.nome;

            const descricao = linha.insertCell();
            descricao.className = 'text-truncate';
            descricao.style.maxWidth = '260px';
            descricao.title = p.descricao || '';
            descricao.textContent = p.descricao || '—';

            linha.insertCell().textContent = moeda.format(Number(p.preco));
            linha.insertCell().append(selo(p.quantidade));

            const acoes = linha.insertCell();
            acoes.className = 'text-end text-nowrap';

            const editar = document.createElement('a');
            editar.href = 'produto.html?id=' + encodeURIComponent(p.id);
            editar.className = 'btn btn-sm btn-icon btn-warning me-1';
            editar.title = 'Editar';
            editar.setAttribute('aria-label', 'Editar ' + p.nome);
            editar.innerHTML = '<i class="bi bi-pencil"></i>';

            acoes.append(
                editar,
                botaoIcone('bi-clock-history', 'btn-secondary me-1', 'Histórico', () => verHistorico(p)),
                botaoIcone('bi-trash', 'btn-danger', 'Excluir', () => pedirExclusao(p))
            );
        }
    }

    async function carregarProdutos() {
        try {
            const dados = await api('index.php');
            produtos = dados.produtos;
            atualizarResumo();
            renderizar();
        } catch (e) {
            linhaAviso(tabela, 6, e.message);
            mostrarMensagem(e.message, 'danger');
        }
    }

    function pedirExclusao(p) {
        produtoParaExcluir = p;
        document.getElementById('nomeExcluir').textContent = p.nome;
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalExcluir')).show();
    }

    async function excluir() {
        const p = produtoParaExcluir;
        if (!p) return;
        const botao = document.getElementById('btnConfirmarExcluir');
        botao.disabled = true;
        try {
            const dados = await api('delete.php', { method: 'POST', body: new URLSearchParams({ id: p.id }) });
            bootstrap.Modal.getInstance(document.getElementById('modalExcluir')).hide();
            mostrarMensagem(dados.mensagem, 'success');
            await carregarProdutos();
        } catch (e) {
            mostrarMensagem(e.message, 'danger');
        } finally {
            botao.disabled = false;
            produtoParaExcluir = null;
        }
    }

    async function verHistorico(p) {
        const consulta = ++consultaHistorico;
        document.getElementById('produtoHistorico').textContent = p.nome + ' — ID ' + p.id;
        linhaAviso(historico, 4, 'Carregando...');
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalHistorico')).show();
        try {
            const dados = await api('historico.php?id_produto=' + encodeURIComponent(p.id));
            if (consulta !== consultaHistorico) return;
            historico.replaceChildren();
            if (!dados.historico.length) linhaAviso(historico, 4, 'Nenhuma alteração registrada.');
            for (const h of dados.historico) {
                const linha = historico.insertRow();
                linha.insertCell().textContent = formatarData(h.data_alteracao);
                linha.insertCell().textContent = h.campo_alterado;
                linha.insertCell().textContent = h.valor_antigo === null ? 'NULL' : String(h.valor_antigo);
                linha.insertCell().textContent = h.valor_novo === null ? 'NULL' : String(h.valor_novo);
            }
        } catch (e) {
            if (consulta === consultaHistorico) linhaAviso(historico, 4, e.message);
        }
    }

    busca.addEventListener('input', renderizar);
    document.getElementById('btnConfirmarExcluir').addEventListener('click', excluir);

    // Aviso depois de cadastrar/editar (vem na URL: produtos.html?acao=cadastro)
    const acao = new URLSearchParams(location.search).get('acao');
    if (acao === 'cadastro') mostrarMensagem('Produto cadastrado com sucesso.', 'success');
    if (acao === 'edicao') mostrarMensagem('Produto atualizado com sucesso.', 'success');
    if (acao) history.replaceState(null, '', 'produtos.html');

    carregarProdutos();
})();
