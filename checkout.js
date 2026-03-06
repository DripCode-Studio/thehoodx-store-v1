// checkout.js

// Taxes Canada (Québec)
const GST = 0.05;
const QST = 0.09975;

// 1) Lire le panier sauvegardé
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// 2) Sélecteurs
const container = document.querySelector("#checkout-items");
const totalDisplay = document.querySelector("#checkout-total");
const taxesDisplay = document.querySelector("#taxes");
const finalTotalDisplay = document.querySelector("#final-total");
const shippingDisplay = document.querySelector("#shipping");
const promoButton = document.querySelector("#apply-promo");
const payButton = document.querySelector(".checkout-btn");

// 3) Variables
let promoPercent = 0;
let shipping = 10;

// Render initial
renderCheckout();


// ---------------- CALCUL DES TOTAUX ----------------

function computeTotals() {

let subtotal = cart.reduce((sum,item)=> sum + (Number(item.price) * item.qty),0);

// taxes
let gst = subtotal * GST;
let qst = subtotal * QST;

let taxes = gst + qst;

// livraison gratuite si >200$
shipping = subtotal > 200 ? 0 : 10;

// promo
let discount = subtotal * promoPercent;

let finalTotal = subtotal - discount + taxes + shipping;

return {subtotal, taxes, shipping, finalTotal};

}


// ---------------- AFFICHAGE ----------------

function renderCheckout() {

container.innerHTML = "";

if (!cart.length) {

container.innerHTML = `<p>Votre panier est vide.</p>`;

totalDisplay.textContent = "0$";
taxesDisplay.textContent = "0$";
shippingDisplay.textContent = "0$";
finalTotalDisplay.textContent = "0$";

return;

}

// produits
cart.forEach((item,index)=>{

const div = document.createElement("div");

div.className = "checkout-item";

const imgHTML = item.image
? `<img src="${item.image}" alt="${item.name}" width="80">`
: "";

div.innerHTML = `

${imgHTML}

<div class="checkout-item-info">
<h3>${item.name}</h3>
<p>
Taille : ${item.size}
</p>

<div class="qty-control">

<button class="qty-minus" data-index="${index}">−</button>

<span class="qty-number">${item.qty}</span>

<button class="qty-plus" data-index="${index}">+</button>

</div>
</div>

<span class="checkout-item-price">${item.price * item.qty}$</span>

<button class="remove-item" data-index="${index}">Supprimer</button>

`;

container.appendChild(div);

});

// totaux
const {subtotal,taxes,shipping,finalTotal} = computeTotals();

totalDisplay.textContent = subtotal.toFixed(2) + "$";
taxesDisplay.textContent = taxes.toFixed(2) + "$";
shippingDisplay.textContent = shipping.toFixed(2) + "$";
finalTotalDisplay.textContent = finalTotal.toFixed(2) + "$";


// bouton supprimer
document.querySelectorAll(".remove-item").forEach(btn => {
	
	// diminuer quantité
document.querySelectorAll(".qty-minus").forEach(btn=>{

btn.addEventListener("click",()=>{

const index = btn.dataset.index;

if(cart[index].qty > 1){

cart[index].qty -= 1;

}else{

cart.splice(index,1);

}

localStorage.setItem("cart",JSON.stringify(cart));

renderCheckout();

});

});


// augmenter quantité
document.querySelectorAll(".qty-plus").forEach(btn=>{

btn.addEventListener("click",()=>{

const index = btn.dataset.index;

cart[index].qty += 1;

localStorage.setItem("cart",JSON.stringify(cart));

renderCheckout();

});

});

btn.addEventListener("click",()=>{

const index = btn.dataset.index;

cart.splice(index,1);

localStorage.setItem("cart",JSON.stringify(cart));

renderCheckout();

});

});

}


// ---------------- PROMO ----------------

promoButton.addEventListener("click",()=>{

const code = document.querySelector("#promo-code").value.trim().toUpperCase();

if(code === "HOOD10"){

promoPercent = 0.10;

}else{

promoPercent = 0;

}

renderCheckout();

});


// ---------------- STRIPE ----------------

payButton.addEventListener("click", async () => {

if(!cart.length){

alert("Votre panier est vide.");
return;

}

try{

const response = await fetch("https://thehoodx-stripe-server-production.up.railway.app/create-checkout-session",{

method: "POST",

headers: {
"Content-Type": "application/json"
},

body: JSON.stringify({
items: cart
})

});

if(!response.ok){

throw new Error("Erreur serveur : " + response.status);

}

const data = await response.json();

if(data.url){

window.location.href = data.url;

}else{

alert("Stripe n'a pas retourné d'URL.");

}

}catch(error){

console.error("Stripe checkout error:", error);

alert("Erreur de connexion au serveur Stripe.");

}

});