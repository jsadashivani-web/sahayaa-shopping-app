// =============================
// PRODUCTS DATA
// =============================

let products = [];

const API_URL = "https://sahayaa-backend-gy6a.onrender.com";

async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        products = await response.json();

        // Add categories and images to API products
        const productDetails = {
            1: {
                category: "Clothing",
                image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80"
            },
            2: {
                category: "Clothing",
                image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=600&q=80"
            },
            3: {
                category: "Groceries",
                image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80"
            },
            4: {
                category: "Groceries",
                image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80"
            },
            5: {
                category: "Home",
                image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=600&q=80"
            },
            6: {
                category: "Home",
                image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80"
            }
        };

        products = products.map(product => ({
            ...product,
            ...productDetails[product.id]
        }));

        displayProducts(products);

    } catch (error) {
        console.error("Product loading error:", error);
        alert("Unable to connect to Sahayaa server.");
    }
}

// =============================
// CART
// =============================

let cart = [];

let selectedCategory = "All";


// =============================
// DISPLAY PRODUCTS
// =============================

function displayProducts(productList) {

    const productContainer =
        document.getElementById("productContainer");

    const emptyMessage =
        document.getElementById("emptyMessage");

    productContainer.innerHTML = "";

    if (productList.length === 0) {

        emptyMessage.style.display = "block";

        return;

    } else {

        emptyMessage.style.display = "none";

    }


    productList.forEach(function(product) {

        const productCard = document.createElement("div");

        productCard.className = "product-card";


        productCard.innerHTML = `

            <img
                src="${product.image}"
                alt="${product.name}"
                loading="lazy"
            >

            <div class="product-info">

                <p class="product-category">
                    ${product.category}
                </p>

                <h3>${product.name}</h3>

                <p class="product-price">
                    ₹${product.price}
                </p>

                <button
                    class="add-cart-button"
                    onclick="addToCart(${product.id})"
                >
                    Add to Cart
                </button>

            </div>

        `;


        productContainer.appendChild(productCard);

    });

}


// =============================
// ADD TO CART
// =============================

function addToCart(productId) {

    const selectedProduct = products.find(function(product) {

        return product.id === productId;

    });


    const existingProduct = cart.find(function(product) {

        return product.id === productId;

    });


    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({

            ...selectedProduct,

            quantity: 1

        });

    }


    displayCart();

}


// =============================
// DISPLAY CART
// =============================

function displayCart() {

    const cartContainer =
        document.getElementById("cartContainer");

    const totalPrice =
        document.getElementById("totalPrice");

    cartContainer.innerHTML = "";

    let total = 0;


    if (cart.length === 0) {

        cartContainer.innerHTML = `
            <p class="cart-empty">
                Your cart is empty. Start shopping!
            </p>
        `;

    }


    cart.forEach(function(product) {

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";


        cartItem.innerHTML = `

            <div>

                <p class="cart-item-name">
                    ${product.name}
                </p>

                <p class="cart-item-price">
                    ₹${product.price} × ${product.quantity}
                </p>

            </div>


            <div class="quantity-controls">

                <button onclick="decreaseQuantity(${product.id})">
                    −
                </button>

                <span>${product.quantity}</span>

                <button onclick="increaseQuantity(${product.id})">
                    +
                </button>

            </div>


            <button
                class="remove-button"
                onclick="removeFromCart(${product.id})"
            >
                Remove
            </button>

        `;


        cartContainer.appendChild(cartItem);


        total += product.price * product.quantity;

    });


    totalPrice.textContent = "Total: ₹" + total;

}


// =============================
// INCREASE QUANTITY
// =============================

function increaseQuantity(productId) {

    const product = cart.find(function(item) {

        return item.id === productId;

    });


    if (product) {

        product.quantity++;

    }


    displayCart();

}


// =============================
// DECREASE QUANTITY
// =============================

function decreaseQuantity(productId) {

    const product = cart.find(function(item) {

        return item.id === productId;

    });


    if (product) {

        product.quantity--;


        if (product.quantity <= 0) {

            removeFromCart(productId);

            return;

        }

    }


    displayCart();

}


// =============================
// REMOVE PRODUCT
// =============================

function removeFromCart(productId) {

    cart = cart.filter(function(product) {

        return product.id !== productId;

    });


    displayCart();

}


// =============================
// SEARCH PRODUCTS
// =============================

document.getElementById("searchInput")
    .addEventListener("input", function() {

        filterProducts();

    });


// =============================
// CATEGORY FILTER
// =============================

document.querySelectorAll(".filter-button")
    .forEach(function(button) {

        button.addEventListener("click", function() {

            selectedCategory = this.dataset.category;


            document.querySelectorAll(".filter-button")
                .forEach(function(btn) {

                    btn.classList.remove("active");

                });


            this.classList.add("active");


            filterProducts();

        });

    });


// =============================
// FILTER PRODUCTS
// =============================

function filterProducts() {

    const searchValue =
        document.getElementById("searchInput")
            .value.toLowerCase();


    const filteredProducts = products.filter(function(product) {

        const matchesSearch =
            product.name.toLowerCase().includes(searchValue);


        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;


        return matchesSearch && matchesCategory;

    });


    displayProducts(filteredProducts);

}


// =============================
// CATEGORY CARDS
// =============================

document.querySelectorAll(".category-card")
    .forEach(function(card) {

        card.addEventListener("click", function() {

            selectedCategory = this.dataset.category;


            document.querySelectorAll(".filter-button")
                .forEach(function(button) {

                    button.classList.remove("active");


                    if (button.dataset.category === selectedCategory) {

                        button.classList.add("active");

                    }

                });


            filterProducts();


            document.getElementById("products")
                .scrollIntoView({

                    behavior: "smooth"

                });

        });

    });


// =============================
// PLACE ORDER
// =============================

// =============================
// CUSTOMER CHECKOUT
// =============================

document.getElementById("checkoutButton")
    .addEventListener("click", function() {

        if (cart.length === 0) {
            alert("Your cart is empty. Please add products first.");
            return;
        }

        document.getElementById("checkoutForm").style.display = "block";

        document.getElementById("checkoutForm")
            .scrollIntoView({ behavior: "smooth" });
    });


// =============================
// CONFIRM CUSTOMER ORDER
// =============================

document.getElementById("customerOrderForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("customerName").value.trim();
        const phone = document.getElementById("customerPhone").value.trim();
        const address = document.getElementById("customerAddress").value.trim();

        const orderData = {
            name: name,
            phone: phone,
            address: address,

            items: cart.map(function(product) {
                return {
                    name: product.name,
                    price: product.price,
                    quantity: product.quantity
                };
            })
        };

        try {

            const response = await fetch(`${API_URL}/orders`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Order failed");
            }

            alert(
               "Order placed successfully! ❤️\n" +
                "Your Order ID: " + result.order_id +
                "\nTotal Amount: ₹" + result.total +
                "\nOrder Status: Pending"
            );

            cart = [];

            displayCart();

            document.getElementById("customerOrderForm").reset();

            document.getElementById("checkoutForm").style.display = "none";

        } catch (error) {

            alert("Unable to place order: " + error.message);

        }

    });

    // =============================
// TRACK CUSTOMER ORDER
// =============================

document.getElementById("trackOrderForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const orderId = document.getElementById("trackOrderId").value;

        const trackingResult = document.getElementById("trackingResult");
        const trackingMessage = document.getElementById("trackingMessage");

        trackingResult.style.display = "none";
        trackingMessage.textContent = "Checking your order...";

        try {

            const response = await fetch(`${API_URL}/track-order/${orderId}`);

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Order not found");
            }

            document.getElementById("trackedOrderId").textContent = result.order_id;

            document.getElementById("trackedTotal").textContent = result.total;

            document.getElementById("trackedStatus").textContent = result.status;

            document.getElementById("trackedDate").textContent = result.created_at;

            trackingResult.style.display = "block";

            trackingMessage.textContent = "";

        } catch (error) {

            trackingMessage.textContent = error.message;

        }

    });
    // =============================
// CUSTOMER ORDER HISTORY
// =============================

document.getElementById("orderHistoryForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const phone = document.getElementById("historyPhone").value;

        const results = document.getElementById("orderHistoryResults");

        results.innerHTML = "Loading your orders...";

        try {

            const response = await fetch(
                `${API_URL}/customer-orders/${encodeURIComponent(phone)}`
            );

            const orders = await response.json();

            if (!response.ok) {
                throw new Error("Unable to load orders");
            }
            const notificationCount = orders.filter(order =>
    ["Confirmed", "Delivered", "Cancelled"].includes(order.status)
).length;

document.getElementById("orderNotificationCount").textContent =
    notificationCount;

            if (orders.length === 0) {
                results.innerHTML = "<p>No orders found.</p>";
                return;
            }

            results.innerHTML = orders.map(order => `
    <div class="order-card">
        <h3>Order #${order.order_id}</h3>

        <p>Total: ₹${order.total}</p>

        <p>
            Status:
            <span class="status-badge ${order.status.toLowerCase()}">
                ${order.status}
            </span>
        </p>

        <p>Date: ${order.created_at}</p>
        ${order.status === "Confirmed" ? `
    <p class="order-notification confirmed-notice">
        ✅ Great news! Your order has been confirmed.
    </p>
` : order.status === "Delivered" ? `
    <p class="order-notification delivered-notice">
        🎉 Your order has been delivered!
    </p>
` : order.status === "Cancelled" ? `
    <p class="order-notification cancelled-notice">
        ❌ Your order has been cancelled.
    </p>
` : `
    <p class="order-notification pending-notice">
        ⏳ Your order is waiting for confirmation.
    </p>
`}
        ${order.status === "Pending" ? `
    <button type="button" onclick="cancelCustomerOrder(${order.order_id})">
        Cancel Order
    </button>
` : ""}

        <button type="button" onclick="openOrderTracking(${order.order_id})">
            Track This Order
        </button>
    </div>
`).join("");

        } catch (error) {

            results.innerHTML = "<p>Unable to load orders. Please try again.</p>";

            console.error(error);
        }
    });

    function openOrderTracking(orderId) {
    document.getElementById("trackOrderId").value = orderId;

    document.getElementById("trackOrder").scrollIntoView({
        behavior: "smooth"
    });

    document.getElementById("trackOrderForm").requestSubmit();
}

async function cancelCustomerOrder(orderId) {

    const phone = document.getElementById("historyPhone").value;

    const confirmCancel = confirm(
        "Are you sure you want to cancel Order #" + orderId + "?"
    );

    if (!confirmCancel) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cancel-order/${orderId}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ phone: phone })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error);
        }

        alert("Order cancelled successfully! ❤️");

        document.getElementById("orderHistoryForm").requestSubmit();

    } catch (error) {
        alert(error.message);
    }
}

// CUSTOMER FEEDBACK SUBMISSION

document.getElementById("feedbackForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("feedbackName").value;
        const phone = document.getElementById("feedbackPhone").value;
        const rating = document.getElementById("feedbackRating").value;
        const review = document.getElementById("feedbackReview").value;

        const message = document.getElementById("feedbackMessage");

        try {
            const response = await fetch(`${API_URL}/feedback`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                name: name,
                phone: phone,
                rating: rating,
                review: review
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Something went wrong");
            }

            message.textContent = "❤️ Thank you for your feedback!";
            message.style.color = "green";

            document.getElementById("feedbackForm").reset();

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "red";
        }
    });
// LOAD CUSTOMER REVIEWS

async function loadCustomerReviews() {

    const container = document.getElementById("reviewsContainer");

    try {
        const response = await fetch(`${API_URL}/feedback`);

        if (!response.ok) {
            throw new Error("Unable to load reviews");
        }

        const reviews = await response.json();

        if (reviews.length === 0) {
            container.innerHTML = "<p>No reviews yet. Be the first to share!</p>";
            return;
        }

        container.innerHTML = reviews.map(review => `
            <div class="review-card">
                <h3>${review.name}</h3>

                <div class="review-stars">
                    ${"⭐".repeat(review.rating)}
                </div>

                <p>${review.review}</p>

                <small>${review.date}</small>
            </div>
        `).join("");

    } catch (error) {
        container.innerHTML = "<p>Unable to load customer reviews.</p>";
        console.error(error);
    }
}


// =============================
// INITIAL LOAD
// =============================

loadProducts();

displayCart();
loadCustomerReviews();
