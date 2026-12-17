from flask import Flask, jsonify, request
from flask_cors import CORS
from database import get_connection, create_tables

app = Flask(__name__)
CORS(app)

create_tables()


@app.route("/")
def home():
    return "Welcome to Sahayaa Backend!"


@app.route("/products")
def get_products():
    products = [
        {"id": 1, "name": "Cotton Saree", "price": 799},
        {"id": 2, "name": "Silk Saree", "price": 1499},
        {"id": 3, "name": "Rice 5kg", "price": 350},
        {"id": 4, "name": "Cooking Oil", "price": 180},
        {"id": 5, "name": "Storage Container", "price": 250},
        {"id": 6, "name": "Kitchen Essentials", "price": 499}
    ]

    return jsonify(products)


@app.route("/orders", methods=["POST"])
def place_order():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Invalid order data"}), 400

    name = data.get("name")
    phone = data.get("phone")
    address = data.get("address")
    items = data.get("items")

    if not all([name, phone, address]) or not isinstance(items, list) or not items:
        return jsonify({"error": "Please provide customer details and order items"}), 400

    total = 0

    for item in items:
        try:
            quantity = int(item["quantity"])
            price = float(item["price"])
            product_name = item["name"]

            if quantity <= 0 or price < 0 or not product_name:
                raise ValueError()
        except (KeyError, TypeError, ValueError):
            return jsonify({"error": "Invalid order item"}), 400

        total += quantity * price

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)",
            (name, phone, address)
        )

        customer_id = cursor.lastrowid

        cursor.execute(
            "INSERT INTO orders (customer_id, total_amount) VALUES (?, ?)",
            (customer_id, total)
        )

        order_id = cursor.lastrowid

        for item in items:
            cursor.execute(
                """INSERT INTO order_items
                (order_id, product_name, quantity, price)
                VALUES (?, ?, ?, ?)""",
                (order_id, item["name"], int(item["quantity"]), float(item["price"]))
            )

        connection.commit()

        return jsonify({
            "message": "Order placed successfully!",
            "order_id": order_id,
            "total": total
        }), 201

    except Exception:
        connection.rollback()
        return jsonify({"error": "Could not save order"}), 500

    finally:
        connection.close()

    # =============================
# ADMIN - VIEW ALL ORDERS
# =============================

@app.route("/admin/orders", methods=["GET"])
def get_all_orders():

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                orders.id AS order_id,
                customers.name,
                customers.phone,
                customers.address,
                orders.total_amount,
                orders.status,
                orders.created_at
            FROM orders
            JOIN customers
            ON orders.customer_id = customers.id
            ORDER BY orders.id DESC
        """)

        orders = cursor.fetchall()

        order_list = []

        for order in orders:

            cursor.execute("""
                SELECT product_name, quantity, price
                FROM order_items
                WHERE order_id = ?
            """, (order["order_id"],))

            items = cursor.fetchall()

            order_list.append({
                "order_id": order["order_id"],
                "customer_name": order["name"],
                "phone": order["phone"],
                "address": order["address"],
                "total": order["total_amount"],
                "status": order["status"],
                "created_at": order["created_at"],
                "items": [dict(item) for item in items]
            })

        return jsonify(order_list)

    finally:
        connection.close()



@app.route("/admin/orders/<int:order_id>", methods=["PATCH"])
def update_order_status(order_id):


    data = request.get_json()

    if not data or "status" not in data:
        return jsonify({"error": "Status is required"}), 400

    new_status = data["status"]

    allowed_statuses = ["Pending", "Confirmed", "Delivered"]

    if new_status not in allowed_statuses:
        return jsonify({"error": "Invalid status"}), 400

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "UPDATE orders SET status = ? WHERE id = ?",
            (new_status, order_id)
        )

        if cursor.rowcount == 0:
            return jsonify({"error": "Order not found"}), 404

        connection.commit()

        return jsonify({
            "message": "Order status updated successfully!",
            "order_id": order_id,
            "status": new_status
        })

    finally:
        connection.close()



    # =============================
# CUSTOMER - TRACK ORDER
# =============================

@app.route("/track-order/<int:order_id>", methods=["GET"])
def track_order(order_id):

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                orders.id AS order_id,
                orders.total_amount,
                orders.status,
                orders.created_at
            FROM orders
            WHERE orders.id = ?
        """, (order_id,))

        order = cursor.fetchone()

        if order is None:
            return jsonify({"error": "Order not found"}), 404

        return jsonify({
            "order_id": order["order_id"],
            "total": order["total_amount"],
            "status": order["status"],
            "created_at": order["created_at"]
        })

    finally:
        connection.close()

    # CUSTOMER ORDER HISTORY
@app.route("/customer-orders/<phone>", methods=["GET"])
def customer_orders(phone):

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT id, total_amount, status, created_at
        FROM orders
        WHERE customer_id IN (
            SELECT id FROM customers WHERE phone = ?
        )
        ORDER BY id DESC
    """, (phone,))

    orders = cursor.fetchall()
    connection.close()

    return jsonify([
        {
            "order_id": order["id"],
            "total": order["total_amount"],
            "status": order["status"],
            "created_at": order["created_at"]
        }
        for order in orders
    ])


# CANCEL CUSTOMER ORDER
@app.route("/cancel-order/<int:order_id>", methods=["POST"])
def cancel_order(order_id):
    data = request.get_json()
    phone = data.get("phone")

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT orders.status
        FROM orders
        JOIN customers ON orders.customer_id = customers.id
        WHERE orders.id = ? AND customers.phone = ?
    """, (order_id, phone))

    order = cursor.fetchone()

    if order is None:
        connection.close()
        return jsonify({"error": "Order not found"}), 404

    if order["status"] != "Pending":
        connection.close()
        return jsonify({
            "error": "Only Pending orders can be cancelled."
        }), 400

    cursor.execute("""
        UPDATE orders
        SET status = 'Cancelled'
        WHERE id = ?
    """, (order_id,))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Order cancelled successfully!"
    })


# CUSTOMER FEEDBACK API
@app.route("/feedback", methods=["POST"])
@app.route("/feedback", methods=["POST"])
def submit_feedback():

    data = request.get_json()

    name = data.get("name", "").strip()
    phone = data.get("phone", "").strip()
    rating = data.get("rating")
    review = data.get("review", "").strip()

    if not name or not phone or not rating or not review:
        return jsonify({"error": "Please fill all fields"}), 400

    try:
        rating = int(rating)
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid rating"}), 400

    if rating < 1 or rating > 5:
        return jsonify({"error": "Rating must be between 1 and 5"}), 400

    if not phone.isdigit() or len(phone) != 10:
        return jsonify({"error": "Enter a valid 10-digit phone number"}), 400

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO feedback (customer_name, phone, rating, review)
        VALUES (?, ?, ?, ?)
    """, (name, phone, rating, review))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Thank you for your feedback!"
    }), 201
# DISPLAY CUSTOMER REVIEWS
@app.route("/feedback", methods=["GET"])
def get_feedback():

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT id, customer_name, rating, review, created_at
        FROM feedback
        ORDER BY id DESC
    """)

    reviews = cursor.fetchall()
    connection.close()

    return jsonify([
        {
            "id": review["id"],
            "name": review["customer_name"],
            "rating": review["rating"],
            "review": review["review"],
            "date": review["created_at"]
        }
        for review in reviews
    ])

if __name__ == "__main__":
    app.run(debug=True)