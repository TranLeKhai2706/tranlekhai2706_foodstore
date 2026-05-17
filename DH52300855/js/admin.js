document.addEventListener('DOMContentLoaded', () => {
    // LƯU Ý: Biến products CẦN được định nghĩa hoặc tải từ Local Storage.
    // Giả sử key lưu sản phẩm là 'admin_products'
    let products = JSON.parse(localStorage.getItem('admin_products') || '[]');
    
    // HÀM HỖ TRỢ VÀ TOÀN CỤC
    // Hàm định dạng tiền tệ
    const formatCurrency = (amount) => {
        if (typeof amount !== 'number') return '0 VNĐ';
        return amount.toLocaleString('vi-VN') + ' VNĐ';
    };
    
    // Hàm lưu sản phẩm vào Local Storage
    window.saveProductsToLocalStorage = () => {
        localStorage.setItem('foodStoreProducts', JSON.stringify(products));
    };

    // Hàm lấy sản phẩm theo ID
    window.getProductById = (id) => {
        return products.find(p => p.id === id);
    };

    // Hàm cập nhật số liệu thống kê chung
    function updateDashboardStats() {
        const orders = JSON.parse(localStorage.getItem('foodStoreOrders') || '[]');
        const currentCart = JSON.parse(localStorage.getItem('foodStoreCart') || '[]');
        const messages = JSON.parse(localStorage.getItem('adminMessages') || '[]');

        const totalProductsEl = document.getElementById('total-products');
        const totalOrdersEl = document.getElementById('total-orders');
        const totalMessagesEl = document.getElementById('total-messages');

        if (totalProductsEl) totalProductsEl.textContent = products.length;
        if (totalOrdersEl) totalOrdersEl.textContent = orders.length;
        if (totalMessagesEl) totalMessagesEl.textContent = messages.length;
        
        // Bổ sung: Hiển thị số lượng sản phẩm trong giỏ hàng đang hoạt động
        const totalItemsInCart = currentCart.reduce((sum, item) => sum + item.quantity, 0);
        const itemsInCurrentCartEl = document.getElementById('items-in-current-cart');
        if (itemsInCurrentCartEl) {
             itemsInCurrentCartEl.textContent = `${currentCart.length} loại (${totalItemsInCart} SP)`;
        }
    }

    //  1. KHỞI TẠO VÀ CHẠY CHƯƠNG TRÌNH 
    // (Thứ tự gọi được giữ nguyên)
    renderProductTable();
    setupProductForm();
    renderOrderHistory(); 
    renderCustomerMessages();
    setupClearDataButton(); 
    updateDashboardStats(); // Gọi lại sau khi render để đảm bảo số liệu chính xác


    // CRUD SẢN PHẨM: ĐỌC VÀ HIỂN THỊ (READ)
    function renderProductTable() {
        const tableBody = document.querySelector('#product-table tbody');
        if (!tableBody) return;

        tableBody.innerHTML = '';
        
        // Sắp xếp sản phẩm mới nhất lên đầu
        const sortedProducts = products.slice().sort((a, b) => b.id - a.id);

        sortedProducts.forEach(product => {
            const row = tableBody.insertRow();
            row.innerHTML = `
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td>${formatCurrency(product.price)}</td>
                <td>${product.category.replace(/_/g, ' ')}</td>
                <td class="action-buttons">
                    <button onclick="editProduct(${product.id})">Sửa</button>
                    <button onclick="deleteProduct(${product.id})" style="background-color: #f44336; color: white;">Xóa</button>
                </td>
            `;
        });
        // Cập nhật lại số lượng sản phẩm sau khi render
        updateDashboardStats(); 
    }


    // CRUD SẢN PHẨM: XÓA (DELETE)
    window.deleteProduct = (id) => {
        if (confirm(`Bạn có chắc chắn muốn xóa sản phẩm ID ${id} không?`)) {
            products = products.filter(p => p.id !== id);
            
            saveProductsToLocalStorage(); 
            renderProductTable();
            showToast('Đã xóa sản phẩm thành công!', 'error');
        }
    };


    // CRUD SẢN PHẨM: SỬA (UPDATE) - Tải dữ liệu lên Form
    window.editProduct = (id) => {
        const product = getProductById(id);
        if (product) {
            document.getElementById('product-id').value = product.id;
            document.getElementById('product-name').value = product.name;
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-image').value = product.image; 
            document.getElementById('product-description').value = product.description;
            document.getElementById('product-category').value = product.category;
            showToast(`Đang chỉnh sửa sản phẩm #${id}`, 'info');
        }
    };


    // CRUD SẢN PHẨM: XỬ LÝ FORM (CREATE/UPDATE)
    function setupProductForm() {
        const formEl = document.getElementById('product-form');
        const clearBtn = document.getElementById('clear-form');

        if (formEl) formEl.addEventListener('submit', handleFormSubmit);
        if (clearBtn) clearBtn.addEventListener('click', clearForm);
    }

    function handleFormSubmit(e) {
        e.preventDefault();

        const id = document.getElementById('product-id').value;
        const name = document.getElementById('product-name').value;
        const price = parseInt(document.getElementById('product-price').value);
        const image = document.getElementById('product-image').value;
        const description = document.getElementById('product-description').value;
        const category = document.getElementById('product-category').value;
        
        if (!name || isNaN(price) || price <= 0) {
            showToast('Vui lòng nhập Tên sản phẩm và Giá hợp lệ.', 'error');
            return;
        }

        const newProduct = {
            id: id ? parseInt(id) : Date.now(),
            name,
            price,
            image,
            description,
            category
        };

        if (id) {
            // Cập nhật sản phẩm (Update)
            const index = products.findIndex(p => p.id === parseInt(id));
            if (index !== -1) {
                products[index] = newProduct;
                showToast(`Đã cập nhật sản phẩm #${id} thành công!`, 'success');
            }
        } else {
            // Thêm sản phẩm mới (Create)
            products.push(newProduct);
            showToast('Đã thêm sản phẩm mới thành công!', 'success')
        }

        saveProductsToLocalStorage(); 
        // Không cần tải lại toàn bộ mảng từ LS ở đây, vì đã thao tác trực tiếp trên biến 'products'
        renderProductTable();
        clearForm();
    }

    function clearForm() {
        // Chỉ reset form, không cần reset value cho ID vì reset() đã làm việc này.
        document.getElementById('product-form').reset();
        document.getElementById('product-id').value = '';
    }


    // BỔ SUNG: HIỂN THỊ ĐƠN HÀNG (foodStoreOrders)
    function renderOrderHistory() {
        const ordersTableBody = document.querySelector('#order-history-table tbody');
        if (!ordersTableBody) return;

        const orders = JSON.parse(localStorage.getItem('foodStoreOrders') || '[]');
        ordersTableBody.innerHTML = '';
        
        const sortedOrders = orders.slice().sort((a, b) => b.id - a.id);

        sortedOrders.forEach(order => {
            const row = ordersTableBody.insertRow();
            // Đảm bảo order.total là số để format Currency
            const totalAmount = typeof order.total === 'number' ? order.total : 0; 
            
            row.innerHTML = `
                <td>#${order.id}</td>
                <td>${order.customer.name}</td>
                <td>${formatCurrency(totalAmount)}</td>
                <td><span class="order-status-${order.status.replace(/\s/g, '').toLowerCase()}">${order.status}</span></td>
                <td>
                    <button onclick="viewOrderDetails(${order.id})">Chi tiết</button>
                    <button onclick="changeOrderStatus(${order.id}, 'Đã xử lý')" style="background-color: #ff9800; color: white;">Xử lý</button>
                </td>
            `;
        });
    }

    // Hàm thay đổi trạng thái đơn hàng
    window.changeOrderStatus = (id, newStatus) => {
        let orders = JSON.parse(localStorage.getItem('foodStoreOrders') || '[]');
        const index = orders.findIndex(o => o.id === id);

        if (index !== -1) {
            orders[index].status = newStatus;
            localStorage.setItem('foodStoreOrders', JSON.stringify(orders));
            renderOrderHistory();
           showToast(`Đơn hàng #${id} đã chuyển sang: ${newStatus}`, 'success');
        }
    };

    // Hàm xem chi tiết đơn hàng (Cập nhật sử dụng formatCurrency và reset alert)
    window.viewOrderDetails = (id) => {
        const orders = JSON.parse(localStorage.getItem('foodStoreOrders') || '[]');
        const order = orders.find(o => o.id === id);

        if (order) {
             let details = `Chi tiết Đơn hàng ID: #${id}\n`;
             details += `------------------------------------\n`;
             details += `Khách hàng: ${order.customer.name} - ${order.customer.phone}\n`;
             details += `Địa chỉ: ${order.customer.address}\n`; // THÔNG TIN CẦN TÌM
             details += `Trạng thái: ${order.status}\n`;
             details += `Tổng tiền: ${formatCurrency(order.total)}\n\n`;
             
             details += `--- Sản phẩm (${order.items.length}) ---\n`;
             order.items.forEach(item => {
                 details += `- ${item.name} x ${item.quantity} (${formatCurrency(item.price * item.quantity)})\n`;
             });

             alert(details);
             renderOrderHistory(); // Cập nhật lại giao diện sau khi xem
        }
    };


    // BỔ SUNG: HIỂN THỊ TIN NHẮN (adminMessages)
    function renderCustomerMessages() {
        const messagesEl = document.getElementById('messages-list');
        if (!messagesEl) return;
        
        let messages = JSON.parse(localStorage.getItem('adminMessages') || '[]');
        messagesEl.innerHTML = '';
        
        if (messages.length === 0) {
            messagesEl.innerHTML = '<p style="color: gray;">Không có tin nhắn nào từ khách hàng.</p>';
            return;
        }

        let html = '<ul class="messages-ul">';
        messages.slice().reverse().forEach(msg => {
            html += `
                <li class="message-item ${msg.status === 'Chưa đọc' ? 'unread' : 'read'}" data-id="${msg.id}">
                    <div class="message-header">
                          <strong>[${msg.date}] ${msg.subject}</strong>
                          <span class="message-status">${msg.status}</span>
                    </div>
                    <small>Từ: ${msg.name} (${msg.email})</small><br>
                    <p class="message-preview">${msg.content.substring(0, 100)}...</p>
                    <button onclick="viewMessageDetails(${msg.id})">Xem chi tiết</button>
                    <button onclick="deleteMessage(${msg.id})" style="background-color: #f44336; color: white;">Xóa</button>
                </li>
            `;
        });
        html += '</ul>';
        messagesEl.innerHTML = html;
    }

    // Hàm xem chi tiết tin nhắn
    window.viewMessageDetails = (id) => {
        let messages = JSON.parse(localStorage.getItem('adminMessages') || '[]');
        const msgIndex = messages.findIndex(m => m.id === id);

        if (msgIndex !== -1) {
             const msg = messages[msgIndex];
             alert(`--- Tin nhắn #${id} ---\nNgày: ${msg.date}\nTừ: ${msg.name} <${msg.email}>\nChủ đề: ${msg.subject}\n\nNội dung:\n${msg.content}`);
            
            // Tự động đánh dấu là 'Đã đọc'
            messages[msgIndex].status = 'Đã đọc';
            localStorage.setItem('adminMessages', JSON.stringify(messages));
            renderCustomerMessages();
            updateDashboardStats();
        }
    };
    
    // Hàm xóa tin nhắn
    window.deleteMessage = (id) => {
        if (confirm('Bạn có chắc chắn muốn xóa tin nhắn này không?')) {
             let messages = JSON.parse(localStorage.getItem('adminMessages') || '[]');
             messages = messages.filter(m => m.id !== id);
             localStorage.setItem('adminMessages', JSON.stringify(messages));
             renderCustomerMessages();
             updateDashboardStats();
             showToast('Đã xóa tin nhắn thành công!', 'error');
        }
    };



    // HÀM QUẢN LÝ DỮ LIỆU TỔNG THỂ (Xóa Local Storage)
    function setupClearDataButton() {
        const clearBtn = document.getElementById('clear-all-data-button');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (confirm('CẢNH BÁO: Thao tác này sẽ xóa TOÀN BỘ dữ liệu (Sản phẩm, Giỏ hàng, Đơn hàng và Tin nhắn) khỏi Local Storage. Bạn có chắc chắn muốn tiếp tục?')) {
                    
                    // Xóa tất cả các khóa liên quan
                    localStorage.removeItem('admin_products'); 
                    localStorage.removeItem('foodStoreCart'); 
                    localStorage.removeItem('foodStoreOrders'); 
                    localStorage.removeItem('adminMessages'); 
                    localStorage.removeItem('orderTotalAmount');

                    // Reset mảng products trong JS
                    products = []; 
                    
                    showToast('Hệ thống đã được làm sạch hoàn toàn!', 'error');
                    window.location.reload(); 
                }
            });
        }
    }
});