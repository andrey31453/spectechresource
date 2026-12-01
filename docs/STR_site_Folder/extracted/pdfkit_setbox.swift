import Foundation
import PDFKit
import AppKit

let a = CommandLine.arguments
// setbox <in.pdf> <out.pdf> x y w h   (PDF bottom-left coords)
guard let doc = PDFDocument(url: URL(fileURLWithPath: a[1])), let page = doc.page(at: 0) else { exit(1) }
let box = CGRect(x: Double(a[3])!, y: Double(a[4])!, width: Double(a[5])!, height: Double(a[6])!)
page.setBounds(box, for: .mediaBox)
page.setBounds(box, for: .cropBox)
doc.write(to: URL(fileURLWithPath: a[2]))
FileHandle.standardError.write("wrote \(a[2]) box=\(box)\n".data(using: .utf8)!)
