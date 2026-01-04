const ordersDiv = document.getElementById("orders");

// Načíst objednávky
async function loadOrders() {
  const res = await fetch('/get_orders');
  const orders = await res.json();
  ordersDiv.innerHTML = '';
  orders.forEach(order => {
    const div = document.createElement('div');
    div.classList.add('order');
    div.innerHTML = `
      <strong>${order.zakaznik}</strong> - ${order.stav}<br>
      <button onclick="updateStatus(${order.id}, 'hotovo')">Hotovo</button>
      <button onclick="updateStatus(${order.id}, 'kurýr')">Kurýr</button>
      <button onclick="updateStatus(${order.id}, 'doruceno')">Doručeno</button>
      <a href="tel:${order.telefon}">Zavolat zákazníkovi</a>
    `;
    ordersDiv.appendChild(div);
  });
}

// Aktualizace stavu
async function updateStatus(id, stav) {
  await fetch('/update_order', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({id, stav})
  });
  loadOrders();
}

// Automatický refresh každých 5 sekund
setInterval(loadOrders, 5000);
loadOrders();
