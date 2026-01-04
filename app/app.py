from flask import Flask, render_template, request, jsonify
import sqlite3
from datetime import datetime

app = Flask(__name__)

# -----------------
# Inicializace DB
# -----------------
def init_db():
    conn = sqlite3.connect('orders.db')
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS objednavky (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            zakaznik TEXT,
            telefon TEXT,
            adresa TEXT,
            produkty TEXT,
            stav TEXT,
            cas TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

# -----------------
# API Endpoints
# -----------------

# Získat všechny objednávky
@app.route('/get_orders')
def get_orders():
    conn = sqlite3.connect('orders.db')
    c = conn.cursor()
    c.execute("SELECT * FROM objednavky ORDER BY cas")
    rows = c.fetchall()
    conn.close()
    orders = []
    for row in rows:
        orders.append({
            "id": row[0],
            "zakaznik": row[1],
            "telefon": row[2],
            "adresa": row[3],
            "produkty": row[4],
            "stav": row[5],
            "cas": row[6]
        })
    return jsonify(orders)

# Přidat objednávku (pro test nebo API)
@app.route('/add_order', methods=['POST'])
def add_order():
    data = request.json
    conn = sqlite3.connect('orders.db')
    c = conn.cursor()
    c.execute('''
        INSERT INTO objednavky (zakaznik, telefon, adresa, produkty, stav, cas)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (data['zakaznik'], data['telefon'], data['adresa'], data['produkty'], 'nova', datetime.now().isoformat()))
    conn.commit()
    conn.close()
    return jsonify({"status": "success"})

# Aktualizovat stav objednávky
@app.route('/update_order', methods=['POST'])
def update_order():
    data = request.json
    conn = sqlite3.connect('orders.db')
    c = conn.cursor()
    c.execute("UPDATE objednavky SET stav=? WHERE id=?", (data['stav'], data['id']))
    conn.commit()
    conn.close()
    return jsonify({"status": "success"})

# Frontend
@app.route('/')
def index():
    return render_template('index.html')

if __name__ == '__main__':
    app.run(debug=True)
