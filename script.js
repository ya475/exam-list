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

// --- متغیرهای امنیتی (قفل) ---
const CORRECT_PASSWORD = "90465262";
let failedAttempts = 0;
let lockTime = 0; // زمان قفل به ثانیه
let isLocked = false;

// --- توابع منو ---
menuBtn.addEventListener('click', () => sideMenu.classList.add('active'));
closeBtn.addEventListener('click', () => sideMenu.classList.remove('active'));

adminPanelBtn.addEventListener('click', () => {
    sideMenu.classList.remove('active');
    loginModal.classList.add('active'); // باز کردن مودال لاگین
});

closeLoginBtn.addEventListener('click', () => {
    loginModal.classList.remove('active');
    adminPasswordInput.value = '';
    errorMsg.innerText = '';
});

// --- منطق رمز عبور و قفل ---
submitPasswordBtn.addEventListener('click', () => {
    if (isLocked) return;

    const enteredPass = adminPasswordInput.value;

    if (enteredPass === CORRECT_PASSWORD) {
        // رمز درست
        loginModal.classList.remove('active');
        adminPanel.classList.add('active');
        adminPasswordInput.value = '';
        errorMsg.innerText = '';
        failedAttempts = 0; // ریست کردن تعداد تلاش
    } else {
        // رمز غلط
        failedAttempts++;
        adminPasswordInput.value = '';
        
        if (failedAttempts >= 3) {
            // محاسبه زمان قفل
            if (lockTime === 0) {
                lockTime = 10; // اول ۱۰ ثانیه
            } else if (lockTime === 10) {
                lockTime = 30; // دوم ۳۰ ثانیه
            } else if (lockTime === 30) {
                lockTime = 50; // سوم ۵۰ ثانیه
            } else {
                lockTime += 20; // بعد از این هر بار ۲۰ ثانیه اضافه میشه
            }
            
            startLock(lockTime);
            failedAttempts = 0; // ریست کردن برای دور بعدی
        } else {
            errorMsg.innerText = `رمز اشتباه است. ${3 - failedAttempts} تلاش دیگر باقی مانده.`;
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
        errorMsg.innerText = `به دلیل تلاش‌های ناموفق، تا ${timeLeft} ثانیه دیگر قفل هستید.`;
        timeLeft--;

        if (timeLeft < 0) {
            clearInterval(timer);
            isLocked = false;
            submitPasswordBtn.disabled = false;
            submitPasswordBtn.style.opacity = '1';
            adminPasswordInput.disabled = false;
            errorMsg.innerText = 'قفل باز شد. دوباره تلاش کنید.';
        }
    }, 1000);
}

// --- توابع پنل ادمین ---
cancelAdminBtn.addEventListener('click', () => {
    adminPanel.classList.remove('active');
    // پاک کردن فرم
    document.getElementById('bookName').value = '';
    document.getElementById('examDate').value = '';
    document.getElementById('examTime').value = '';
    jsonOutput.style.display = 'none';
    copyCodeBtn.style.display = 'none';
});

// --- خواندن و نمایش داده‌ها ---
async function loadExams() {
    try {
        const response = await fetch('data.json');
        const exams = await response.json();
        renderExams(exams);
    } catch (error) {
        examListContainer.innerHTML = '<p style="text-align:center; color:#e74c3c;">خطا در بارگذاری اطلاعات.</p>';
    }
}

function renderExams(exams) {
    examListContainer.innerHTML = '';
    if (exams.length === 0) {
        examListContainer.innerHTML = '<p style="text-align:center; color:#aaa;">هیچ آزمونی ثبت نشده است.</p>';
        return;
    }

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

// --- تولید کد JSON ---
generateCodeBtn.addEventListener('click', () => {
    const book = document.getElementById('bookName').value.trim();
    const date = document.getElementById('examDate').value.trim();
    const time = document.getElementById('examTime').value;
    const status = document.getElementById('examStatus').value;

    if (!book || !date || !time) {
        alert('لطفاً همه فیلدها را پر کنید.');
        return;
    }

    const newExam = { book, date, time, status };
    const jsonString = JSON.stringify(newExam, null, 2);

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
