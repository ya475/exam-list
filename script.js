// --- المان‌ها ---
const menuBtn = document.getElementById('menuBtn');
const closeBtn = document.getElementById('closeBtn');
const sideMenu = document.getElementById('sideMenu');
const adminPanelBtn = document.getElementById('adminPanelBtn');
const adminPanel = document.getElementById('adminPanel');
const cancelAdminBtn = document.getElementById('cancelAdminBtn');

// لاگین
const loginModal = document.getElementById('loginModal');
const closeLoginBtn = document.getElementById('closeLoginBtn');
const submitPasswordBtn = document.getElementById('submitPasswordBtn');
const adminPasswordInput = document.getElementById('adminPassword');
const errorMsg = document.getElementById('errorMsg');

// فرم
const generateCodeBtn = document.getElementById('generateCodeBtn');
const jsonOutput = document.getElementById('jsonOutput');
const copyCodeBtn = document.getElementById('copyCodeBtn');
const examListContainer = document.getElementById('examListContainer');

// --- متغیرهای امنیتی ---
const CORRECT_PASSWORD = "90465262";
let failedAttempts = 0;
let lockTime = 0; 
let isLocked = false;

// --- توابع منو ---
menuBtn.addEventListener('click', () => sideMenu.classList.add('active'));
closeBtn.addEventListener('click', () => sideMenu.classList.remove('active'));

adminPanelBtn.addEventListener('click', () => {
    sideMenu.classList.remove('active');
    loginModal.classList.add('active'); 
});

closeLoginBtn.addEventListener('click', () => {
    loginModal.classList.remove('active');
    adminPasswordInput.value = '';
    errorMsg.innerText = '';
});

// --- منطق رمز عبور ---
submitPasswordBtn.addEventListener('click', () => {
    if (isLocked) return;
    const enteredPass = adminPasswordInput.value;

    if (enteredPass === CORRECT_PASSWORD) {
        loginModal.classList.remove('active');
        adminPanel.classList.add('active');
        adminPasswordInput.value = '';
        errorMsg.innerText = '';
        failedAttempts = 0; 
    } else {
        failedAttempts++;
        adminPasswordInput.value = '';
        
        if (failedAttempts >= 3) {
            if (lockTime === 0) lockTime = 10;
            else if (lockTime === 10) lockTime = 30;
            else if (lockTime === 30) lockTime = 50;
            else lockTime += 20;
            
            startLock(lockTime);
            failedAttempts = 0; 
        } else {
            errorMsg.innerText = `رمز اشتباه است. ${3 - failedAttempts} تلاش دیگر.`;
        }
    }
});

function startLock(seconds) {
    isLocked = true;
    submitPasswordBtn.disabled = true;
    submitPasswordBtn.style.opacity = '0.5';
    adminPasswordInput.disabled = true;
    let timeLeft = seconds;

    const timer = setInterval(() => {
        errorMsg.innerText = `قفل موقت: ${timeLeft} ثانیه صبر کنید.`;
        timeLeft--;
        if (timeLeft < 0) {
            clearInterval(timer);
            isLocked = false;
            submitPasswordBtn.disabled = false;
            submitPasswordBtn.style.opacity = '1';
            adminPasswordInput.disabled = false;
            errorMsg.innerText = 'قفل باز شد.';
        }
    }, 1000);
}

// --- بستن پنل ادمین ---
cancelAdminBtn.addEventListener('click', () => {
    adminPanel.classList.remove('active');
    document.getElementById('bookName').value = '';
    document.getElementById('examDate').value = '';
    document.getElementById('examTime').value = '';
    document.getElementById('examDesc').value = '';
    document.getElementById('examLink').value = '';
    jsonOutput.style.display = 'none';
    copyCodeBtn.style.display = 'none';
});

// --- خواندن و نمایش داده‌ها (جدول) ---
async function loadExams() {
    try {
        const response = await fetch('data.json');
        const exams = await response.json();
        renderExams(exams);
    } catch (error) {
        examListContainer.innerHTML = '<p style="text-align:center; color:#fff;">خطا در بارگذاری اطلاعات.</p>';
    }
}

function renderExams(exams) {
    examListContainer.innerHTML = '';
    if (exams.length === 0) {
        examListContainer.innerHTML = '<p style="text-align:center; color:#fff; margin-top: 50px;">هیچ آزمونی ثبت نشده است.</p>';
        return;
    }

    const tableContainer = document.createElement('div');
    tableContainer.className = 'table-container';
    
    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>نام کتاب</th>
                    <th>تاریخ</th>
                    <th>ساعت</th>
                    <th>وضعیت</th>
                    <th>توضیحات</th>
                    <th>نمونه سوال</th>
                </tr>
            </thead>
            <tbody>
    `;

    exams.slice().reverse().forEach(exam => {
        let statusClass = 'status-pending';
        if (exam.status === 'در حال برگزاری') statusClass = 'status-ongoing';
        if (exam.status === 'پایان یافته') statusClass = 'status-finished';

        const descText = exam.desc ? exam.desc : '—';
        
        // 🔥 تغییر اصلی اینجاست: اضافه شدن download و rel برای دانلود مستقیم
        const fileBtn = exam.link 
            ? `<a href="${exam.link}" target="_blank" rel="noopener noreferrer" download class="download-btn">دانلود 📄</a>` 
            : `<span class="no-file">ندارد</span>`;

        tableHTML += `
            <tr>
                <td style="font-weight: 700;">${exam.book}</td>
                <td>${exam.date}</td>
                <td>${exam.time}</td>
                <td><span class="status-badge ${statusClass}">${exam.status}</span></td>
                <td class="desc-cell">${descText}</td>
                <td>${fileBtn}</td>
            </tr>
        `;
    });

    tableHTML += `</tbody></table>`;
    tableContainer.innerHTML = tableHTML;
    examListContainer.appendChild(tableContainer);
}

// --- تولید کد JSON ---
generateCodeBtn.addEventListener('click', () => {
    const book = document.getElementById('bookName').value.trim();
    const date = document.getElementById('examDate').value.trim();
    const time = document.getElementById('examTime').value;
    const status = document.getElementById('examStatus').value;
    const desc = document.getElementById('examDesc').value.trim();
    const link = document.getElementById('examLink').value.trim();

    if (!book || !date || !time) {
        alert('لطفاً همه فیلدهای اجباری را پر کنید.');
        return;
    }

    const newExam = { book, date, time, status };
    
    if (desc !== '') newExam.desc = desc;
    if (link !== '') newExam.link = link;

    jsonOutput.value = JSON.stringify(newExam, null, 2);
    jsonOutput.style.display = 'block';
    copyCodeBtn.style.display = 'block';
});

// --- کپی کد ---
copyCodeBtn.addEventListener('click', () => {
    jsonOutput.select();
    document.execCommand('copy');
    copyCodeBtn.innerText = 'کپی شد! ✅';
    setTimeout(() => { copyCodeBtn.innerText = 'کپی کد 📋'; }, 2000);
});

// --- اجرای اولیه ---
loadExams();
