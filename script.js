// ==========================================
// STATE MANAGEMENT (React Readiness Approach)
// ==========================================
const state = {
    products: [],
    filteredProducts: [],
    cartCount: 0,
    filters: {
        search: '',
        category: 'all',
        sort: 'default'
    }
};

// ==========================================
// DOM ELEMENTS
// ==========================================
const elements = {
    grid: document.getElementById('product-grid'),
    searchInput: document.getElementById('search-input'),
    categoryFilter: document.getElementById('category-filter'),
    sortFilter: document.getElementById('sort-filter'),
    cartCountDisplay: document.getElementById('cart-count'),
    loader: document.getElementById('loader'),
    errorMessage: document.getElementById('error-message'),
    
    // Modal Elements
    modal: new bootstrap.Modal(document.getElementById('productModal')),
    modalTitle: document.getElementById('modal-title'),
    modalImage: document.getElementById('modal-image'),
    modalPrice: document.getElementById('modal-price'),
    modalCategory: document.getElementById('modal-category'),
    modalRating: document.getElementById('modal-rating'),
    modalDesc: document.getElementById('modal-description')
};

// ==========================================
// API & DATA FETCHING
// ==========================================
async function fetchProducts() {
    toggleUI(elements.loader, true);
    toggleUI(elements.errorMessage, false);
    
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        if (!response.ok) throw new Error('Network response was not ok');
        
        const data = await response.json();
        
        // Update State
        state.products = data;
        state.filteredProducts = [...data];
        
        // Render Initial Data
        extractAndRenderCategories(data);
        renderProducts(state.filteredProducts);
        
    } catch (error) {
        console.error("API Error:", error);
        toggleUI(elements.errorMessage, true);
    } finally {
        toggleUI(elements.loader, false);
    }
}

// ==========================================
// UI RENDERING FUNCTIONS
// ==========================================
function renderProducts(productsToRender) {
    elements.grid.innerHTML = '';

    if (productsToRender.length === 0) {
        elements.grid.innerHTML = '<div class="col-12 text-center text-muted mt-4"><h4>No products found.</h4></div>';
        return;
    }

    const html = productsToRender.map(product => `
        <div class="col-12 col-sm-6 col-md-4 col-lg-3">
            <div class="card h-100 shadow-sm product-card">
                <div class="card-img-container">
                    <img src="${product.image}" alt="${product.title}">
                </div>
                <div class="card-body d-flex flex-column">
                    <p class="text-muted small mb-1 text-uppercase">${product.category}</p>
                    <h6 class="card-title text-truncate mb-2" title="${product.title}">${product.title}</h6>
                    <h5 class="text-primary fw-bold mt-auto mb-3">$${product.price.toFixed(2)}</h5>
                    <div class="d-flex justify-content-between">
                        <button class="btn btn-sm btn-outline-secondary w-50 me-1" onclick="viewDetails(${product.id})">Details</button>
                        <button class="btn btn-sm btn-primary w-50 ms-1" onclick="addToCart()">Add to Cart</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    elements.grid.innerHTML = html;
}

function extractAndRenderCategories(products) {
    // Extract unique categories using Set
    const uniqueCategories = [...new Set(products.map(p => p.category))];
    
    uniqueCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        elements.categoryFilter.appendChild(option);
    });
}

function toggleUI(element, show) {
    if (show) {
        element.classList.remove('d-none');
    } else {
        element.classList.add('d-none');
    }
}

// ==========================================
// EVENT LISTENERS & LOGIC
// ==========================================

// 1. Search Functionality
elements.searchInput.addEventListener('input', (e) => {
    state.filters.search = e.target.value.toLowerCase();
    applyFilters();
});

// 2. Category Filter
elements.categoryFilter.addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    applyFilters();
});

// 3. Sorting
elements.sortFilter.addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    applyFilters();
});

// Main Filter Logic Function
function applyFilters() {
    let result = [...state.products];

    // Apply Search
    if (state.filters.search) {
        result = result.filter(p => p.title.toLowerCase().includes(state.filters.search));
    }

    // Apply Category
    if (state.filters.category !== 'all') {
        result = result.filter(p => p.category === state.filters.category);
    }

    // Apply Sorting
    if (state.filters.sort === 'low-to-high') {
        result.sort((a, b) => a.price - b.price);
    } else if (state.filters.sort === 'high-to-low') {
        result.sort((a, b) => b.price - a.price);
    }

    // Update state and re-render
    state.filteredProducts = result;
    renderProducts(state.filteredProducts);
}

// ==========================================
// INTERACTIVE FEATURES
// ==========================================

// Add to Cart
window.addToCart = function() {
    state.cartCount++;
    elements.cartCountDisplay.textContent = state.cartCount;
    // Optional UI flair
    elements.cartCountDisplay.classList.add('bg-danger', 'text-white');
    setTimeout(() => elements.cartCountDisplay.classList.remove('bg-danger', 'text-white'), 200);
}

// View Details Modal
window.viewDetails = function(productId) {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    elements.modalTitle.textContent = product.title;
    elements.modalImage.src = product.image;
    elements.modalPrice.textContent = `$${product.price.toFixed(2)}`;
    elements.modalCategory.textContent = product.category;
    elements.modalRating.innerHTML = `⭐ ${product.rating.rate} <span class="text-muted small">(${product.rating.count} reviews)</span>`;
    elements.modalDesc.textContent = product.description;

    elements.modal.show();
}

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', fetchProducts);