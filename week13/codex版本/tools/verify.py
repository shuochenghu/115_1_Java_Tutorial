from html.parser import HTMLParser
from pathlib import Path
import re
from subprocess import run
from tempfile import TemporaryDirectory


WEEK = Path(__file__).resolve().parents[1]
STARTUP = "尚未完成。請依講義完成 A1～A3，再啟用對應輸出。"
CLASSROOM = (
    "A1 P06=true\n"
    "A1 P03=false\n"
    "迴圈 3 頁=[P06, P02, P01]\n"
    "Stream 3 頁=[P06, P02, P01]\n"
    "Stream 5 頁=[P02]\n"
    "Stream 空來源=[]\n"
)
HOMEWORK = "總頁數 3 頁=11\n總頁數 5 頁=5\n總頁數 空來源=0\n"
REPORT_CASES = (
    "通過 固定資料／門檻 1\n"
    "通過 固定資料／門檻 3\n"
    "通過 固定資料／門檻 5\n"
    "通過 重複查詢／門檻 3\n"
    "通過 來源內容與順序\n"
    "通過 空來源\n"
    "通過 全部退件\n"
    "通過 全部低於門檻\n"
    "通過 同一 ID 可出現多筆\n"
)


def invoke(args):
    result = run(args, capture_output=True, encoding="utf-8", timeout=25, cwd=WEEK)
    if result.returncode or result.stderr:
        raise RuntimeError(f"{args}\n{result.stdout}{result.stderr}")
    return result.stdout


def check_output(label, expected, actual):
    if expected != actual:
        raise AssertionError(f"{label}\n預期:\n{expected}\n實際:\n{actual}")


def build_and_check(output, sources, main, expected):
    output.mkdir()
    invoke(["javac", "-encoding", "UTF-8", "-Xlint:all", "-d", str(output),
            *map(str, sources)])
    check_output(f"{output.name} / {main}", expected, run_main(output, main))


def run_main(output, main):
    return invoke(["java", "-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8",
                   "-cp", str(output), main])


def read(relative):
    return (WEEK / relative).read_text(encoding="utf-8")


def answer_block(code, label):
    pattern = rf"(?m)(?<=// BEGIN {label}\n).*?(?=^        // END {label}$)"
    match = re.search(pattern, code, re.DOTALL)
    if match is None:
        raise AssertionError(f"找不到 {label} 內容")
    return match.group()


def fill_label(code, teacher, label):
    code = code.replace(answer_block(code, label), answer_block(teacher, label), 1)
    activation = re.compile(rf"(        // {label} [^\n]+\n)((?:        // [^\n]+\n)+)")
    code, count = activation.subn(
        lambda match: match[1] + re.sub(r"(?m)^        // ", "        ", match[2]), code
    )
    if count != 1:
        raise AssertionError(f"找不到唯一的 {label} 啟用區塊")
    return code


def check_code(tmp):
    demo = tmp / "examples"
    # PredicateFunctionDemo 使用課堂的資料類別，所以和 starter 的 PrintRequest 一起編譯。
    build_and_check(demo, [*sorted((WEEK / "examples").glob("*.java")),
                           WEEK / "starter/PrintRequest.java"], "RunnableDemo",
                    "已準備兩個工作\n具名類別：準備報表\nLambda：準備報表\n示範結束\n")
    check_output("有參數的 Lambda", "已建立兩個 Lambda\nP04 已受理=true\nP03 已受理=false\nP03 頁數=5\n",
                 run_main(demo, "PredicateFunctionDemo"))
    check_output("數值管線", "標籤=[5 頁, 4 頁]\n原清單總頁數=12\n",
                 run_main(demo, "StreamPipelineDemo"))

    starter_files = sorted((WEEK / "starter").glob("*.java"))
    build_and_check(tmp / "starter", starter_files, "PrintReport", STARTUP + "\n")
    if read("starter/PrintRequest.java") != read("teacher/PrintRequest.java"):
        raise AssertionError("兩個資料類別不一致")

    teacher_files = [*sorted((WEEK / "teacher").glob("*.java")), WEEK / "tools/ReportChecks.java"]
    teacher_out = tmp / "teacher"
    build_and_check(teacher_out, teacher_files, "PrintReport", CLASSROOM + HOMEWORK)
    check_output("教師答案案例", REPORT_CASES, run_main(teacher_out, "ReportChecks"))

    teacher = read("teacher/PrintReport.java")
    code = read("starter/PrintReport.java")
    solution_dir = tmp / "completed_source"
    solution_dir.mkdir()
    solution = solution_dir / "PrintReport.java"
    for label, count in (("A1", 2), ("A2", 3), ("A3", 6)):
        code = fill_label(code, teacher, label)
        expected = "".join(CLASSROOM.splitlines(keepends=True)[:count])
        if label == "A3":
            code = code.replace(f'        System.out.println("{STARTUP}");\n', "", 1)
        else:
            expected += STARTUP + "\n"
        solution.write_text(code, encoding="utf-8")
        build_and_check(tmp / label, [solution, WEEK / "starter/PrintRequest.java"],
                        "PrintReport", expected)

    homework = re.search(
        r"(?ms)^    public static long totalApprovedPagesAtLeast\(.*?^    \}\n", teacher
    )
    if homework is None:
        raise AssertionError("找不到作業方法")
    location = code.index("    static List<PrintRequest> sampleRequests()")
    code = code[:location] + homework.group() + "\n" + code[location:]
    homework_output = re.findall(r'^        System\.out\.println\("總頁數 .+$', teacher, re.MULTILINE)
    location = code.index("\n    }\n")
    code = code[:location] + "\n" + "\n".join(homework_output) + code[location:]
    solution.write_text(code, encoding="utf-8")
    completed_out = tmp / "completed"
    build_and_check(completed_out, [solution, WEEK / "starter/PrintRequest.java",
                                    WEEK / "tools/ReportChecks.java"],
                    "PrintReport", CLASSROOM + HOMEWORK)
    check_output("完成 starter 後加入作業", REPORT_CASES,
                 run_main(completed_out, "ReportChecks"))

    model = WEEK / "starter/PrintRequest.java"
    candidate = WEEK / "ai/AiCandidate.java"
    build_and_check(tmp / "ai_original", [model, candidate], "AiCandidate",
                    "候選 3 頁=[P02]\n候選 5 頁=[]\n候選 空來源=[]\n")
    original = candidate.read_text(encoding="utf-8")
    before = "request.getPages() > minPages"
    if original.count(before) != 1:
        raise AssertionError("模擬錯誤必須能精確定位到一個比較運算子")
    repaired_file = solution_dir / candidate.name
    repaired_file.write_text(original.replace(before, "request.getPages() >= minPages"),
                             encoding="utf-8")
    build_and_check(tmp / "ai_repaired", [model, repaired_file], "AiCandidate",
                    "候選 3 頁=[P06, P02, P01]\n候選 5 頁=[P02]\n候選 空來源=[]\n")


class SlideCounter(HTMLParser):
    def __init__(self):
        super().__init__()
        self.count = 0

    def handle_starttag(self, tag, attrs):
        if tag == "svg" and "data-marpit-svg" in dict(attrs):
            self.count += 1


def check_files():
    for path in WEEK.rglob("*"):
        if not path.is_file() or path.suffix not in {".md", ".java", ".py"}:
            continue
        content = path.read_text(encoding="utf-8")
        if not content.endswith("\n") or any(s.rstrip() != s for s in content.splitlines()):
            raise AssertionError(f"請檢查行尾格式：{path}")
        if path.suffix == ".java":
            declaration = re.search(r"(?m)^public (?:final )?class (\w+)", content)
            if declaration is None or declaration[1] != path.stem:
                raise AssertionError(f"檔名與 public class 不符：{path}")
        if path.suffix != ".md":
            continue
        if len(re.findall(r"(?m)^\x60{3}.*$", content)) % 2:
            raise AssertionError(f"程式區塊未成對：{path}")
        for href in re.findall(r"\[[^\]\n]+\]\(([^)\n]+)\)", content):
            if "://" in href or href.startswith("#"):
                continue
            relative, _, anchor = href.partition("#")
            target = path.parent / relative
            if not target.is_file():
                raise AssertionError(f"{path.name} 的檔案連結無法使用：{href}")
            if anchor and target.suffix == ".md":
                headers = re.findall(r"(?m)^#+ (.+)$", target.read_text(encoding="utf-8"))
                ids = [re.sub(r"[^\w -]", "", title.lower()).replace(" ", "-") for title in headers]
                if anchor not in ids:
                    raise AssertionError(f"{path.name} 的標題連結無法使用：{href}")

    slides = read("week13_slides_codex.md").split("\n---\n")[1:]
    for number, slide in enumerate(slides, 1):
        if not re.search(r"<!-- (?!_class:)[\s\S]+?-->", slide):
            raise AssertionError(f"第 {number} 頁缺少講者備註")
    parser = SlideCounter()
    parser.feed(read("week13_slides_codex.html"))
    if not slides or parser.count != len(slides):
        raise AssertionError(f"Marp 原稿與 HTML 頁數：{len(slides)} vs {parser.count}")
    print(f"文件檢查通過。投影片 {parser.count} 頁。")


if __name__ == "__main__":
    with TemporaryDirectory(prefix="java_week13_") as directory:
        check_code(Path(directory))
    print("Java 範例、A1～A3 完成路徑、教師案例、作業與 AI 重測通過。")
    check_files()
