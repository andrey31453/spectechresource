import Foundation
import PDFKit

let path = CommandLine.arguments[1]
guard let doc = PDFDocument(url: URL(fileURLWithPath: path)) else {
    FileHandle.standardError.write("cannot open pdf\n".data(using: .utf8)!)
    exit(1)
}
FileHandle.standardError.write("pages=\(doc.pageCount) locked=\(doc.isLocked)\n".data(using: .utf8)!)
var out = ""
for i in 0..<doc.pageCount {
    guard let p = doc.page(at: i) else { continue }
    let b = p.bounds(for: .mediaBox)
    out += "===== PAGE \(i + 1) bounds=\(Int(b.width))x\(Int(b.height)) =====\n"
    out += (p.string ?? "<nil>")
    out += "\n"
}
print(out)
