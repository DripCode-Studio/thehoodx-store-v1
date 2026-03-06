const cartIcon = document.querySelector("#cart-icon");
const cartPanel = document.querySelector(".cart-floating");
const cartItemsContainer = document.querySelector(".cart-items");
const cartTotal = document.querySelector(".cart-total");
const cartCount = document.querySelector("#cart-count");

const sizeButtons = document.querySelectorAll(".size-btn");

let cart = JSON.parse(localStorage.getItem("cart")) || [];

renderCart();

sizeButtons.forEach(button => {

button.addEventListener("click", () => {

const productCard = button.closest(".product-card");

const name = productCard.dataset.name;
const price = parseFloat(productCard.dataset.price);
const size = button.textContent;
const image = productCard.querySelector("img").src;

const item = {
name,
price,
size,
image
};

const existingItem = cart.find(p => 
p.name === item.name && p.size === item.size
);

if(existingItem){

existingItem.qty += 1;

}else{

item.qty = 1;
cart.push(item);

}

saveCart();

animateToCart(productCard);   // animation Nike

renderCart();

cartPanel.classList.add("open");

});

});

function saveCart(){

localStorage.setItem("cart", JSON.stringify(cart));

}

function renderCart(){

cartItemsContainer.innerHTML = "";

let total = 0;

cart.forEach((item,index)=>{

const div = document.createElement("div");

div.classList.add("cart-item");

div.innerHTML = `

<img src="${item.image}" width="40">

<span>${item.name} (${item.size}) x${item.qty}</span>

<span>${item.price}$</span>

<button class="remove-item" data-index="${index}">✕</button>

`;

cartItemsContainer.appendChild(div);

total += item.price * item.qty;

});

cartTotal.textContent = total + "$";

cartCount.textContent = cart.length;

document.querySelectorAll(".remove-item").forEach(btn=>{

btn.addEventListener("click",()=>{

const index = btn.dataset.index;

cart.splice(index,1);

saveCart();

renderCart();

});

});

}

if(cartIcon){

cartIcon.addEventListener("click",()=>{

cartPanel.classList.toggle("open");

});

}


// ---------------- ANIMATION PRODUIT → PANIER ----------------

function animateToCart(product){

const img = product.querySelector("img");

const clone = img.cloneNode(true);

const rect = img.getBoundingClientRect();

clone.style.position = "fixed";
clone.style.top = rect.top + "px";
clone.style.left = rect.left + "px";
clone.style.width = rect.width + "px";
clone.style.transition = "all 0.7s cubic-bezier(.22,.68,0,.99)";
clone.style.zIndex = "3000";

document.body.appendChild(clone);

const cartRect = cartIcon.getBoundingClientRect();

setTimeout(()=>{

clone.style.top = cartRect.top + "px";
clone.style.left = cartRect.left + "px";
clone.style.width = "20px";
clone.style.opacity = "0.5";

},10);

setTimeout(()=>{

clone.remove();

// effet rebond panier
cartIcon.classList.add("cart-bounce");

setTimeout(()=>{
cartIcon.classList.remove("cart-bounce");
},300);

},700);

}


// ---------------- FLIP PRODUIT MOBILE ----------------

document.querySelectorAll(".product-card .product-media").forEach((media) => {

media.addEventListener("click", () => {

const card = media.closest(".product-card");

if(card){
card.classList.toggle("is-active");
}

});

});