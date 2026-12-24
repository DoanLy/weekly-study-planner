// Danh sách bài học của menu Automation. Thêm bài mới: tạo file HTML trong thư mục này
// (chép từ java-string.html, đổi phần <article>) rồi thêm một dòng vào đây.
// Menu bên trái và ô tìm kiếm đều đọc từ danh sách này. Thứ tự dòng là thứ tự menu.
// titleEn: tên bài ở bản tiếng Anh (không cần nếu giống title).
// Menu chưa có bài: chỉ ghi { group }, khi có bài thì thay bằng dòng đủ title và file.
window.AUTOMATION_LESSONS = [
    { group: 'HTML', title: 'HTML và Web Element', titleEn: 'HTML and Web Elements', file: 'html-selenium.html' },
    { group: 'Locator/ XPath/ Css Selector', title: 'WebDriver, Driver và findElement', titleEn: 'WebDriver, Driver and findElement', file: 'webdriver-findelement.html' },
    { group: 'Locator/ XPath/ Css Selector', title: 'Kiến thức nền về Locator', titleEn: 'Locator Fundamentals', file: 'locator-concepts.html' },
    { group: 'Locator/ XPath/ Css Selector', title: 'Cách locator', titleEn: 'Locator Syntax', file: 'locator-syntax.html' },
    { group: 'Locator/ XPath/ Css Selector', title: 'Bài tập Locator', titleEn: 'Locator Exercises', file: 'locator-exercises.html' },
    { group: 'Selenium WebDriver version 4.x' },
    { group: 'TestNG testing framework' },
    { group: 'Java Basic', title: 'Biến, Kiểu dữ liệu & Toán tử', titleEn: 'Variables, Data Types & Operators', file: 'java-variables.html' },
    { group: 'Java Basic', title: 'Câu lệnh điều kiện', titleEn: 'Conditional Statements', file: 'java-conditions.html' },
    { group: 'Java Basic', title: 'Vòng lặp For', titleEn: 'For Loop', file: 'java-loops.html' },
    { group: 'Java Basic', title: 'Vòng lặp While - Do-While', titleEn: 'While and Do-While Loops', file: 'java-while.html' },
    { group: 'Java Basic', title: 'Array (Mảng)', titleEn: 'Arrays', file: 'java-array.html' },
    { group: 'Java Basic', title: 'String', file: 'java-string.html' },
    { group: 'Java Basic', title: 'Character', file: 'java-character.html' }
];
