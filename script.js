function getValue(id) {
    return document.getElementById(id).value.trim();
}

function loadData(key) {
    try {
        let data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        alert("Unable to save data.");
        return false;
    }
}

function addRow(table, values) {
    let row = table.insertRow();

    for (let value of values) {
        row.insertCell().textContent = value;
    }

    return row;
}

function addButton(parent, text, action) {
    let button = document.createElement("button");
    button.textContent = text;
    button.onclick = action;
    parent.appendChild(button);
}

function emptyTable(table, columns, message) {
    let cell = table.insertRow().insertCell();
    cell.colSpan = columns;
    cell.textContent = message;
}

let appointments = loadData("appointments");
let cart = loadData("cart");

function displayNavigation() {
    let nav = document.querySelector("header nav");

    if (!nav) return;

    let pages = [
        ["Home", "index.html"],
        ["About Us", "about.html"],
        ["Services", "services.html"],
        ["Gallery", "gallery.html"],
        ["Booking", "booking.html"],
        ["My Appointments", "appointments.html"],
        ["Shop", "products.html"],
        ["Cart", "cart.html"],
        ["Checkout", "checkout.html"],
        ["Contact Us", "contact.html"]
    ];

    let currentPage = window.location.pathname.split("/").pop();

    nav.innerHTML = "";

    for (let page of pages) {
        let link = document.createElement("a");

        link.textContent = page[0];
        link.href = page[1];

        if (currentPage == page[1] ||
            (currentPage == "" && page[1] == "index.html")) {
            link.className = "active";
            link.setAttribute("aria-current", "page");
        }

        nav.appendChild(link);
    }
}

function bookNow() {
    window.location.href = "booking.html";
}

function calculateTotal() {
    let services = document.querySelectorAll(".service-option");
    let total = 0;

    for (let service of services) {
        if (service.checked) {
            total += Number(service.value);
        }
    }

    document.getElementById("total-price").textContent =
        "Total: RM " + total.toFixed(2);
}

function resetCalculator() {
    let services = document.querySelectorAll(".service-option");

    for (let service of services) {
        service.checked = false;
    }

    calculateTotal();
}

function filterGallery(category) {
    let photos = document.querySelectorAll(".gallery-item");

    for (let photo of photos) {
        if (category == "all" ||
            photo.classList.contains(category)) {
            photo.style.display = "block";
        } else {
            photo.style.display = "none";
        }
    }
}

let bookingForm = document.getElementById("booking-form");

if (bookingForm) {

    let today = new Date();

    let localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    );

    document.getElementById("date").min =
        localToday.toISOString().split("T")[0];

    bookingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let booking = {
            id: Date.now(),
            name: getValue("name"),
            phone: getValue("phone"),
            email: getValue("email"),
            service: getValue("service"),
            date: getValue("date"),
            time: getValue("time"),
            request: getValue("request"),
            status: "Pending"
        };

        let message = document.getElementById("message");

        let appointmentTime = new Date(
            booking.date + "T" + booking.time
        );

        if (booking.name == "" || appointmentTime <= new Date()) {
            message.textContent = "Please enter valid booking details.";
            return;
        }

        let unavailable = appointments.some(function(item) {
            return item.date == booking.date &&
                   item.time == booking.time &&
                   item.status == "Pending";
        });

        if (unavailable) {
            message.textContent = "This time is already booked.";
            return;
        }

        appointments.push(booking);

        if (!saveData("appointments", appointments)) {
            appointments.pop();
            return;
        }

        message.textContent = "Demo appointment saved successfully!";

        bookingForm.reset();
    });
}

function displayAppointments() {

    let list = document.getElementById("appointment-list");

    if (!list) return;

    let search = getValue("search").toLowerCase();

    list.innerHTML = "";

    for (let i = 0; i < appointments.length; i++) {

        let item = appointments[i];

        if (!item.name.toLowerCase().includes(search)) {
            continue;
        }

        let row = addRow(list, [
            item.name,
            item.service,
            item.date,
            item.time,
            item.status
        ]);

        let action = row.insertCell();

        if (item.status == "Pending") {
            addButton(action, "Cancel", function() {
                cancelAppointment(i);
            });
        } else {
            action.textContent = "-";
        }
    }

    if (list.rows.length == 0) {
        emptyTable(list, 6, "No appointments found.");
    }
}

function cancelAppointment(index) {

    if (confirm("Cancel this appointment?")) {

        let oldStatus = appointments[index].status;

        appointments[index].status = "Cancelled";

        if (!saveData("appointments", appointments)) {
            appointments[index].status = oldStatus;
        }

        displayAppointments();
    }
}

let products = [
    {id: 1, name: "Hair Dryer", price: 129},
    {id: 2, name: "Hair Shampoo", price: 39},
    {id: 3, name: "Hair Conditioner", price: 35},
    {id: 4, name: "Hair Serum", price: 49},
    {id: 5, name: "Hair Straightener", price: 159},
    {id: 6, name: "Hair Treatment Mask", price: 59}
];

function findProduct(id) {
    return products.find(function(product) {
        return product.id == id;
    });
}

function displayProducts() {

    let searchBox = document.getElementById("product-search");

    if (!searchBox) return;

    let search = searchBox.value.toLowerCase();
    let category = document.getElementById("product-filter").value;
    let cards = document.querySelectorAll(".product-card");

    let count = 0;

    for (let card of cards) {

        let name = card.querySelector("h3").textContent.toLowerCase();
        let type = card.dataset.category;

        if (name.includes(search) &&
            (category == "All" || category == type)) {

            card.style.display = "block";
            count++;

        } else {

            card.style.display = "none";
        }
    }

    let message = document.getElementById("shop-message");

    if (count == 0) {
        message.textContent = "No products found.";
    } else {
        message.textContent = "";
    }
}

function saveCart(oldCart) {

    if (!saveData("cart", cart)) {
        cart = JSON.parse(oldCart);
        return false;
    }

    return true;
}

function addToCart(id) {

    let oldCart = JSON.stringify(cart);

    let item = cart.find(function(product) {
        return product.id == id;
    });

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    if (saveCart(oldCart)) {
        document.getElementById("shop-message").textContent =
            findProduct(id).name + " added to cart!";
    }
}

function getCartTotal() {

    let total = 0;

    for (let item of cart) {

        let product = findProduct(item.id);

        if (product) {
            total += product.price * item.quantity;
        }
    }

    return total;
}

function displayCart() {

    let list = document.getElementById("cart-list");

    if (!list) return;

    list.innerHTML = "";

    let count = 0;

    for (let i = 0; i < cart.length; i++) {

        let item = cart[i];
        let product = findProduct(item.id);

        if (!product) continue;

        let subtotal = product.price * item.quantity;

        count += item.quantity;

        let row = addRow(list, [
            product.name,
            "RM " + product.price.toFixed(2),
            item.quantity,
            "RM " + subtotal.toFixed(2)
        ]);

        let action = row.insertCell();

        addButton(action, "+", function() {
            changeQuantity(i, 1);
        });

        addButton(action, "-", function() {
            changeQuantity(i, -1);
        });

        addButton(action, "Remove", function() {
            removeProduct(i);
        });
    }

    if (list.rows.length == 0) {
        emptyTable(list, 5, "Your shopping cart is empty.");
    }

    document.getElementById("cart-count").textContent =
        "Items: " + count;

    document.getElementById("cart-total").textContent =
        "Total: RM " + getCartTotal().toFixed(2);
}

function changeQuantity(index, amount) {

    let oldCart = JSON.stringify(cart);

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart(oldCart);
    displayCart();
}

function removeProduct(index) {

    let oldCart = JSON.stringify(cart);

    cart.splice(index, 1);

    saveCart(oldCart);
    displayCart();
}

function clearCart() {

    if (confirm("Clear your shopping cart?")) {

        if (saveData("cart", [])) {
            cart = [];
        }

        displayCart();
    }
}

function goCheckout() {

    if (getCartTotal() == 0) {
        alert("Your shopping cart is empty.");
        return;
    }

    window.location.href = "checkout.html";
}

function displayCheckout() {

    let list = document.getElementById("checkout-items");

    if (!list) return;

    list.innerHTML = "";

    for (let item of cart) {

        let product = findProduct(item.id);

        if (!product) continue;

        let line = document.createElement("p");

        line.textContent =
            product.name + " x " + item.quantity +
            " - RM " + (product.price * item.quantity).toFixed(2);

        list.appendChild(line);
    }

    if (getCartTotal() == 0) {
        list.textContent = "Your shopping cart is empty.";
    }

    document.getElementById("checkout-total").textContent =
        "Total: RM " + getCartTotal().toFixed(2);

    document.querySelector("#checkout-form button").disabled =
        getCartTotal() == 0;
}

let checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {

    checkoutForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let message = document.getElementById("checkout-message");

        if (getCartTotal() == 0) {
            message.textContent = "Your shopping cart is empty.";
            return;
        }

        if (getValue("customer-name") == "" ||
            getValue("address") == "") {

            message.textContent = "Please enter valid delivery details.";
            return;
        }

        let order = {
            id: Date.now(),
            items: cart,
            total: getCartTotal(),
            payment: getValue("payment"),
            date: new Date().toLocaleDateString()
        };

        let orders = loadData("orders");

        orders.push(order);

        if (!saveData("orders", orders)) return;

        if (!saveData("cart", [])) {
            orders.pop();
            saveData("orders", orders);
            return;
        }

        cart = [];

        checkoutForm.reset();

        displayCheckout();

        message.textContent =
            "Demo order placed successfully! Order ID: " + order.id;
    });
}

let contactForm = document.getElementById("contact-form");

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let result = document.getElementById("contact-result");

        let message = {
            name: getValue("contact-name"),
            email: getValue("contact-email"),
            subject: getValue("subject"),
            text: getValue("contact-message")
        };

        if (message.name == "" || message.text.length < 10) {

            result.textContent = "Please enter a valid name and message.";
            return;
        }

        let messages = loadData("messages");

        messages.push(message);

        if (!saveData("messages", messages)) return;

        result.textContent =
            "Thank you! Your demo message has been saved.";

        contactForm.reset();
    });
}

displayNavigation();
displayAppointments();
displayProducts();
displayCart();
displayCheckout();