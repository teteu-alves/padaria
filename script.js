let total = 0;

function adicionar(nome, preco){
    const lista = document.getElementById("lista");

    let item = document.createElement("li");
    item.innerText = `${nome} - R$ ${preco.toFixed(2)}`;

    lista.appendChild(item);

    total += preco;

    document.getElementById("total")
        .innerText = total.toFixed(2);
}