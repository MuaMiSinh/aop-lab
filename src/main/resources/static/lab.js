"use strict";

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const source = new Map();
const duration = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 6 });
const outcomeNames = { SUCCESS: "Thành công", EMPTY: "Hết sách", DENIED: "Thiếu quyền" };
const views = { run: "#practice", source: "#comparison", concepts: "#theory" };

let scenario = "SUCCESS";
let run = null;
let current = 0;
let frames = [];
let anchors = [];
let cursor = -1;
let timer = null;
let paused = false;
let activeView = "run";
let currentSnippet = "";
let noticeTimeout;

function node(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
}

function notify(message) {
    clearTimeout(noticeTimeout);
    $("#notice").textContent = message;
    noticeTimeout = setTimeout(() => { $("#notice").textContent = ""; }, 2500);
}

// Spring supplies the event order. Expand each event into the statements
// for this outcome. A timeline click targets the key statement in that event.
function advice(tag, title, text, marker = "loan.trace.add(") {
    const line = excerpt("LoanAspect", tag + "(");
    return { tag, title, lines: [line(marker, text)] };
}

function describe(step, result, input) {
    const denied = result.outcome === "DENIED";
    const empty = result.outcome === "EMPTY";
    switch (step) {
        case "Around →": {
            const around = excerpt("LoanAspect", "@Around(");
            return {
                tag: "@Around", title: "Bắt đầu đo thời gian",
                lines: [
                    around("loan.trace.start(", "Trước khi kiểm tra thẻ, start() ghi vào nhật ký và bắt đầu tính thời gian cho lượt mượn."),
                    around("return call.proceed(", "Lệnh proceed() chuyển quyền xử lý cho Spring. Tiếp theo, @Before sẽ kiểm tra thẻ bạn đọc.")
                ]
            };
        }
        case "Before": {
            const before = excerpt("LoanAspect", "@Before(");
            const check = excerpt("Loan", "public void requireMember(");
            const lines = [
                before("loan.trace.add(", "Dòng này ghi tên bước vào nhật ký. Dòng tiếp theo mới kiểm tra thẻ."),
                before("loan.requireMember(", "Spring gọi requireMember() để kiểm tra người mượn có thẻ bạn đọc hay không."),
                check("if (!member)", denied
                    ? "Khách không có thẻ nên member bằng false. Điều kiện !member đúng, chương trình sẽ từ chối yêu cầu."
                    : "Bạn đọc có thẻ nên điều kiện !member sai. Chương trình bỏ qua lệnh throw và đi tiếp tới borrow().")
            ];
            if (denied) lines.push(check("throw new SecurityException(",
                "Khách bị từ chối ngay trong @Before. Lời gọi dừng trước borrow() và quay về khối finally của @Around."));
            return { tag: "@Before", title: "Kiểm tra quyền", focus: 1, lines };
        }
        case "Nghiệp vụ": {
            const borrow = excerpt("AopLoanService", "public String borrow(");
            const checkout = excerpt("Loan", "public String checkout(");
            const lines = [
                borrow("return loan.checkout(", "Đã qua bước kiểm tra quyền. Phương thức borrow() gọi checkout() để xử lý việc cho mượn."),
                checkout("trace.add(", "Ghi số bản trên kệ trước khi cho mượn. Lúc này còn " + input.copies + " bản."),
                checkout("if (copies == 0)", empty
                    ? "Kệ còn 0 bản. Điều kiện đúng nên chương trình đi vào nhánh báo hết sách."
                    : "Kệ còn sách. Điều kiện sai nên chương trình bỏ qua lệnh báo lỗi và chuyển đến copies--.")
            ];
            if (empty) {
                lines.push(checkout("throw new IllegalStateException(",
                    "Hết sách nên checkout() ném IllegalStateException. Hai lệnh trừ sách và trả thông báo thành công đều bị bỏ qua."));
            } else {
                lines.push(
                    checkout("copies--;", "Cho mượn một bản. Lệnh copies-- giảm số bản trên kệ từ " + input.copies + " xuống " + result.remaining + "."),
                    checkout("return ", "checkout() trả thông báo cho borrow(). Khi borrow() trả về bình thường, Spring gọi @AfterReturning.")
                );
            }
            return { tag: "checkout()", title: "Xử lý mượn sách", focus: 3, lines };
        }
        case "After Returning":
            return advice("@AfterReturning", "Ghi nhận kết quả",
                "Mượn thành công. Spring đưa thông báo vào biến receipt để ghi vào nhật ký.");
        case "After Throwing":
            return advice("@AfterThrowing", "Ghi nhận lỗi",
                "error.getMessage() lấy lý do hết sách để ghi vào nhật ký. Ngoại lệ tiếp tục truyền ra ngoài.");
        case "After":
            return advice("@After", "Kết thúc xử lý",
                "Bước này chạy khi mượn được hoặc khi hết sách. Nếu thiếu quyền, @Before chặn lời gọi trước khi vào khối này.");
        case "← Around": {
            const reason = denied
                ? "Dù @Before từ chối yêu cầu, khối finally vẫn dừng đồng hồ. Không có lần gọi checkout() nào."
                : "Khối finally dừng đồng hồ dù nghiệp vụ trả kết quả hay ném ngoại lệ.";
            return advice("@Around", "Dừng đo thời gian",
                reason + " Thời gian đo được là " + formatTime(result) + ".", "loan.trace.finish(");
        }
        default: throw new Error("Chưa có chú giải cho bước " + step);
    }
}

function formatTime(result) {
    return duration.format(result.elapsedNanos / 1e6) + " ms";
}

async function request(path, options = {}) {
    const response = await fetch(path, { signal: AbortSignal.timeout(10000), ...options });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response;
}

async function loadSource(name) {
    if (!source.has(name)) {
        const response = await request("/source/" + name + ".java?v=4");
        const text = await response.text();
        source.set(name, text.trimEnd().split(/\r?\n/));
    }
    return source.get(name);
}

// Resolve markers within one method in the packaged Java files, so inserted
// comments or blank lines can't shift the highlight to another statement.
function excerpt(name, prefix) {
    const sourceLines = source.get(name);
    const start = sourceLines.findIndex(line => line.startsWith("    " + prefix));
    const end = sourceLines.indexOf("    }", start + 1);
    if (start < 0 || end < 0) throw new Error("Không tìm thấy đoạn mã " + prefix);
    const rows = sourceLines.slice(start, end + 1).map(line => line.slice(4));
    const snippet = { name, start, rows };
    return (marker, text) => {
        const index = rows.findIndex(line => line.trimStart().startsWith(marker));
        if (index < 0) throw new Error("Không tìm thấy dòng " + marker + " trong " + name + ".java");
        return { snippet, number: start + index + 1, text };
    };
}

function colorize(parent, line) {
    const tokens = /\/\/.*|"(?:[^"\\]|\\.)*"|@\w+|\b(?:public|private|static|class|return|if|new|try|catch|finally|throws|throw|long|int|boolean|void|package|import|final)\b|\b[A-Z]\w*|\b\w+(?=\()/g;
    let offset = 0;
    for (const match of line.matchAll(tokens)) {
        parent.append(line.slice(offset, match.index));
        const word = match[0];
        const style = word.startsWith("//") ? "muted" : word.startsWith('"') ? "string" :
            word.startsWith("@") ? "annotation" : /^[A-Z]/.test(word) ? "type" :
            line[match.index + word.length] === "(" ? "method" : "keyword";
        parent.append(node("span", style, word));
        offset = match.index + word.length;
    }
    parent.append(line.slice(offset));
}

function printCode(pre, rows, start, highlight) {
    pre.replaceChildren();
    rows.forEach((line, index) => {
        const row = node("span", "code-row");
        row.dataset.number = start + index + 1;
        if (highlight && line.includes(highlight)) row.classList.add("highlight");
        const content = node("span");
        colorize(content, line);
        row.append(content);
        pre.append(row, "\n");
    });
    pre.scrollTop = 0;
    pre.scrollLeft = 0;
}

function labelControl(button, icon, text) {
    button.querySelector("use").setAttribute("href", "#" + icon);
    button.querySelector("span").textContent = text;
}

function refreshControls() {
    const last = run && cursor === frames.length - 1;
    $("#prev").disabled = !run || current === 0;
    $("#next").disabled = !run || current === run.aop.events.length - 1;
    $("#prev-line").disabled = !run || cursor === 0;
    $("#next-line").disabled = !run || last;
    const btn = $("#run-demo");
    if (!run) labelControl(btn, "again", "Thử lại");
    else if (timer !== null) labelControl(btn, "pause", "Tạm dừng");
    else if (last) labelControl(btn, "again", "Chạy lại");
    else if (paused) labelControl(btn, "play", "Tiếp tục");
    else labelControl(btn, "play", "Chạy demo");
}

function stop() {
    if (timer !== null) {
        clearInterval(timer);
        timer = null;
        paused = true;
        refreshControls();
    }
}

function showLine(index) {
    const frame = frames[index];
    if (!run || !frame) return;
    const sameMethod = frames[cursor]?.snippet === frame.snippet;
    cursor = index;
    current = frame.step;
    const pre = $("#snippet");
    if (!sameMethod) {
        const { name, rows, start } = frame.snippet;
        $("#filename").textContent = name + ".java";
        currentSnippet = rows.join("\n");
        printCode(pre, rows, start);
    }
    pre.querySelector(".highlight")?.classList.remove("highlight");
    pre.querySelector('[data-number="' + frame.number + '"]').classList.add("highlight");
    $("#line-number").textContent = "Dòng " + frame.number;
    $("#step-name").textContent = frame.title;
    $("#step-name").dataset.tag = frame.tag;
    const explanation = $("#explain");
    explanation.replaceChildren();
    const terms = /(@\w+|(?:\w+\.)?\w+\(\)|copies--|!member|\b(?:member|false|throw|finally|receipt|\w+Exception)\b)/;
    frame.text.split(terms).forEach((part, i) => explanation.append(i % 2 ? node("code", "", part) : part));
    $("#progress").textContent = "Bước " + (current + 1) + "/" + run.aop.events.length;
    const seek = $("#seek");
    seek.value = index + 1;
    seek.setAttribute("aria-valuetext", "Lệnh " + (index + 1) + " trên " + frames.length + ", " + frame.title);
    $("#position").textContent = "Lệnh " + (index + 1) + "/" + frames.length;
    $$(".track span").forEach((mark, i) => mark.classList.toggle("played", i <= index));
    $$("#steps button").forEach((button, i) => {
        button.setAttribute("aria-current", current === i ? "step" : "false");
        button.closest("li").classList.toggle("past", i < current);
    });
    if (index === frames.length - 1) stop();
    refreshControls();
}

function selectLine(index) {
    if (!run || !frames[index]) return;
    stop();
    paused = true;
    showLine(index);
}

function selectStep(index) {
    selectLine(anchors[index]);
}

function play() {
    if (timer !== null || !run || activeView !== "run" || cursor === frames.length - 1) return;
    paused = false;
    const delay = 1200 / Number($("#speed").value);
    timer = setInterval(() => showLine(cursor + 1), delay);
    refreshControls();
}

function drawTimeline() {
    const result = run.aop;
    frames = [];
    anchors = [];
    cursor = -1;
    const input = (run.input.member ? "Bạn đọc" : "Khách") + " · Còn " + run.input.copies + " bản";
    $("#input").textContent = input + " trên kệ trước khi mượn";
    $("#steps").replaceChildren();
    result.events.forEach((event, index) => {
        const info = describe(event.step, result, run.input);
        anchors.push(frames.length + (info.focus ?? 0));
        for (const line of info.lines) {
            frames.push({ ...line, step: index, title: info.title, tag: info.tag });
        }
        const item = node("li");
        const button = node("button");
        button.title = event.detail;
        button.append(node("span", "number", index + 1), node("span", "action", info.title), node("code", "", info.tag));
        button.addEventListener("click", () => selectStep(index));
        item.append(button);
        $("#steps").append(item);
    });
    if (!frames.length) throw new Error("Nhật ký lượt mượn trống");
    $("#seek").max = frames.length;
    $(".track").replaceChildren(...frames.map(() => node("span")));
    $(".outcome").dataset.outcome = result.outcome;
    $("#out-icon").setAttribute("href", "#" + ({ SUCCESS: "tick", EMPTY: "alert", DENIED: "lock" })[result.outcome]);
    $("#result").textContent = result.message;
    $("#copies").textContent = "Còn " + result.remaining + " bản";
    $("#compare-input").textContent = outcomeNames[scenario] + ". " + input + " trên kệ trước khi mượn.";
    renderComparison();
    showLine(0);
}

async function execute(autoplay) {
    stop();
    paused = false;
    run = null;
    $("#workspace").setAttribute("aria-busy", "true");
    $(".transport").dataset.state = "loading";
    $("#seek").disabled = true;
    $("#failure").hidden = true;
    $("#input").textContent = "Đang tải dữ liệu…";
    $("#compare-input").textContent = "Đang thực thi…";
    $("#compare-output").replaceChildren();
    const btn = $("#run-demo");
    btn.disabled = true;
    labelControl(btn, "play", "Đang chạy…");
    $$("[data-scenario]").forEach(button => {
        button.disabled = true;
        button.setAttribute("aria-pressed", String(button.dataset.scenario === scenario));
    });
    try {
        const [data] = await Promise.all([
            request("/api/runs/" + scenario, { method: "POST" }).then(response => response.json()),
            loadSource("LoanAspect"), loadSource("Loan"), loadSource("AopLoanService")
        ]);
        run = data;
        drawTimeline();
        $("#workspace").hidden = $(".under").hidden = false;
        $(".transport").dataset.state = "ready";
        $("#seek").disabled = false;
        if (autoplay) play();
    } catch (error) {
        run = null;
        $(".transport").dataset.state = "error";
        $("#workspace").hidden = $(".under").hidden = true;
        $("#failure").textContent = "Không tải được lượt chạy. Kiểm tra máy chủ và thử lại. (" + error.message + ")";
        $("#failure").hidden = false;
        $("#input").textContent = "Chưa có dữ liệu";
        $("#compare-input").textContent = "Chưa có nhật ký. Hãy quay lại Thực hành và bấm Thử lại.";
        $("#compare-output").replaceChildren();
    } finally {
        $("#workspace").removeAttribute("aria-busy");
        btn.disabled = false;
        $$("[data-scenario]").forEach(button => { button.disabled = false; });
        refreshControls();
    }
}

function renderComparison() {
    const table = node("table");
    const head = table.createTHead().insertRow();
    ["Bước", "Viết trực tiếp", "Spring AOP"].forEach(title => head.append(node("th", "", title)));
    const body = table.createTBody();
    const results = [run.plain, run.aop];
    const count = Math.max(...results.map(result => result.events.length));
    for (let i = 0; i < count; i++) {
        const row = body.insertRow();
        row.append(node("th", "", i + 1));
        for (const result of results) {
            const event = result.events[i];
            const cell = row.insertCell();
            if (event) cell.append(node("b", "", event.step), node("span", "", event.detail));
            else cell.textContent = "—";
        }
    }
    for (const [title, value] of [
        ["Kết quả", result => result.message + " Còn " + result.remaining + " bản."],
        ["Thời gian", formatTime]
    ]) {
        const row = body.insertRow();
        row.append(node("th", "", title));
        results.forEach(result => { row.insertCell().textContent = value(result); });
    }
    $("#compare-output").replaceChildren(table);
}

async function showFile(panel) {
    if (panel.querySelector("pre")) return;
    const name = panel.dataset.file;
    try {
        const rows = await loadSource(name);
        const header = node("div", "editor-head", name + ".java");
        const listing = node("pre");
        listing.tabIndex = 0;
        listing.setAttribute("aria-label", name + ".java");
        printCode(listing, rows, 0, name.endsWith("Service") ? "loan.checkout(" : null);
        panel.replaceChildren(header, listing);
    } catch {
        const retry = node("button", "retry", "Tải lại " + name + ".java");
        retry.addEventListener("click", () => showFile(panel));
        panel.replaceChildren(retry);
    }
}

function navigate() {
    stop();
    const hash = location.hash.slice(1);
    activeView = Object.hasOwn(views, hash) ? hash : "run";
    for (const [id, selector] of Object.entries(views)) {
        $(selector).hidden = id !== activeView;
        const link = $('nav a[href="#' + id + '"]');
        if (id === activeView) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    }
    if (activeView === "source") $$("[data-file]").forEach(showFile);
    window.scrollTo(0, 0);
}

$$("[data-scenario]").forEach(button => button.addEventListener("click", () => {
    scenario = button.dataset.scenario;
    execute(false);
}));
$("#run-demo").addEventListener("click", () => {
    if (timer !== null) stop();
    else if (run && paused && cursor < frames.length - 1) play();
    else execute(true);
});
$("#prev").addEventListener("click", () => selectStep(current - 1));
$("#next").addEventListener("click", () => selectStep(current + 1));
$("#prev-line").addEventListener("click", () => selectLine(cursor - 1));
$("#next-line").addEventListener("click", () => selectLine(cursor + 1));
$("#seek").addEventListener("input", event => selectLine(event.target.valueAsNumber - 1));
$("#speed").addEventListener("change", () => {
    if (timer === null) return;
    stop();
    play();
});
window.addEventListener("keydown", event => {
    if (activeView !== "run" || !run || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest("select, textarea, input:not(#seek), [contenteditable]")) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const delta = event.key === "ArrowRight" ? 1 : -1;
        if (event.shiftKey) selectStep(current + delta);
        else selectLine(cursor + delta);
    }
});
$("#copy-code").addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(currentSnippet);
        notify("Đã sao chép đoạn mã.");
    } catch {
        notify("Trình duyệt chặn sao chép. Hãy chọn đoạn mã rồi nhấn Ctrl+C.");
    }
});
$("#screen").hidden = !document.fullscreenEnabled;
$("#screen").addEventListener("click", async () => {
    try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
    } catch {
        notify("Không thể mở toàn màn hình. Bạn có thể dùng phím F11.");
    }
});
document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement) labelControl($("#screen"), "shrink", "Thoát trình chiếu");
    else labelControl($("#screen"), "expand", "Trình chiếu");
});
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
window.addEventListener("hashchange", navigate);
navigate();
execute(false);
