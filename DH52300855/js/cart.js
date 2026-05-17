let cart = JSON.parse(localStorage.getItem('foodStoreCart')) || [];

// --- HÀM HỖ TRỢ ---

// Hàm lưu giỏ hàng vào Local Storage và cập nhật số lượng
function saveCart() {
    localStorage.setItem('foodStoreCart', JSON.stringify(cart));
    updateCartCount();
    
    // BỔ SUNG: Cập nhật hiển thị nút Thanh toán động trên trang chủ/giỏ hàng khác
    if (typeof checkAndDisplayCheckoutButton === 'function') {
        checkAndDisplayCheckoutButton();
    }
}

// Hàm cập nhật số lượng giỏ hàng trên header
function updateCartCount() {
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        // Sử dụng reduce để tính tổng số lượng
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCountElement.textContent = totalItems;
    }
}

// Hàm TẠO VÀ HIỂN THỊ NÚT THANH TOÁN ĐỘNG (BỔ SUNG)
window.checkAndDisplayCheckoutButton = function() {
    const dynamicCtaArea = document.getElementById('dynamic-cta-area');
    if (!dynamicCtaArea) return;

    let htmlContent = '';
    
    // Lấy giỏ hàng (đã được cập nhật từ biến cart toàn cục)
    const currentCart = JSON.parse(localStorage.getItem('foodStoreCart') || '[]');
    const cartItemCount = currentCart.reduce((total, item) => total + item.quantity, 0);

    if (cartItemCount > 0) {
        // GIỎ HÀNG CÓ SẢN PHẨM: Hiển thị nút Thanh toán
        htmlContent = `
            <a href="cart.html" class="cta-button" style="background-color: #f44336; margin-right: 15px;">
                🛒 Xem Giỏ Hàng (${cartItemCount} món)
            </a>
            <a href="checkout.html" class="cta-button" style="background-color: #4CAF50;">
                💰 Tiến Hành Thanh Toán Ngay
            </a>
        `;
    } else {
        // GIỎ HÀNG RỖNG: Hiển thị nút khuyến khích mua hàng
        htmlContent = `
            <a href="products.html" class="cta-button">
                👉 Khám Phá Sản Phẩm Ngay!
            </a>
        `;
    }

    dynamicCtaArea.innerHTML = htmlContent;
};


// --- LOGIC GIỎ HÀNG CƠ BẢN (GIỮ NGUYÊN) ---

// Hàm Thêm sản phẩm vào giỏ hàng
function addToCart(productId) {
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        // Yêu cầu hàm getProductById(productId) phải có trong products.js
        if (typeof getProductById === 'function') {
            const product = getProductById(productId); 
            if (product) {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    quantity: 1,
                    image: product.image
                });
            }
        }
    }

    saveCart();
    showToast('Đã thêm vào giỏ hàng thành công!', 'success');
    // Cập nhật giỏ hàng nếu đang ở trang cart.html
    if (document.getElementById('cart-items')) {
        displayCartItems();
    }
}

// Hàm Xóa sản phẩm khỏi giỏ hàng
function removeFromCart(productId) {
    if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) {
        // BƯỚC 1: Xóa dữ liệu trong mảng (Data)
        // Lưu ý: Dùng String() để đảm bảo so sánh đúng ID kể cả khi một cái là số, một cái là chuỗi
        cart = cart.filter(item => String(item.id) !== String(productId));

        // BƯỚC 2: Lưu lại vào bộ nhớ (Storage)
        localStorage.setItem('foodStoreCart', JSON.stringify(cart));

        // BƯỚC 3: Gọi hàm hiển thị ngay lập tức (UI)
        // Vì hàm này nằm cùng file nên bạn gọi trực tiếp được luôn
        displayCartItems(); 

        // Thông báo cho người dùng
        showToast('Đã xóa sản phẩm khỏi giỏ hàng', 'info');
        
        // Cập nhật số lượng trên icon giỏ hàng (nếu có hàm này)
        if (typeof updateCartIcon === 'function') updateCartIcon();
    }
}

// Hàm Cập nhật số lượng sản phẩm
function updateQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = parseInt(newQuantity);
        if (item.quantity <= 0) {
            removeFromCart(productId); 
            return;
        }
    }
    saveCart();
    showToast('Đã cập nhật số lượng!', 'success');
    // Tự động gọi displayCartItems chỉ khi ở trang giỏ hàng
    if (document.getElementById('cart-items')) {
        displayCartItems();
    }
}

// --- LOGIC HIỂN THỊ TRANG GIỎ HÀNG (cart.html) (GIỮ NGUYÊN) ---

// Hàm Hiển thị các mặt hàng trong giỏ hàng (Chỉ chạy trên cart.html)
// Hàm Hiển thị các mặt hàng trong giỏ hàng (Chỉ chạy trên cart.html)
function displayCartItems() {
    const cartItemsEl = document.getElementById('cart-items');
    const cartTotalEl = document.getElementById('cart-total');

    if (!cartItemsEl || !cartTotalEl) return; 

    // BƯỚC QUAN TRỌNG: Xóa sạch danh sách cũ trước khi vẽ lại
    cartItemsEl.innerHTML = '';
    let total = 0; 

    if (cart.length === 0) {
        cartItemsEl.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <p>Giỏ hàng của bạn đang trống.</p>
                <a href="index.html" class="btn-buy">Tiếp tục mua sắm</a>
            </div>`;
        cartTotalEl.textContent = '0 VNĐ';
        return;
    }

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const itemEl = document.createElement('div');
        itemEl.classList.add('cart-item');
        itemEl.innerHTML = `
            <div class="item-info">
                <img src="images/${item.image}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover; margin-right: 10px;">
                <span>${item.name}</span>
            </div>
            <div class="item-quantity">
                <input type="number" value="${item.quantity}" min="1" data-id="${item.id}">
            </div>
            <div class="item-price">
                ${(item.price).toLocaleString('vi-VN')} VNĐ
            </div>
            <div class="item-subtotal">
                <strong>${(itemTotal).toLocaleString('vi-VN')} VNĐ</strong>
            </div>
            <button class="remove-item" data-id="${item.id}">Xóa</button>
        `;
        cartItemsEl.appendChild(itemEl);
    });

    cartTotalEl.textContent = total.toLocaleString('vi-VN') + ' VNĐ';

    // --- GẮN SỰ KIỆN SAU KHI ĐÃ VẼ XONG ---

    // Sự kiện Xóa
    cartItemsEl.querySelectorAll('.remove-item').forEach(button => {
        button.onclick = (e) => {
            // Ép kiểu productId về String để đồng nhất với dữ liệu lưu trong mảng
            const productId = e.target.getAttribute('data-id');
            removeFromCart(productId);
        };
    });

    // Sự kiện thay đổi số lượng
    cartItemsEl.querySelectorAll('input[type="number"]').forEach(input => {
        input.onchange = (e) => {
            const productId = e.target.getAttribute('data-id');
            const newQuantity = parseInt(e.target.value);
            if (newQuantity > 0) {
                updateQuantity(productId, newQuantity);
            }
        };
    });
}



// --- LOGIC THANH TOÁN VÀ XÓA TOÀN BỘ (CHUYỂN HƯỚNG SAI) ---

// Hàm Xử lý Thanh toán (Hàm này CHỈ NÊN CHẠY TRÊN cart.html VÀ checkout.html)
function handleCheckout() {
    if (cart.length === 0) {
        showToast('Giỏ hàng trống. Vui lòng thêm sản phẩm để thanh toán!', 'error');
        return;
    }
    
    // Lấy tổng tiền cuối cùng hiển thị trên DOM
    const finalTotal = document.getElementById('cart-total') ? document.getElementById('cart-total').textContent : 'Tổng cộng';
    
    // QUAN TRỌNG: CHUYỂN HƯỚNG TỪ cart.html SANG checkout.html
    // Nếu bạn muốn hàm này CHUYỂN NGƯỜI DÙNG SANG TRANG ĐẶT HÀNG, bạn cần thay đổi logic:
    
    if (document.getElementById('cart-items')) {
        // Nếu đang ở trang giỏ hàng (cart.html), chuyển hướng sang trang thanh toán
        window.location.href = 'checkout.html';
        return;
    } 
    
    // Nếu đang ở trang checkout.html, thì mới xử lý thanh toán thực tế (lưu đơn hàng, xóa giỏ hàng)
    // PHẦN LOGIC NÀY NÊN NẰM TRONG checkout.js
    
    // Tạm thời, giữ nguyên phần thanh toán ảo để code hoạt động
    if (confirm(`Xác nhận thanh toán ${finalTotal}?`)) {
        showToast(`Thanh toán thành công! Tổng tiền: ${finalTotal}. Cảm ơn bạn đã mua hàng!`, 'success');
        cart = []; 
        saveCart();
        displayCartItems();
        // Chuyển hướng về trang chủ sau khi thanh toán thành công
        window.location.href = 'index.html'; 
    }
}


// Hàm Xóa toàn bộ Giỏ hàng (GIỮ NGUYÊN)
function handleClearCart() {
    if (confirm('Bạn có chắc chắn muốn xóa tất cả sản phẩm khỏi giỏ hàng?')) {
        cart = [];
        saveCart();
        displayCartItems();
    }
}

// --- GẮN SỰ KIỆN KHỞI TẠO ---

// Gắn sự kiện khi DOM được tải
document.addEventListener('DOMContentLoaded', () => {
    // 1. Cập nhật số lượng giỏ hàng trên tất cả các trang
    updateCartCount();
    
    // 2. Cập nhật nút CTA trên trang chủ (index.html)
    if (document.getElementById('dynamic-cta-area')) {
        checkAndDisplayCheckoutButton(); 
    }

    // 3. Logic dành riêng cho trang Giỏ Hàng
    if (document.getElementById('cart-items')) {
        displayCartItems();

        const checkoutBtn = document.getElementById('checkout-button');
        const clearCartBtn = document.getElementById('clear-cart-button');

        // Gắn sự kiện cho các nút Thanh Toán và Xóa toàn bộ
        if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckout);
        if (clearCartBtn) clearCartBtn.addEventListener('click', handleClearCart);
    }
});