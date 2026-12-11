import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

// 類別：AiCandidate（模擬 AI 建議，供 A4 審查）
// 意義：教師編寫的「模擬 AI 回覆」，把報表的 Stream 版本寫好交給學生。它可以編譯、也能執行，
//       但不一定符合講義列出的四條需求。
// 作用：供 A4 重現邊界錯誤。請把這個檔和 PrintRequest.java 的副本放進 ai-check/ 單獨操作，
//       先寫下自己的預期，再執行比對；修改只在副本上做，不要改到自己 src 裡的程式。
public class AiCandidate {
    // main：用和課堂相同的三個案例執行候選程式：固定六筆門檻 3、門檻 5，以及空清單。
    public static void main(String[] args) {
        List<PrintRequest> requests = sampleRequests();
        System.out.println("候選 3 頁=" + idsByStream(requests, 3));
        System.out.println("候選 5 頁=" + idsByStream(requests, 5));
        System.out.println("候選 空來源=" + idsByStream(Collections.emptyList(), 3));
    }

    // idsByStream：候選程式提出的報表寫法。需求是「已受理且頁數至少為門檻」，
    // 請拿自己的預期清單逐筆比對它的輸出，再判斷要採納、拒絕或修改。
    static List<String> idsByStream(List<PrintRequest> requests, int minPages) {
        return requests.stream()
                .filter(request -> request.isApproved() && request.getPages() > minPages)
                .map(request -> request.getId())
                .collect(Collectors.toList());
    }

    // sampleRequests：與課堂相同的固定六筆資料，讓候選程式的輸出可以直接和自己的結果對照。
    static List<PrintRequest> sampleRequests() {
        return Arrays.asList(
                new PrintRequest("P04", 2, true),
                new PrintRequest("P06", 3, true),
                new PrintRequest("P03", 5, false),
                new PrintRequest("P02", 5, true),
                new PrintRequest("P05", 1, true),
                new PrintRequest("P01", 3, true));
    }
}
