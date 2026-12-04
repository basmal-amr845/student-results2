// ==============================
// كلاس الطالب (الكبسلة وحماية البيانات)
// ==============================
class Student {
    #name;
    #subject1;
    #subject2;
    #subject3;
    #attendance;

    constructor(name, subject1, subject2, subject3, attendance) {
        this.name = name;
        this.subject1 = subject1;
        this.subject2 = subject2;
        this.subject3 = subject3;
        this.attendance = attendance;
    }

    // حارس الأمان: يرفض الفراغ، النص، وأي رقم أقل من 0 أو أكبر من 100
    static validate(value, label) {
        const text = String(value).trim();
        if (text === "" || isNaN(text) || Number(text) < 0 || Number(text) > 100) {
            throw new Error(label + " لازم تكون رقم من 0 إلى 100");
        }
        return Number(text);
    }

    set name(value) {
        if (!String(value).trim()) {
            throw new Error("من فضلك اكتب اسم الطالب");
        }
        this.#name = String(value).trim();
    }
    get name() { return this.#name; }

    set subject1(value) { this.#subject1 = Student.validate(value, "درجة المادة الأولى"); }
    get subject1() { return this.#subject1; }

    set subject2(value) { this.#subject2 = Student.validate(value, "درجة المادة الثانية"); }
    get subject2() { return this.#subject2; }

    set subject3(value) { this.#subject3 = Student.validate(value, "درجة المادة الثالثة"); }
    get subject3() { return this.#subject3; }

    set attendance(value) { this.#attendance = Student.validate(value, "نسبة الحضور"); }
    get attendance() { return this.#attendance; }

    get average() {
        return (this.#subject1 + this.#subject2 + this.#subject3) / 3;
    }
}

// ==============================
// المصفوفة وعناصر الصفحة
// ==============================
let studentsList = [];

// المتوسطات بعد الرأفة (الطالب ← متوسطه الجديد)
let mercyAverages = new Map();

const studentNameInput = document.getElementById("studentName");
const subject1Input = document.getElementById("subject1");
const subject2Input = document.getElementById("subject2");
const subject3Input = document.getElementById("subject3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const studentsContainer = document.getElementById("studentsContainer");
const errorMessage = document.getElementById("errorMessage");
const finalReport = document.getElementById("finalReport");

const allInputs = [studentNameInput, subject1Input, subject2Input, subject3Input, attendanceInput];

// تمنع أي HTML يكتبه المستخدم في الاسم من التنفيذ
function escapeHTML(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// لون الطالب حسب المتوسط
function getLevel(average) {
    if (average >= 50) return { css: "pass", label: "ناجح" };
    if (average >= 40) return { css: "mercy", label: "على الحافة" };
    return { css: "fail", label: "راسب" };
}

// ==============================
// عرض الطلاب
// ==============================
function displayStudents() {
    if (studentsList.length === 0) {
        studentsContainer.innerHTML = `<li class="list-group-item text-muted">لسه مفيش طلاب</li>`;
        return;
    }

    studentsContainer.innerHTML = studentsList.map(function (student, index) {
        const level = getLevel(student.average);
        const boosted = mercyAverages.get(student);
        return `
            <li class="list-group-item student-item ${level.css}">
                <div class="d-flex justify-content-between">
                    <strong>${index + 1}. ${escapeHTML(student.name)}</strong>
                    <span class="badge-level">${level.label}</span>
                </div>
                <small>
                    المادة 1: ${student.subject1} | المادة 2: ${student.subject2} |
                    المادة 3: ${student.subject3} | الحضور: ${student.attendance}%
                </small>
                <div>
                    المتوسط: <strong>${student.average.toFixed(2)}</strong>
                    ${boosted !== undefined ? `← بعد الرأفة: <strong class="boosted">${boosted.toFixed(2)}</strong>` : ""}
                </div>
            </li>`;
    }).join("");
}

// ==============================
// إضافة طالب
// ==============================
addStudentBtn.onclick = function () {
    try {
        const student = new Student(
            studentNameInput.value,
            subject1Input.value,
            subject2Input.value,
            subject3Input.value,
            attendanceInput.value
        );

        studentsList.push(student);
        mercyAverages.clear();
        displayStudents();

        errorMessage.textContent = "";
        finalReport.innerHTML = "";
        allInputs.forEach(function (input) { input.value = ""; });
        studentNameInput.focus();

    } catch (error) {
        errorMessage.textContent = error.message;
    }
};

// مسح رسالة الخطأ بمجرد ما المستخدم يبدأ يكتب
allInputs.forEach(function (input) {
    input.addEventListener("input", function () {
        errorMessage.textContent = "";
    });
});

// ==============================
// لجنة الرأفة
// ==============================
mercyBtn.onclick = function () {
    if (studentsList.length === 0) {
        finalReport.innerHTML = `<p class="text-muted mb-0">أضف طلاب الأول عشان نعمل التقرير</p>`;
        return;
    }

    // Filter: الطلاب اللي متوسطهم من 40 إلى 49
    const weakStudents = studentsList.filter(function (student) {
        return student.average >= 40 && student.average < 50;
    });

    // Map: إضافة 5 درجات رأفة (بحد أقصى 100)
    const updated = weakStudents.map(function (student) {
        return {
            name: student.name,
            oldAverage: student.average,
            newAverage: Math.min(student.average + 5, 100)
        };
    });

    // Reduce: مجموع المتوسطات الجديدة
    const total = updated.reduce(function (sum, student) {
        return sum + student.newAverage;
    }, 0);

    // منع القسمة على صفر
    const generalAverage = updated.length > 0 ? total / updated.length : 0;

    // تطبيق الرأفة على القائمة نفسها
    mercyAverages = new Map(weakStudents.map(function (student, i) {
        return [student, updated[i].newAverage];
    }));
    displayStudents();

    const names = updated.length > 0
        ? updated.map(function (student) { return escapeHTML(student.name); }).join("، ")
        : "لا يوجد";

    const details = updated.map(function (student) {
        return `<li>${escapeHTML(student.name)}: ${student.oldAverage.toFixed(2)} ← ${student.newAverage.toFixed(2)}</li>`;
    }).join("");

    finalReport.innerHTML = `
        <h5>التقرير النهائي</h5>
        <p>عدد الطلاب المتعثرين: <strong>${updated.length}</strong></p>
        <p>الأسماء: <strong>${names}</strong></p>
        <p>المتوسط العام بعد الرأفة: <strong>${generalAverage.toFixed(2)}</strong></p>
        ${details ? `<ul>${details}</ul>` : `<p class="text-muted">مفيش طالب متوسطه من 40 لـ 49.99</p>`}
    `;
};

// عرض أولي للقائمة
displayStudents();