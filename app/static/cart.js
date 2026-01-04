document.addEventListener("DOMContentLoaded", () => {

  const cart = {};
  const cartItems = document.getElementById("cart-items");
  const totalEl = document.getElementById("total");

  const optionModal = document.getElementById("optionModal");
  const optionText = document.getElementById("optionText");
  const optionButtons = document.getElementById("optionButtons");

  const deleteModal = document.getElementById("deleteModal");
  const deleteText = document.getElementById("modal-text");
  const deleteYes = document.getElementById("modal-yes");
  const deleteNo = document.getElementById("modal-no");

  const clearCartBtn = document.getElementById("clear-cart");

  let currentProduct = null;
  let currentCategory = null;
  let basePrice = 0;
  let itemToDelete = null;

  

  /* ---------------- CART RENDER ---------------- */

  function renderCart() {
    cartItems.innerHTML = "";
    let total = 0;

    for (const name in cart) {
      const item = cart[name];
      total += item.price * item.qty;

      const div = document.createElement("div");
      div.className = "cart-item";

      const span = document.createElement("span");
      span.textContent = `${name} × ${item.qty} = ${item.price * item.qty} Kč`;

      const del = document.createElement("button");
      del.innerHTML = "🗑️";
      del.className = "remove";
      del.onclick = () => {
        itemToDelete = name;
        openDeleteModal(`Opravdu chcete odstranit "${name}" z košíku?`, () => deleteCartItem(name));
      };

      div.appendChild(span);
      div.appendChild(del);
      cartItems.appendChild(div);
    }

    totalEl.textContent = total;
  }

  /* ---------------- MODAL LOGIC ---------------- */

  function openOptionModal(text, options, callback) {
    optionText.textContent = text;
    optionButtons.innerHTML = "";

    options.forEach(opt => {
      const btn = document.createElement("button");
      btn.textContent = opt.label;
      btn.className = opt.price > 0 ? "accept" : "reject";
      btn.onclick = () => {
        optionModal.style.display = "none";
        callback(opt);
      };
      optionButtons.appendChild(btn);
    });

    optionModal.style.display = "flex";
  }

  /* ---------------- ADD PRODUCT ---------------- */

  function addProduct(productName, category, price) {
    let finalPrice = price;
    let additions = [];

    // BURGER → zeptat se na MENU
    if (category === "burger") {
      openOptionModal(
        "Chceš menu?",
        [
          { label: "Ano (menu)", value: "menu" },
          { label: "Ne, jen burger", value: null }
        ],
        (res) => {
          if (res.value === "menu") {
            addMenuFlow(productName, price + 65  );
          } else {
            addToCart(productName, price);
          }
        }
      );
      return;
    }

    // MENU → rovnou výběr
    if (category === "menu") {
      addMenuFlow(productName , price);
      return;
    }

    // PŘÍLOHY
    if (category === "side") {
      openOptionModal(
        "Chceš omáčku?",
        [
          { label: "Kečup (+15 Kč)", value: 0},
          { label: "BBQ (+15 Kč)", value: 0 },
          { label: "Bez omáčky", value: 0 }
        ],
        (res) => {
          addToCart(productName, price + res.value);
        }
      );
      return;
    }

    // NÁPOJ
    addToCart(productName, price);
  }

  /* ---------------- MENU FLOW ---------------- */

  function addMenuFlow(name, basePrice) {
    let total = basePrice;
    let details = [];

    openOptionModal(
      "Vyber nápoj",
      [
        { label: "Cola (+35 Kč)", value: 35 },
        { label: "7UP (+35 Kč)", value: 35 },
        { label: "Bez nápoje", value: 0 }
      ],
      (drink) => {
        total += drink.value;
        if (drink.value) details.push(drink.label);

        openOptionModal(
          "Vyberte si přílohu",
          [
            { label: "Hranolky", value: 0 },
            { label: "Cibulové kroužky (-10KČ)", value: -10 },
            { label: "Hranolky s cheddarem a slaninou (+90KČ)", value: 90 },
            { label: "Hranolky s cheddarem a jalapeños (+90KČ)", value: 90 },
            { label: "Bez přílohy", value: 0 }
          ],
          (side) => {
            total += side.value;
            if (side.value) details.push(side.label);

            openOptionModal(
              "Chcete omáčku navíc?",
              [
                { label: "M&K BACON (+45 Kč)", value: 45 },
                { label: "M&K BBQ (+45 Kč)", value: 45 },
                { label: "M&K CHEDDAR (+45 Kč)", value: 45 },
                { label: "M&K SPICY (+45 Kč)", value: 45 },
                { label: "Bez omáčky", value: 0 }
              ],
              (sauce) => {
                total += sauce.value;
                if (sauce.value) details.push(sauce.label);

                addToCart(`${name} (${details.join(", ")})`, total);
              }
            );
          }
        );
      }
    );
  }

  /* ---------------- ADD TO CART ---------------- */

  function addToCart(name, price) {
    if (!cart[name]) cart[name] = { price, qty: 0 };
    cart[name].qty++;
    renderCart();
  }

  /* ---------------- DELETE ITEM & MODAL ---------------- */

  let currentDeleteAction = null; // globální proměnná pro akci modalu

  function openDeleteModal(text, onConfirm) {
    deleteText.textContent = text;
    deleteModal.style.display = "flex";
    currentDeleteAction = onConfirm;
  }

  // tlačítko Ano
  deleteYes.onclick = () => {
    if (currentDeleteAction) currentDeleteAction();
    deleteModal.style.display = "none";
    currentDeleteAction = null;
  };

  // tlačítko Ne
  deleteNo.onclick = () => {
    deleteModal.style.display = "none";
    currentDeleteAction = null;
  };

  // mazání jednotlivé položky
  function deleteCartItem(name) {
    delete cart[name];
    renderCart();
  }

  // mazání celého košíku
  function clearCart() {
    for (let k in cart) delete cart[k];
    renderCart();
  }

  // při kliknutí na ikonku odstraň položku
  cartItems.addEventListener("click", (e) => {
    if (e.target.classList.contains("remove")) {
      const name = e.target.parentElement.querySelector("span").textContent.split(" × ")[0];
      openDeleteModal(`Opravdu chcete odstranit "${name}" z košíku?`, () => deleteCartItem(name));
    }
  });

  // tlačítko vymazat celý košík
  clearCartBtn?.addEventListener("click", () => {
    if (Object.keys(cart).length === 0) {
      alert("Košík je prázdný");
      return;
    }
    openDeleteModal("Opravdu chcete vymazat celý košík?", () => clearCart());
  });

  /* ---------------- PRODUCT BUTTONS ---------------- */

  document.querySelectorAll(".product").forEach(prod => {
    const btn = prod.querySelector(".add");
    btn.addEventListener("click", () => {
      const name = prod.dataset.name;
      const price = parseInt(prod.dataset.price);
      const category = prod.dataset.category;
      addProduct(name, category, price);
    });
  });

});


document.querySelectorAll('.read-more-btn').forEach(btn => {
  const moreText = btn.previousElementSibling; // span těsně před tlačítkem
  btn.addEventListener('click', () => {
    const isHidden = moreText.style.display === 'none' || moreText.style.display === '';
    moreText.style.display = isHidden ? 'inline' : 'none';
    btn.textContent = isHidden ? 'Zobrazit méně' : 'Zobrazit více';
  });
});

document.querySelectorAll(".modal p, .modal h3, .modal span").forEach(el => {
  el.style.color = "black";
});


function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  if (menu.style.display === 'flex') {
    menu.style.display = 'none';
  } else {
    menu.style.display = 'flex';
  }
}
