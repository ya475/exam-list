// --- المان‌های منو و پنل ---
const menuBtn = document.getElementById('menuBtn');
const closeBtn = document.getElementById('closeBtn');
const sideMenu = document.getElementById('sideMenu');
const adminPanelBtn = document.getElementById('adminPanelBtn');
const adminPanel = document.getElementById('adminPanel');
const cancelAdminBtn = document.getElementById('cancelAdminBtn');

// --- المان‌های فرم ---
const generateCodeBtn = document.getElementById('generateCodeBtn');
const jsonOutput = document.getElementById('jsonOutput');
const copyCodeBtn = document.getElementById('copyCodeBtn');
const examListContainer = document.getElementById('examListContainer');

// --- توابع منو ---
menuBtn.addEventListener('click', () => sideMenu.classList.add('active'));
closeBtn.addEventListener('click', () => sideMenu.classList.remove('active'));

adminPanelBtn.addEventListener('click', () => {
    sideMenu.classList.remove('active');
    adminPanel.classList.add('active');
});

cancelAdminBtn.addEventListener('click', () => {
    adminPanel.classList.remove('active');
    // پاک کردن فرم و کد
    document.getElementById('bookName').value = '';
    document.getElementById('examDate').value = '';
    document.getElementById('examTime').value = '';
    jsonOutput.style.display = 'none';
    copyCodeBtn.style.display = 'none';
});

// --- خواندن و نمایش داده‌ها از فایل JSON ---
async function loadExams() {
    try {
        // فایل data.json رو از کنار فایل html می‌خونه
        const response = await fetch('data.json');
        const exams = await response.json();
        renderExams(exams);
    } catch (error) {
        console.error("خطا در خواندن فایل data.json:", error);
        examListContainer.innerHTML = '<p style="text-align:center; color:#c0392b;">خطا در بارگذاری اطلاعات. فایل data.json را بررسی کنید.</p>';
    }
}

function renderExams(exams) {
    examListContainer.innerHTML = '';
    if (exams.length === 0) {
        examListContainer.innerHTML = '<p style="text-align:center; color:#7f8c8d;">هیچ آزمونی ثبت نشده است.</p>';
        return;
    }

    // نمایش از جدیدترین به قدیمی‌ترین
    exams.slice().reverse().forEach(exam => {
        let statusClass = 'status-pending';
        if (exam.status === 'در حال برگزاری') statusClass = 'status-ongoing';
        if (exam.status === 'پایان یافته') statusClass = 'status-finished';

        const card = document.createElement('div');
        card.className = 'exam-card';
        card.innerHTML = `
            <h3>${exam.book}</h3>
            <div class="exam-details">
                <span>📅 تاریخ: ${exam.date}</span>
                <span>⏰ ساعت: ${exam.time}</span>
            </div>
            <div style="margin-top: 10px;">
                <span class="status-badge ${statusClass}">${exam.status}</span>
            </div>
        `;
        examListContainer.appendChild(card);
    });
}

// --- تولید کد JSON در پنل ادمین ---
generateCodeBtn.addEventListener('click', () => {
    const book = document.getElementById('bookName').value.trim();
    const date = document.getElementById('examDate').value.trim();
    const time = document.getElementById('examTime').value;
    const status = document.getElementById('examStatus').value;

    if (!book || !date || !time) {
        alert('لطفاً همه فیلدها را پر کنید.');
        return;
    }

    // ساخت آبجکت (آیتم)
    const newExam = { book, date, time, status };
    
    // تبدیل به فرمت خوانا برای JSON
    const jsonString = JSON.stringify(newExam, null, 2);

    // نمایش در Textarea
    jsonOutput.value = jsonString;
    jsonOutput.style.display = 'block';
    copyCodeBtn.style.display = 'block';
});

// --- کپی کد ---
copyCodeBtn.addEventListener('click', () => {
    jsonOutput.select();
    document.execCommand('copy');
    copyCodeBtn.innerText = 'کپی شد! ✅';
    setTimeout(() => {
        copyCodeBtn.innerText = 'کپی کد 📋';
    }, 2000);
});

// --- اجرای اولیه ---
loadExams();
