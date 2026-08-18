let cart = [];

async function loadProducts() {
    try {
        const response = await fetch("/api/products");
        const products = await response.json();

        const productList = document.getElementById("productList");
        productList.innerHTML = "";

        products.forEach(product => {
            const productDiv = document.createElement("div");
            productDiv.className = "product-card";

            productDiv.innerHTML = `
                <h3>${product.name}</h3>
                <p>${product.description || ""}</p>
                <p><strong>₹${product.price}</strong></p>
                <p>Stock: ${product.stock}</p>
                <button class="add-cart">🛒 Add to Cart</button>
            `;

            productDiv.querySelector(".add-cart").onclick = () => {
                const existing = cart.find(item => item._id === product._id);

                if (existing) {
                    if (existing.quantity < product.stock) {
                        existing.quantity++;
                    } else {
                        alert("No more stock available!");
                        return;
                    }
                } else {
                    cart.push({
                        ...product,
                        quantity: 1
                    });
                }

                updateCart();
            };

            productList.appendChild(productDiv);
        });
    } catch (error) {
        console.error("Error loading products:", error);
    }
}

function updateCart() {
    const cartCount = document.getElementById("cartCount");
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    cartCount.textContent = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartItems.innerHTML = "";

    let total = 0;

    cart.forEach((product, index) => {
        const item = document.createElement("div");

        item.innerHTML = `
            <span>
                ${product.name} - ₹${product.price}
                <br>
                Quantity: ${product.quantity}
            </span>

            <button class="decrease">−</button>
            <button class="increase">+</button>
            <button class="remove">Remove</button>
        `;

        item.querySelector(".decrease").onclick = () => {
            if (product.quantity > 1) {
                product.quantity--;
            } else {
                cart.splice(index, 1);
            }

            updateCart();
        };

        item.querySelector(".increase").onclick = () => {
            if (product.quantity < product.stock) {
                product.quantity++;
            } else {
                alert("No more stock available!");
            }

            updateCart();
        };

        item.querySelector(".remove").onclick = () => {
            cart.splice(index, 1);
            updateCart();
        };

        cartItems.appendChild(item);

        total += product.price * product.quantity;
    });

    cartTotal.textContent = total;
}

document.getElementById("cartButton").onclick = () => {
    const cartSection = document.getElementById("cartSection");

    cartSection.style.display =
        cartSection.style.display === "none"
            ? "block"
            : "none";
};

document.getElementById("checkoutButton").onclick = () => {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    document.getElementById("checkoutForm").style.display = "block";
};

document.getElementById("placeOrderButton").onclick = async () => {
    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();

    if (!name || !phone || !address) {
        alert("Please fill in all customer details.");
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const order = {
        customerName: name,
        customerPhone: phone,
        customerAddress: address,
        items: cart.map(product => ({
            productId: product._id,
            name: product.name,
            price: product.price,
            quantity: product.quantity
        })),
        total: cart.reduce(
            (sum, product) =>
                sum + product.price * product.quantity,
            0
        )
    };

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(order)
        });

        const data = await response.json();

        if (response.ok) {
            alert("Order placed successfully!");

            localStorage.setItem(
                "order",
                JSON.stringify({
                    name: name,
                    total: order.total,
                    status: "Confirmed"
                })
            );

            cart = [];
            updateCart();

            window.location.href = "/order-success.html";
        } else {
            alert(data.message || "Failed to place order.");
        }
    } catch (error) {
        console.error("Order error:", error);
        alert("Something went wrong while placing the order.");
    }
};

loadProducts();