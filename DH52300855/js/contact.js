document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');

    if (contactForm) {
        contactForm.addEventListener('submit', handleContactFormSubmit);
    }

    function handleContactFormSubmit(e) {
        e.preventDefault();
        const submitButton = document.getElementById('submit-button');

        // Lấy dữ liệu
        const name = document.getElementById('sender-name').value.trim();
        const email = document.getElementById('sender-email').value.trim();
        const subject = document.getElementById('sender-subject').value.trim();
        const content = document.getElementById('message-content').value.trim();

        if (!name || !email || !subject || !content) {
            showToast('Vui lòng điền đầy đủ thông tin!', 'error');
            return;
        }

        // Khóa nút bấm
        submitButton.disabled = true;
        submitButton.textContent = 'Đang gửi...';

        const newMessage = {
            id: Date.now(),
            date: new Date().toLocaleString('vi-VN'),
            name, email, subject, content,
            status: 'Chưa đọc'
        };

        // Lưu vào LocalStorage
        let messages = JSON.parse(localStorage.getItem('adminMessages') || '[]');
        messages.push(newMessage);
        localStorage.setItem('adminMessages', JSON.stringify(messages));

        // Thông báo và Reset
        showToast('Tin nhắn đã được gửi thành công!', 'success');
        contactForm.reset();

        setTimeout(() => {
            submitButton.disabled = false;
            submitButton.textContent = 'Gửi Tin Nhắn';
        }, 1500);
    }
});