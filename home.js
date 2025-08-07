document.addEventListener('DOMContentLoaded', () => {

    // Helper function to update cart item count in the header
    function updateCartCount() {
        const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
        const cartItemCountElement = document.getElementById('cart-item-count');
        if (cartItemCountElement) {
            cartItemCountElement.textContent = cartItems.length;
        }
    }

    // Helper function to add product to cart (LocalStorage)
    function addToCart(product) {
        let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
        const existingItem = cartItems.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cartItems.push({
                id: product.id,
                name: product.title,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        updateCartCount(); // Update the displayed count
    }

    // Helper function to render star ratings
    function renderStars(rating, reviewCount) {
        let starHtml = '';
        const fullStars = Math.round(rating); // Round to nearest whole number for display
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                starHtml += '★'; // Full star
            } else {
                starHtml += '☆'; // Empty star
            }
        }
        return starHtml; // Return only the stars
    }

    // Function for the home page (index.html)
    function initializeHomePage() {
        const productList = document.getElementById('product-list');
        if (!productList) return; // Exit if not on the home page

        fetch('https://fakestoreapi.com/products')
            .then(res => res.json())
            .then(products => {
                products.slice(0, 8).forEach(product => {
                    const originalPrice = (product.price * 1.3).toFixed(2);
                    const ratingStarsDisplay = '★'.repeat(Math.round(product.rating.rate)).padEnd(5, '☆');

                    const card = document.createElement('div');
                    card.className = "relative border rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition"; 
                    
                    card.innerHTML = `
                <div class="relative bg-gray-100 h-52 flex items-center justify-center">
                    <img src="${product.image}" alt="${product.title}" class="h-full object-contain p-4 cursor-pointer" data-product-id="${product.id}" />
                </div>
                <div class="p-4 text-center">
                    <h3 class="text-sm font-medium mb-1 truncate text-black cursor-pointer" data-product-id="${product.id}">${product.title}</h3>
                    <p class="text-xs text-gray-600 mb-2">${product.description.slice(0, 60)}...</p>
                    <div class="text-profumade-red font-bold text-lg">
                        $${product.price.toFixed(2)} 
                        <span class="text-gray-400 line-through text-sm ml-1">$${originalPrice}</span>
                    </div>
                    <div class="text-yellow-500 text-sm mt-1">
                        ${ratingStarsDisplay} 
                        <span class="text-profumade-text-gray text-xs">(${product.rating.count})</span>
                    </div>
                    <button class="add-to-cart-btn mt-4 bg-profumade-red text-white px-6 py-2 rounded-md hover:bg-red-700 transition-colors text-sm font-medium" data-product-id="${product.id}">
                        Add to Cart
                    </button>
                </div>
                `;
                    
                    // Event listener for product title/image to go to detail page
                    card.querySelector('img').addEventListener('click', (event) => {
                        // Changed product-detail.html to detail.html
                        window.location.href = `detail.html?id=${event.target.dataset.productId}`;
                    });
                    card.querySelector('h3').addEventListener('click', (event) => {
                        // Changed product-detail.html to detail.html
                        window.location.href = `detail.html?id=${event.target.dataset.productId}`;
                    });


                    // Event listener for "Add to Cart" button
                    const addToCartButton = card.querySelector('.add-to-cart-btn');
                    addToCartButton.addEventListener('click', () => {
                        addToCart(product); // Call the add to cart function
                    });

                    productList.appendChild(card);
                });
            })
            .catch(error => console.error('Error fetching products for home page:', error));
    }

    // Function for the product detail page (detail.html)
    function initializeProductDetailPage() { // Name of function stays the same for clarity
        const params = new URLSearchParams(window.location.search);
        const productId = params.get('id');

        if (!productId) {
            console.error("No product ID found in URL parameters.");
            return;
        }

        // Fetch main product details
        fetch(`https://fakestoreapi.com/products/${productId}`)
            .then(res => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then(productData => {
                if (productData) {
                    document.getElementById('product-detail-name').textContent = productData.title;
                    document.getElementById('breadcrumb-product-name').textContent = productData.title; // For breadcrumb
                    document.getElementById('product-detail-price').textContent = `$${productData.price.toFixed(2)}`;
                    document.getElementById('product-detail-description').textContent = productData.description;
                    
                    // Render stars and reviews
                    document.getElementById('product-detail-rating').innerHTML = renderStars(productData.rating.rate, productData.rating.count);
                    document.getElementById('product-detail-reviews').textContent = `(${productData.rating.count} Reviews)`; 
                    document.getElementById('product-detail-stock').textContent = 'In Stock'; 

                    // Set main product image
                    document.getElementById('main-product-image').src = productData.image;
                    document.getElementById('main-product-image').alt = productData.title;

                    // Render thumbnails (Fake Store API only has one image, so we'll simulate more)
                    const thumbnailGallery = document.getElementById('thumbnail-gallery');
                    thumbnailGallery.innerHTML = ''; 
                    const imagesToDisplay = [productData.image, productData.image, productData.image, productData.image]; 
                    imagesToDisplay.forEach(imageSrc => {
                        const img = document.createElement('img');
                        img.src = imageSrc;
                        img.alt = productData.title;
                        img.className = 'w-24 h-24 object-cover border border-profumade-gray rounded-md cursor-pointer hover:border-profumade-red transition-all';
                        img.onclick = () => document.getElementById('main-product-image').src = imageSrc;
                        thumbnailGallery.appendChild(img);
                    });

                    // Quantity controls
                    const quantityInput = document.getElementById('product-quantity-input');
                    document.getElementById('increment-quantity').addEventListener('click', () => {
                        quantityInput.value = parseInt(quantityInput.value) + 1;
                    });
                    document.getElementById('decrement-quantity').addEventListener('click', () => {
                        if (parseInt(quantityInput.value) > 1) {
                            quantityInput.value = parseInt(quantityInput.value) - 1;
                        }
                    });

                    // Add to Cart from product detail page
                    const addToCartButtonDetail = document.querySelector('.flex.items-center.gap-4.mb-8 button.bg-profumade-red'); 
                    if (addToCartButtonDetail) {
                        addToCartButtonDetail.textContent = "Add to Cart"; 
                        addToCartButtonDetail.addEventListener('click', () => {
                            const quantity = parseInt(quantityInput.value);
                            addToCart({ ...productData, quantity: quantity }); 
                        });
                    }

                    // Fetch and render related products
                    fetch('https://fakestoreapi.com/products')
                        .then(res => res.json())
                        .then(allProducts => {
                            const relatedProductsList = document.getElementById('related-products-list');
                            relatedProductsList.innerHTML = ''; 

                            const filteredProducts = allProducts.filter(p => p.id != productId && p.category === productData.category); 
                            
                            let relatedItems;
                            if (filteredProducts.length < 4) { 
                                const randomProducts = allProducts.filter(p => p.id != productId);
                                const shuffled = randomProducts.sort(() => 0.5 - Math.random());
                                relatedItems = shuffled.slice(0, 4);
                            } else {
                                const shuffled = filteredProducts.sort(() => 0.5 - Math.random());
                                relatedItems = shuffled.slice(0, 4);
                            }
                            renderRelatedItems(relatedItems, relatedProductsList);
                        })
                        .catch(error => console.error('Error fetching related products:', error));

                } else {
                    console.error("Product data not found for ID:", productId);
                }
            })
            .catch(error => {
                console.error("Error fetching product details:", error);
            });
    }

    function renderRelatedItems(items, container) {
        items.forEach(relatedProduct => {
            const relatedOriginalPrice = (relatedProduct.price * 1.3).toFixed(2);
            const relatedStars = '★'.repeat(Math.round(relatedProduct.rating.rate)).padEnd(5, '☆');

            const relatedCard = document.createElement('div');
            relatedCard.className = "border border-profumade-gray p-4 text-center cursor-pointer hover:shadow-md transition rounded-md";
            relatedCard.innerHTML = `
                <img src="${relatedProduct.image}" class="mx-auto h-32 object-contain mb-2" alt="${relatedProduct.title}" />
                <h4 class="mt-2 font-semibold text-black truncate">${relatedProduct.title}</h4>
                <div class="text-gray-400 line-through text-xs">$${relatedOriginalPrice}</div>
                <div class="text-lg font-bold text-profumade-red">$${relatedProduct.price.toFixed(2)}</div>
                <div class="text-yellow-500 text-sm mt-1">${relatedStars}
                    <span class="text-profumade-text-gray text-xs">(${relatedProduct.rating.count})</span>
                </div>
                <button class="add-to-cart-btn-related mt-4 bg-black text-white px-4 py-2 text-xs rounded-full hover:bg-gray-800 transition-colors" data-product-id="${relatedProduct.id}">Add to Cart</button>
            `;
            
            // Add click listener for the card to go to detail page
            relatedCard.addEventListener('click', (event) => {
                if (!event.target.classList.contains('add-to-cart-btn-related')) {
                    // Changed product-detail.html to detail.html
                    window.location.href = `detail.html?id=${relatedProduct.id}`;
                }
            });

            // Add click listener for the "Add to Cart" button specifically
            const addToCartBtn = relatedCard.querySelector('.add-to-cart-btn-related');
            addToCartBtn.addEventListener('click', () => {
                addToCart(relatedProduct);
            });

            container.appendChild(relatedCard);
        });
    }


    // Detect which page is being loaded
    // Changed product-detail.html to detail.html
    if (window.location.pathname.includes('detail.html')) {
        initializeProductDetailPage();
    } else {
        initializeHomePage();
    }

    // Initialize cart count when the page loads
    updateCartCount();
    function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("opacity-0");
  toast.classList.add("opacity-100");

  setTimeout(() => {
    toast.classList.remove("opacity-100");
    toast.classList.add("opacity-0");
  }, 2000);
}

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  document.getElementById("cart-count").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function addToCart(product) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const existing = cart.find(p => p.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
   alert(`Product berhasil dimasukkan ke Cart`);
  // Opsional: redirect ke cart.html jika diinginkan
  // window.location.href = "cart.html";
}

// Contoh render produk
document.addEventListener("DOMContentLoaded", () => {
  fetch("https://fakestoreapi.com/products/category/fragrance") // sesuaikan jika pakai endpoint lain
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("product-list");
      container.innerHTML = "";

      data.forEach(product => {
        const card = document.createElement("div");
        card.className = "border p-4 rounded shadow-sm flex flex-col items-center text-center";

        card.innerHTML = `
          <img src="${product.image}" class="h-32 object-contain mb-2" />
          <h3 class="font-semibold">${product.title}</h3>
          <p class="text-primary font-bold mb-2">$${product.price}</p>
          <button class="bg-primary text-white px-4 py-2 rounded hover:bg-red-600">+ Keranjang</button>
        `;

        card.querySelector("button").addEventListener("click", () => addToCart({
          id: product.id,
          name: product.title,
          price: product.price,
          image: product.image
        }));

        card.querySelector("button").addEventListener("click", () => Checkout({
          id: product.id,
          name: product.title,
          price: product.price,
          image: product.image
        }));

        container.appendChild(card);
      });

      updateCartCount();
    });
});

});