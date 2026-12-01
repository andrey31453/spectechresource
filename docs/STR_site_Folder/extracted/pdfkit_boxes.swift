import Foundation
import PDFKit
import AppKit

let path = CommandLine.arguments[1]
guard let doc = PDFDocument(url: URL(fileURLWithPath: path)), let page = doc.page(at: 0) else {
    exit(1)
}
// page height for flipping coordinates (PDFKit origin bottom-left)
let pb = page.bounds(for: .mediaBox)
func line(_ s: PDFSelection) -> String {
    let b = s.bounds(for: page)
    // convert to top-left origin like Illustrator
    let top = pb.height - b.maxY
    return String(format: "x=%.0f y=%.0f w=%.0f h=%.0f  %@", b.minX, top, b.width, b.height, s.string ?? "")
}
if let whole = page.selection(for: page.bounds(for: .mediaBox)) {
    let lines = whole.selectionsByLine()
    print("=== LINES (\(lines.count)) ===")
    for s in lines { print(line(s)) }
}
// Also dump per-character bounds around the first heading
if let sel = page.selection(for: NSRange(location: 0, length: min(8, (page.string as NSString?)?.length ?? 0))) {
    print("=== first-8-chars selection bounds ===")
    print(line(sel))
}
print("=== annotations/meta ===")
print("page.string length = \((page.string as NSString? ?? "").length)")
