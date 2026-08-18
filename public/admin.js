async function loadProducts() {
    try {
        const response = await fetch("/api/products");
        const products = await response.json();

        const container = document.getElementById("adminProducts");
        container.innerHTML = "";

        products.forEach(product => {
            const div = document.createElement("div");

            div.innerHTML = `
                <h3>${product.name}</h3>
                <p>Price: ₹${product.price}</p>
                <p>Stock: ${product.stock}</p>
                <p>${product.description || ""}</p>
                <button class="edit-product">✏️ Edit</button>
                <button class="delete-product">🗑️ Delete</button>
            `;

            div.querySelector(".edit-product").onclick = async () => {
                const name = prompt("Product name:", product.name);
                if (name === null) return;

                const price = prompt("Price:", product.price);
                if (price === null) return;

                const description = prompt("Description:", product.description || "");
                if (description === null) return;

                const stock = prompt("Stock:", product.stock);
                if (stock === null) return;

                const response = await fetch(`/api/products/${product._id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: name,
                        price: Number(price),
                        description: description,
                        stock: Number(stock)
                    })
                });

                if (response.ok) {
                    alert("Product updated successfully!");
                    loadProducts();
                }
            };

            div.querySelector(".delete-product").onclick = async () => {
                if (!confirm(`Delete ${product.name}?`)) return;

                const response = await fetch(`/api/products/${product._id}`, {
                    method: "DELETE"
                });

                if (response.ok) {
                    alert("Product deleted successfully!");
                    loadProducts();
                }
            };

            container.appendChild(div);
        });
    } catch (error) {
        console.error(error);
    }
}

async function loadOrders() {
    const response = await fetch("/api/orders");
    const orders = await response.json();

    const container = document.getElementById("adminOrders");
    container.innerHTML = "";

    orders.forEach(order => {
        const div = document.createElement("div");

        div.innerHTML = `
            <h3>Order</h3>
            <p>Customer: ${order.customerName}</p>
            <p>Phone: ${order.customerPhone}</p>
            <p>Address: ${order.customerAddress}</p>
            <p>Total: ₹${order.total}</p>
        `;

        container.appendChild(div);
    });
}

document.getElementById("productForm").addEventListener("submit", async event => {
    event.preventDefault();

    const product = {
        name: document.getElementById("name").value,
        price: Number(document.getElementById("price").value),
        description: document.getElementById("description").value,
        stock: Number(document.getElementById("stock").value)
    };

    const response = await fetch("/api/products", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(product)
    });

    if (response.ok) {
        document.getElementById("message").textContent =
            "Product added successfully!";

        document.getElementById("productForm").reset();
        loadProducts();
    }
});

loadProducts();
loadOrders();