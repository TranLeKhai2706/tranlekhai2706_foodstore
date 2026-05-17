const initialProducts = [
    // --- DANH MỤC 1: RAU CỦ QUẢ ---
    { id: 1, name: "Táo Mỹ Fresco", price: 50000, image: "products/apple.jpg", description: "Táo giòn, ngọt, nhập khẩu từ Mỹ.", category: "Rau_Củ_Quả" },
    { id: 2, name: "Cà Chua Đà Lạt", price: 20000, image: "products/tomato.jpg", description: "Cà chua tươi, sạch, trồng tại Đà Lạt.", category: "Rau_Củ_Quả" },
    { id: 3, name: "Khoai Tây Organic", price: 35000, image: "products/potato.jpg", description: "Khoai tây hữu cơ, thích hợp làm món chiên.", category: "Rau_Củ_Quả" },
    { id: 4, name: "Bông Cải Xanh", price: 42000, image: "products/broccoli.jpg", description: "Bông cải giàu vitamin, tươi xanh.", category: "Rau_Củ_Quả" },
    { id: 5, name: "Chuối Ngự", price: 25000, image: "products/banana.jpg", description: "Chuối ngọt tự nhiên, chín cây.", category: "Rau_Củ_Quả" },

    // --- DANH MỤC 2: THỊT VÀ HẢI SẢN ---
    { id: 6, name: "Thịt Bò Úc", price: 250000, image: "products/beef.jpg", description: "Thịt bò tươi ngon, chất lượng cao.", category: "Thịt_HảiSản" },
    { id: 7, name: "Thịt Gà Ta", price: 95000, image: "products/chicken.jpg", description: "Thịt gà tươi, chắc thịt.", category: "Thịt_HảiSản" },
    { id: 8, name: "Tôm Sú Tươi", price: 350000, image: "products/shrimp.jpg", description: "Tôm sú loại lớn, đánh bắt trong ngày.", category: "Thịt_HảiSản" },
    { id: 9, name: "Cá Hồi Na Uy", price: 450000, image: "products/salmon.jpg", description: "Phi lê cá hồi tươi, giàu Omega 3.", category: "Thịt_HảiSản" },
    
    // --- DANH MỤC 3: TRỨNG VÀ SỮA ---
    { id: 10, name: "Trứng Gà Omega 3", price: 45000, image: "products/eggs.jpg", description: "Vỉ 10 quả trứng gà giàu Omega 3.", category: "Trứng_Sữa" },
    { id: 11, name: "Sữa Tươi Không Đường", price: 32000, image: "products/milk.jpg", description: "Hộp 1 lít sữa tươi tiệt trùng 100%.", category: "Trứng_Sữa" },
    { id: 12, name: "Phô Mai Mozzarella", price: 85000, image: "products/cheese.jpg", description: "Phô Mai tan chảy, nhập khẩu Ý.", category: "Trứng_Sữa" },
    
    // --- DANH MỤC 4: NGŨ CỐC VÀ BÁNH KẸO ---
    { id: 13, name: "Bánh Mì Lúa Mạch", price: 35000, image: "products/bread.jpg", description: "Bánh mì tươi, giàu chất xơ.", category: "Ngũ_Cốc_Bánh_Kẹo" },
    { id: 14, name: "Gạo Jasmine", price: 150000, image: "products/rice.jpg", description: "Bao 5kg gạo thơm dẻo, trắng hạt.", category: "Ngũ_Cốc_Bánh_Kẹo" },
    { id: 15, name: "Yến Mạch Cán Dẹt", price: 60000, image: "products/oats.jpg", description: "Yến mạch ăn liền, tốt cho sức khỏe.", category: "Ngũ_Cốc_Bánh_Kẹo" },
    { id: 16, name: "Bánh Quy Bơ", price: 48000, image: "products/biscuit.jpg", description: "Bánh quy giòn tan, vị bơ thơm.", category: "Ngũ_Cốc_Bánh_Kẹo" },

    // --- DANH MỤC 5: GIA VỊ VÀ ĐỒ HỘP ---
    { id: 17, name: "Nước Mắm Truyền Thống", price: 120000, image: "products/fish_sauce.jpg", description: "Nước mắm cốt cá cơm nguyên chất.", category: "Gia_Vị_Đồ_Hộp" },
    { id: 18, name: "Dầu Ăn Hướng Dương", price: 55000, image: "products/oil.jpg", description: "Dầu ăn tinh luyện, không cholesterol.", category: "Gia_Vị_Đồ_Hộp" },
    { id: 19, name: "Muối Biển Tinh Khiết", price: 15000, image: "products/salt.jpg", description: "Muối biển tự nhiên, sạch và an toàn.", category: "Gia_Vị_Đồ_Hộp" },
    { id: 20, name: "Cá Hộp Sốt Cà", price: 30000, image: "products/canned_fish.jpg", description: "Cá sardine đóng hộp tiện lợi.", category: "Gia_Vị_Đồ_Hộp" }
];

// Khai báo mảng sản phẩm toàn cục để Admin và hiển thị có thể truy cập
let products = []; 
const PRODUCT_STORAGE_KEY = 'foodStoreProducts'; // Key chính thức


// LOGIC LOCAL STORAGE & HÀM TOÀN CỤC

/**
 * Tải dữ liệu sản phẩm. Ưu tiên dữ liệu đã lưu (foodStoreProducts) 
 * nếu tồn tại và hợp lệ. Nếu không, sử dụng dữ liệu gốc.
 */
function loadProductsFromLocalStorage() {
    // Ưu tiên key chính thức. Nếu không có, kiểm tra key cũ (admin_products) để tương thích.
    const savedProducts = localStorage.getItem(PRODUCT_STORAGE_KEY) || localStorage.getItem('admin_products');
    
    if (savedProducts) {
        try {
            products = JSON.parse(savedProducts);
            
            // Xử lý trường hợp mảng rỗng (Admin đã xóa hết)
            if (!Array.isArray(products) || products.length === 0) {
                products = initialProducts;
                saveProductsToLocalStorage(); 
            }
        } catch (e) {
            console.error('Lỗi khi phân tích dữ liệu sản phẩm. Tải lại dữ liệu gốc.', e);
            products = initialProducts;
            saveProductsToLocalStorage(); 
        }
    } else {
        // Lần đầu tiên chạy: Dùng dữ liệu gốc và lưu vào Local Storage
        products = initialProducts;
        saveProductsToLocalStorage();
    }
}

// Hàm lưu sản phẩm vào Local Storage (Toàn cục để Admin có thể gọi)
window.saveProductsToLocalStorage = () => {
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(products));
    console.log('Đã lưu sản phẩm mới vào Local Storage.');
};

// Hàm tìm sản phẩm theo ID (Toàn cục dành cho cart.js, admin.js)
window.getProductById = (id) => {
    // Dùng mảng 'products' đã được cập nhật từ Local Storage
    return products.find(p => p.id === id); 
};



// HÀM HIỂN THỊ VÀ TIỆN ÍCH

// Hàm tiện ích: Tạo chuỗi HTML cho một sản phẩm (giúp code gọn hơn)
function createProductHtml(product) {
    // Đảm bảo đường dẫn ảnh khớp với cấu trúc thư mục giả định
    return `
        <img src="images/${product.image}" alt="${product.name}"> 
        <h4>${product.name}</h4>
        <p class="price">${(product.price).toLocaleString('vi-VN')} VNĐ</p>
        <p class="description">${product.description}</p>
        <button class="add-to-cart" data-id="${product.id}">Thêm vào Giỏ</button>
    `;
}

// CHỨC NĂNG 1: HIỂN THỊ SẢN PHẨM NỔI BẬT (index.html)
function displayFeaturedProducts() {
    const featuredGrid = document.getElementById('featured-product-grid');
    if (!featuredGrid) return; 

    // Lấy 4 sản phẩm đầu tiên làm nổi bật
    const featuredItems = products.slice(0, 4); 
    featuredGrid.innerHTML = ''; 

    featuredItems.forEach(product => {
        const productEl = document.createElement('div');
        productEl.classList.add('product-item');
        productEl.innerHTML = createProductHtml(product); 
        featuredGrid.appendChild(productEl);

        // Gắn sự kiện Thêm vào Giỏ hàng cho Trang Chủ
        productEl.querySelector('.add-to-cart').addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            
            // Kiểm tra và gọi hàm addToCart (từ cart.js)
            if (typeof addToCart === 'function') { 
                addToCart(productId); 
                // Cập nhật hiển thị giỏ hàng sau khi thêm
                if (typeof updateCartDisplay === 'function') {
                    updateCartDisplay();
                }
            } else {
                 showToast('Hệ thống giỏ hàng đang bận hoặc chưa sẵn sàng. Vui lòng tải lại trang!', 'error');
            }
        });
    });
};


// CHỨC NĂNG 2: HIỂN THỊ TẤT CẢ SẢN PHẨM VÀ LỌC (products.html)
function displayProducts(filterCategory = 'all') {
    const productList = document.getElementById('product-list');
    if (!productList) return;

    // Lọc sản phẩm
    const filteredProducts = products.filter(product => {
        return filterCategory === 'all' || product.category === filterCategory;
    });

    const categoryTitle = filterCategory === 'all' ? 'Tất Cả Sản Phẩm' : filterCategory.replace(/_/g, ' ');
    productList.innerHTML = `<h2>Danh Sách Sản Phẩm (${categoryTitle})</h2><div class="product-grid"></div>`;
    const productGrid = productList.querySelector('.product-grid');

    if (filteredProducts.length === 0) {
        productGrid.innerHTML = '<p>Không tìm thấy sản phẩm trong danh mục này.</p>';
        return;
    }

    // Hiển thị từng sản phẩm đã lọc
    filteredProducts.forEach(product => {
        const productEl = document.createElement('div');
        productEl.classList.add('product-item');
        productEl.innerHTML = createProductHtml(product); 
        productGrid.appendChild(productEl);

        productEl.querySelector('.add-to-cart').addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            
            // Kiểm tra và gọi hàm addToCart (từ cart.js)
            if (typeof addToCart === 'function') { 
                addToCart(productId); 
                // Cập nhật hiển thị giỏ hàng sau khi thêm
                 if (typeof updateCartDisplay === 'function') {
                    updateCartDisplay();
                }
            } else {
                 alert('Lỗi: Hàm giỏ hàng chưa được tải. Vui lòng kiểm tra liên kết cart.js.');
            }
        });
    });
}



// LOGIC KHỞI TẠO CHUNG VÀ XỬ LÝ SỰ KIỆN

// BƯỚC 1: Tải dữ liệu sản phẩm từ Local Storage ngay khi script chạy
loadProductsFromLocalStorage();

document.addEventListener('DOMContentLoaded', () => {
    const filterElement = document.getElementById('category-filter');
    
    // 1. Khởi chạy logic cho products.html (có bộ lọc)
    if (filterElement) {
        displayProducts('all'); // Hiển thị tất cả sản phẩm ban đầu

        filterElement.addEventListener('change', (e) => {
            const selectedCategory = e.target.value;
            displayProducts(selectedCategory); // Lọc khi thay đổi
        });
    } 
    
    // 2. Khởi chạy logic cho index.html (có khu vực sản phẩm nổi bật)
    if (document.getElementById('featured-product-grid')) {
        displayFeaturedProducts();
    }
    
    // 3. Khởi chạy logic dự phòng (chỉ hiển thị products.html nếu không có bộ lọc)
    else if (document.getElementById('product-list')) {
        displayProducts('all');
    }
});


/**
 * Hàm hiển thị thông báo Toast
 * @param {string} message - Nội dung thông báo
 * @param {string} type - Loại thông báo: 'success', 'error', 'info'
 */
window.showToast = function(message, type = 'success') {
    // 1. Kiểm tra xem container đã tồn tại chưa, nếu chưa thì tạo mới
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    // 2. Tạo phần tử toast mới
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Thêm icon tùy theo loại (tùy chọn)
    const icon = type === 'success' ? '✅' : (type === 'error' ? '❌' : 'ℹ️');
    
    toast.innerHTML = `
        <span>${icon} ${message}</span>
    `;

    // 3. Thêm vào container
    container.appendChild(toast);

    // 4. Tự động xóa sau 3 giây
    setTimeout(() => {
        toast.remove();
    }, 3000);
};