import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

// og-card <master.png> <salida.png>: 1200x630, fondo #faf5e9, franja inferior #ffe4b5 de 12 px,
// sujeto a partir del 55% del ancho, de la cabeza a justo debajo de los brazos cruzados.
let a = CommandLine.arguments
let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil)!
let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
let W = 1200, H = 630, strip = 12, topMargin = 20
// Caja del sujeto por alfa.
let cs = CGColorSpaceCreateDeviceRGB()
let probe = CGContext(data: nil, width: img.width, height: img.height, bitsPerComponent: 8, bytesPerRow: img.width*4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
probe.draw(img, in: CGRect(x: 0, y: 0, width: img.width, height: img.height))
let px = probe.data!.assumingMemoryBound(to: UInt8.self)
var minX = img.width, maxX = 0, minY = img.height
for y in 0..<img.height { for x in 0..<img.width where px[(y*img.width+x)*4+3] > 128 { minX = min(minX,x); maxX = max(maxX,x); minY = min(minY,y) } }
// 1180 px: justo debajo de los brazos en profile-2026-original.png. Ajustalo si cambia la foto.
let visibleSrcH = 1180.0 - Double(minY)
let scale = Double(H - strip - topMargin) / visibleSrcH
let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W*4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.setFillColor(red: 0xfa/255, green: 0xf5/255, blue: 0xe9/255, alpha: 1); ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))
// Origen abajo-izquierda: la imagen se dibuja entera y lo que sobra por abajo queda bajo la franja.
let drawW = Double(img.width) * scale, drawH = Double(img.height) * scale
let x = Double(W) * 0.55 - Double(minX) * scale
let yTop = Double(topMargin) - Double(minY) * scale    // desde arriba
ctx.saveGState(); ctx.clip(to: CGRect(x: 0, y: strip, width: W, height: H - strip))
ctx.draw(img, in: CGRect(x: x, y: Double(H) - yTop - drawH, width: drawW, height: drawH))
ctx.restoreGState()
ctx.setFillColor(red: 0xff/255, green: 0xe4/255, blue: 0xb5/255, alpha: 1); ctx.fill(CGRect(x: 0, y: 0, width: W, height: strip))
let out = ctx.makeImage()!
let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, out, nil); CGImageDestinationFinalize(dest)
print("sujeto x \(Int(x + Double(minX)*scale))-\(Int(x + Double(maxX)*scale)) · escala \(String(format: "%.3f", scale))")
