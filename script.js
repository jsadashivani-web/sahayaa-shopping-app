// =============================
// PRODUCTS DATA
// =============================

const products = [

    {
        id: 1,
        name: "Cotton Saree",
        category: "Clothing",
        price: 799,
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80"
    },

    {
        id: 2,
        name: "Silk Saree",
        category: "Clothing",
        price: 1499,
        image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=600&q=80"
    },

    {
        id: 3,
        name: "Rice 5kg",
        category: "Groceries",
        price: 350,
        image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80"
    },

    {
        id: 4,
        name: "Cooking Oil",
        category: "Groceries",
        price: 180,
        image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80"
    },

    {
        id: 5,
        name: "Storage Container",
        category: "Home",
        price: 250,
        image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=600&q=80"
    },

    {
        id: 6,
        name: "Kitchen Essentials",
        category: "Home",
        price: 499,
        image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80"
    }

];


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

document.getElementById("checkoutButton")
    .addEventListener("click", function() {

        if (cart.length === 0) {

            alert("Your cart is empty. Please add products first.");

            return;

        }


        let orderMessage = "Your Order:\n\n";

        let total = 0;


        cart.forEach(function(product) {

            const itemTotal =
                product.price * product.quantity;


            orderMessage +=
                product.name +
                " × " +
                product.quantity +
                " = ₹" +
                itemTotal +
                "\n";


            total += itemTotal;

        });


        orderMessage += "\nTotal Amount: ₹" + total;


        alert(
            orderMessage +
            "\n\nThank you for shopping with Sahayaa!"
        );

    });


// =============================
// INITIAL LOAD
// =============================

displayProducts(products);

displayCart();