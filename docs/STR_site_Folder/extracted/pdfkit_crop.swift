import Foundation
import PDFKit
import CoreGraphics
import AppKit

let args = CommandLine.arguments
// usage: crop <in.ai> <out.pdf> <out.png> x y w h   (x,y TopLeft-origin, w,h)
let srcPath = args[1], outPDF = args[2], outPNG = args[3]
let x = Double(args[4])!, yTop = Double(args[5])!, w = Double(args[6])!, h = Double(args[7])!

guard let doc = PDFDocument(url: URL(fileURLWithPath: srcPath)), let page = doc.page(at: 0) else { exit(1) }
let media = page.bounds(for: .mediaBox)
let canvasH = media.height
// convert top-left rect to PDF (bottom-left) coords
let rect = CGRect(x: x, y: canvasH - (yTop + h), width: w, height: h)

// --- vector-preserving cropped PDF (clips to rect) ---
var mb = CGRect(x: 0, y: 0, width: w, height: h)
let consumer = CGDataConsumer(url: URL(fileURLWithPath: outPDF) as CFURL)!
let ctx = CGContext(consumer: consumer, mediaBox: &mb, nil)!
ctx.beginPDFPage(nil)
ctx.translateBy(x: -rect.minX, y: -rect.minY)
page.draw(with: .mediaBox, to: ctx)
ctx.endPDFPage()
ctx.closePDF()

// --- PNG render at scale ---
let scale = 4.0
let pw = Int(w * scale), ph = Int(h * scale)
let cs = CGColorSpaceCreateDeviceRGB()
let bmp = CGContext(data: nil, width: pw, height: ph, bitsPerComponent: 8, bytesPerRow: 0,
                     space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
bmp.clear(CGRect(x: 0, y: 0, width: pw, height: ph))
bmp.scaleBy(x: scale, y: scale)
bmp.translateBy(x: -rect.minX, y: -rect.minY)
page.draw(with: .mediaBox, to: bmp)
if let img = bmp.makeImage() {
    let rep = NSBitmapImageRep(cgImage: img)
    if let png = rep.representation(using: .png, properties: [:]) {
        try? png.write(to: URL(fileURLWithPath: outPNG))
    }
}
FileHandle.standardError.write("ok rect=\(rect) scale=\(scale) png=\(pw)x\(ph)\n".data(using: .utf8)!)
