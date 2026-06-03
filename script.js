class CarrinhoCompras {
    constructor() {
        this.itens = this.carregarDoLocalStorage();
        this.init();
    }

    init() {
        this.renderizarCarrinho();
        this.configurarBotoesAdicionar();
        this.configurarFormulario();
    }

    carregarDoLocalStorage() {
        const dados = localStorage.getItem('carrinho');
        return dados ? JSON.parse(dados) : [];
    }

    salvarNoLocalStorage() {
        localStorage.setItem('carrinho', JSON.stringify(this.itens));
    }

    configurarBotoesAdicionar() {
        document.querySelectorAll('.btn-adicionar').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const produto = e.target.dataset.produto;
                const preco = parseFloat(e.target.dataset.preco);
                this.adicionarItem(produto, preco);
                this.mostrarFeedback(e.target, '✓ Adicionado!');
            });
        });
    }

    adicionarItem(produto, preco) {
        const itemExistente = this.itens.find(item => item.produto === produto);
        
        if (itemExistente) {
            itemExistente.quantidade++;
        } else {
            this.itens.push({ produto, preco, quantidade: 1, id: Date.now() });
        }
        
        this.salvarNoLocalStorage();
        this.renderizarCarrinho();
    }

    removerItem(id) {
        this.itens = this.itens.filter(item => item.id !== id);
        this.salvarNoLocalStorage();
        this.renderizarCarrinho();
    }

    atualizarQuantidade(id, quantidade) {
        const item = this.itens.find(item => item.id === id);
        if (item) {
            if (quantidade <= 0) {
                this.removerItem(id);
            } else {
                item.quantidade = quantidade;
                this.salvarNoLocalStorage();
                this.renderizarCarrinho();
            }
        }
    }

    formatarMoeda(valor) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor);
    }

    calcularTotal() {
        return this.itens.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
    }

    renderizarCarrinho() {
        const container = document.getElementById('carrinho-items');
        const divCarrinho = document.getElementById('carrinho');
        const divTotal = document.getElementById('carrinho-total');
        const spanTotal = document.getElementById('total-valor');

        if (this.itens.length === 0) {
            container.innerHTML = '';
            divCarrinho.style.display = 'block';
            divTotal.style.display = 'none';
            return;
        }

        divCarrinho.style.display = 'none';
        divTotal.style.display = 'block';

        container.innerHTML = this.itens.map(item => `
            <div class="item-carrinho">
                <div class="info-item">
                    <strong>${item.produto}</strong>
                    <span class="preco-item">${this.formatarMoeda(item.preco)}</span>
                </div>
                <div class="controle-quantidade">
                    <button class="btn-qty" data-id="${item.id}" data-acao="menos">−</button>
                    <input type="number" class="qty-input" value="${item.quantidade}" data-id="${item.id}" min="1" max="99">
                    <button class="btn-qty" data-id="${item.id}" data-acao="mais">+</button>
                </div>
                <div class="subtotal">
                    ${this.formatarMoeda(item.preco * item.quantidade)}
                </div>
                <button class="btn-remover" data-id="${item.id}" aria-label="Remover ${item.produto}">×</button>
            </div>
        `).join('');

        spanTotal.textContent = this.formatarMoeda(this.calcularTotal());

        this.configurarControlesCarrinho();
    }

    configurarControlesCarrinho() {
        document.querySelectorAll('.btn-qty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                const acao = e.target.dataset.acao;
                const item = this.itens.find(i => i.id === id);
                
                if (acao === 'mais') {
                    this.atualizarQuantidade(id, item.quantidade + 1);
                } else {
                    this.atualizarQuantidade(id, item.quantidade - 1);
                }
            });
        });

        document.querySelectorAll('.qty-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const id = parseInt(e.target.dataset.id);
                const quantidade = parseInt(e.target.value) || 1;
                this.atualizarQuantidade(id, Math.max(1, quantidade));
            });
        });

        document.querySelectorAll('.btn-remover').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                this.removerItem(id);
            });
        });
    }

    configurarFormulario() {
        const form = document.getElementById('formulario');
        const resultadoDiv = document.getElementById('resultado');

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            if (this.itens.length === 0) {
                this.mostrarErro(resultadoDiv, 'Adicione itens ao carrinho antes de confirmar!');
                return;
            }

            const nome = document.getElementById('nome').value.trim();
            const email = document.getElementById('email').value.trim();
            const telefone = document.getElementById('telefone').value.trim();
            const data = document.getElementById('data').value;
            const observacoes = document.getElementById('observacoes').value.trim();

            if (!nome || !email || !telefone || !data) {
                this.mostrarErro(resultadoDiv, 'Preencha todos os campos obrigatórios!');
                return;
            }

            if (!this.validarEmail(email)) {
                this.mostrarErro(resultadoDiv, 'Email inválido!');
                return;
            }

            this.confirmarEncomenda(nome, email, telefone, data, observacoes, resultadoDiv);
        });
    }

    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    confirmarEncomenda(nome, email, telefone, data, observacoes, resultadoDiv) {
        const resumo = this.itens.map(item => 
            `${item.quantidade}x ${item.produto} - ${this.formatarMoeda(item.preco * item.quantidade)}`
        ).join('\n');

        const mensagem = `
Encomenda confirmada! 🎉

Cliente: ${nome}
Email: ${email}
Telefone: ${telefone}
Data: ${new Date(data).toLocaleDateString('pt-BR')}

Produtos:
${resumo}

Total: ${this.formatarMoeda(this.calcularTotal())}

${observacoes ? `Observações: ${observacoes}` : ''}
        `;

        console.log(mensagem);
        this.mostrarSucesso(resultadoDiv, mensagem);

        localStorage.removeItem('carrinho');
        this.itens = [];
        this.renderizarCarrinho();
        
        document.getElementById('formulario').reset();
        setTimeout(() => resultadoDiv.innerHTML = '', 5000);
    }

    mostrarSucesso(div, mensagem) {
        div.className = 'resultado-sucesso';
        div.innerHTML = `<pre>${mensagem}</pre>`;
    }

    mostrarErro(div, mensagem) {
        div.className = 'resultado-erro';
        div.textContent = '❌ ' + mensagem;
    }

    mostrarFeedback(botao, texto) {
        const textOriginal = botao.textContent;
        botao.textContent = texto;
        botao.disabled = true;
        
        setTimeout(() => {
            botao.textContent = textOriginal;
            botao.disabled = false;
        }, 1500);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new CarrinhoCompras();
});