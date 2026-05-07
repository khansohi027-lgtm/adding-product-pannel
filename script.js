document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('productForm');
    const productNameInput = document.getElementById('productName');
    const productPriceInput = document.getElementById('productPrice');
    const productAboutInput = document.getElementById('productAbout');
    const productGrid = document.getElementById('productGrid');
    const productCountSpan = document.getElementById('productCount');
    const emptyState = document.getElementById('emptyState');
    const submitBtn = form.querySelector('button[type="submit"]');

    // Load products from localStorage or initialize empty array
    let products = JSON.parse(localStorage.getItem('products')) || [];
    let editingId = null;

    // Initialize UI
    renderProducts();

    // Form Submit Event
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = productNameInput.value.trim();
        const price = parseFloat(productPriceInput.value).toFixed(2);
        const about = productAboutInput.value.trim();

        if (name && price && about) {
            if (editingId) {
                // Update existing product
                products = products.map(p => p.id === editingId ? { ...p, name, price, about } : p);
                editingId = null;
                submitBtn.textContent = 'Add Product';
                submitBtn.classList.remove('btn-update');
            } else {
                // Create new product
                const newProduct = {
                    id: Date.now().toString(),
                    name,
                    price,
                    about
                };
                products.push(newProduct);
            }

            saveToLocalStorage();
            renderProducts();
            
            // Clear form
            form.reset();
            productNameInput.focus();
        }
    });

    // Render Products to DOM
    function renderProducts() {
        productGrid.innerHTML = '';
        
        if (products.length === 0) {
            emptyState.style.display = 'flex';
            productGrid.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            productGrid.style.display = 'grid';
            
            products.forEach(product => {
                const card = document.createElement('div');
                card.className = 'product-card';
                card.innerHTML = `
                    <div class="card-header">
                        <div class="card-title">${escapeHTML(product.name)}</div>
                        <div class="card-price">$${product.price}</div>
                    </div>
                    <div class="card-desc">${escapeHTML(product.about).replace(/\n/g, '<br>')}</div>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="editProduct('${product.id}')" title="Edit Product">
                            <i data-lucide="edit-3"></i>
                        </button>
                        <button class="btn-delete" onclick="deleteProduct('${product.id}')" title="Delete Product">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                `;
                productGrid.appendChild(card);
            });
            // Re-initialize Lucide icons
            lucide.createIcons();
        }
        
        updateCount();
    }

    // Edit Product
    window.editProduct = (id) => {
        const product = products.find(p => p.id === id);
        if (product) {
            editingId = id;
            productNameInput.value = product.name;
            productPriceInput.value = product.price;
            productAboutInput.value = product.about;
            
            submitBtn.textContent = 'Update Product';
            submitBtn.classList.add('btn-update');
            
            productNameInput.focus();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    };

    // Delete Product
    window.deleteProduct = (id) => {
        if (confirm('Are you sure you want to delete this product?')) {
            products = products.filter(p => p.id !== id);
            if (editingId === id) {
                editingId = null;
                form.reset();
                submitBtn.textContent = 'Add Product';
                submitBtn.classList.remove('btn-update');
            }
            saveToLocalStorage();
            renderProducts();
        }
    };

    // Helper functions
    function saveToLocalStorage() {
        localStorage.setItem('products', JSON.stringify(products));
    }

    function updateCount() {
        productCountSpan.textContent = `${products.length} Product${products.length !== 1 ? 's' : ''}`;
    }

    // Escape HTML to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
