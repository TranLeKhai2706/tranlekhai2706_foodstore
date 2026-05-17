document.addEventListener('DOMContentLoaded', () => {
    // === 1. KHỞI TẠO CÁC PHẦN TỬ VÀ DỮ LIỆU ===
    const checkoutSummary = document.getElementById('cart-summary-items');
    const summarySubtotalEl = document.getElementById('summary-subtotal');
    const summaryShippingFeeEl = document.getElementById('summary-shipping-fee');
    const summaryTotalEl = document.getElementById('summary-total');
    const checkoutForm = document.getElementById('checkout-form');
    
    // Phí vận chuyển (Đồng bộ với HTML)
    const SHIPPING_FEE = 20000; // Đã đổi về 20000 VNĐ để khớp với HTML
    let subtotal = 0;
    
    // Tải giỏ hàng
    const cart = JSON.parse(localStorage.getItem('foodStoreCart') || '[]');

    // --- HÀM HỖ TRỢ ---
    
    // Hàm tính tổng tiền hàng
    function calculateSubtotal() {
        let total = 0;
        cart.forEach(item => {
            let itemPrice = 0;

            if (typeof getProductById === 'function') {
                const product = getProductById(item.id); 
                if (product) {
                    itemPrice = product.price;
                } else {
                    itemPrice = item.price || 0; 
                }
            } else {
                itemPrice = item.price || 0; 
            }
            
            total += itemPrice * item.quantity;
        });
        return total;
    }
    
    // --- 2. TẢI VÀ HIỂN THỊ TÓM TẮT GIỎ HÀNG ---
    function displayCheckoutSummary() {
        
        const placeOrderButton = document.getElementById('place-order-button');
        
        if (cart.length === 0) {
            // Cảnh báo và chuyển hướng nếu giỏ hàng trống
            alert('Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.');
            window.location.href = 'cart.html'; 
            if (placeOrderButton) placeOrderButton.disabled = true;
            return;
        }
        
        if (placeOrderButton) placeOrderButton.disabled = false;

        subtotal = calculateSubtotal();
        const finalTotal = subtotal + SHIPPING_FEE;
        
        let html = '<ul style="list-style: none; padding: 0;">';
        
        cart.forEach(item => {
            let product;
            if (typeof getProductById === 'function') {
                 product = getProductById(item.id);
            }
            
            const productName = product ? product.name : item.name || 'Sản phẩm không rõ';
            const productPrice = product ? product.price : item.price || 0;
            const itemSubtotal = productPrice * item.quantity;

            html += `
                <li style="border-bottom: 1px dashed #eee; padding: 8px 0; font-size: 0.9em; display: flex; justify-content: space-between;">
                    <span>${productName} x ${item.quantity}</span>
                    <span style="font-weight: bold;">${itemSubtotal.toLocaleString('vi-VN')} VNĐ</span>
                </li>
            `;
        });

        html += '</ul>';
        if (checkoutSummary) checkoutSummary.innerHTML = html;

        // Hiển thị tổng kết
        if (summarySubtotalEl) summarySubtotalEl.textContent = subtotal.toLocaleString('vi-VN') + ' VNĐ';
        if (summaryShippingFeeEl) summaryShippingFeeEl.textContent = SHIPPING_FEE.toLocaleString('vi-VN') + ' VNĐ';
        if (summaryTotalEl) summaryTotalEl.textContent = finalTotal.toLocaleString('vi-VN') + ' VNĐ';

        // Lưu tổng tiền (chỉ giá trị số) vào localStorage
        localStorage.setItem('orderTotalAmount', finalTotal);
    }

    // --- 3. XỬ LÝ KHI ĐẶT HÀNG ---
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();

            if (cart.length === 0) {
                showToast('Giỏ hàng trống. Vui lòng thêm sản phẩm để thanh toán!', 'error');
                window.location.href = 'cart.html'; 
                return;
            }

            const finalTotalAmount = parseFloat(localStorage.getItem('orderTotalAmount'));
            
            // LẤY PHƯƠNG THỨC THANH TOÁN
            const paymentMethodEl = document.querySelector('input[name="payment-method-radio"]:checked');
            const paymentMethod = paymentMethodEl ? paymentMethodEl.value : 'COD';

            // Thu thập thông tin giao hàng (ĐÃ SỬA ID ĐỂ KHỚP VỚI checkout.html)
            const customerInfo = {
                name: document.getElementById('customer-name').value.trim(),    // ID ĐÃ SỬA
                phone: document.getElementById('customer-phone').value.trim(),  // ID ĐÃ SỬA
                email: document.getElementById('email').value.trim(),
                address: document.getElementById('customer-address').value.trim(),// ID ĐÃ SỬA
                notes: document.getElementById('notes').value.trim(),
            };
            
            // Kiểm tra validation
            if (!customerInfo.name || !customerInfo.phone || !customerInfo.address) {
                showToast('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ.', 'error');
                 return;
            }

            // Tạo đối tượng đơn hàng cuối cùng
            const newOrder = {
                id: Date.now(),
                date: new Date().toLocaleString('vi-VN'),
                customer: customerInfo,
                items: cart,
                subtotal: subtotal, 
                shippingFee: SHIPPING_FEE,
                total: finalTotalAmount,
                paymentMethod: paymentMethod, 
                status: 'Chờ xác nhận' // Trạng thái mặc định
            };

            // LƯU ĐƠN HÀNG VÀO LOCAL STORAGE (KEY: foodStoreOrders)
            let orders = JSON.parse(localStorage.getItem('foodStoreOrders') || '[]');
            orders.push(newOrder);
            localStorage.setItem('foodStoreOrders', JSON.stringify(orders));

            // Xóa giỏ hàng hiện tại sau khi đặt hàng thành công
            localStorage.removeItem('foodStoreCart');
            localStorage.removeItem('orderTotalAmount');
            
            // Cập nhật lại số lượng giỏ hàng trên header
            if (typeof updateCartCount === 'function') {
                updateCartCount(); 
            }

            // Thông báo và chuyển hướng
            const paymentMessage = paymentMethod === 'COD' 
                ? 'Đơn hàng sẽ được giao trong vài ngày tới.' 
                : 'Vui lòng chuyển khoản để đơn hàng được xử lý.';
                
            // 1. Tạo nội dung thông báo (ngắn gọn hơn để vừa với khung Toast)
            const successMsg = `Đặt hàng thành công! Mã đơn: ${newOrder.id}. Tổng: ${finalTotalAmount.toLocaleString('vi-VN')} VNĐ.`;
            // 2. Hiển thị Toast màu xanh (success)
            showToast(successMsg, 'success');
            // 3. (Tùy chọn) Hiện thêm một Toast thông tin về phương thức thanh toán
            setTimeout(() => {
                showToast(paymentMessage, 'info');
            }, 800);
            // 4. Chờ 3.5 giây để khách kịp lưu lại mã đơn hàng rồi mới chuyển về trang chủ
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 3500);
        });
    }

    // --- THỰC THI KHỞI TẠO ---
    displayCheckoutSummary();
    
    // Cập nhật lại số lượng giỏ hàng trên header
    if (typeof updateCartCount === 'function') {
        updateCartCount(); 
    }
});