import Foundation
import Vision
import CoreImage
import CoreImage.CIFilterBuiltins
import ImageIO
import UniformTypeIdentifiers

// recortar-foto <foto.jpg> <salida.png> <ancho> <alto>
// Quita el fondo con Vision (VNGenerateForegroundInstanceMaskRequest, macOS 14+) y encuadra de
// la cabeza al pie de la foto con la proporcion pedida.
let a = CommandLine.arguments
let input = URL(fileURLWithPath: a[1]), output = URL(fileURLWithPath: a[2])
let outW = CGFloat(Double(a[3])!), outH = CGFloat(Double(a[4])!)
let img = CIImage(contentsOf: input, options: [.applyOrientationProperty: true])!
let handler = VNImageRequestHandler(ciImage: img)
let req = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([req])
let obs = req.results!.first!
var mask = CIImage(cvPixelBuffer: try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: handler))
// Encoge el borde 2 px y lo suaviza: quita el halo azul del cielo que queda pegado al pelo.
let erode = CIFilter.morphologyMinimum(); erode.inputImage = mask; erode.radius = 2
let blur = CIFilter.gaussianBlur(); blur.inputImage = erode.outputImage!.clampedToExtent(); blur.radius = 1
mask = blur.outputImage!.cropped(to: img.extent)
let blend = CIFilter.blendWithMask()
blend.inputImage = img; blend.backgroundImage = CIImage.empty(); blend.maskImage = mask
let cut = blend.outputImage!.cropped(to: img.extent)
let ctx = CIContext()
// Caja del sujeto a partir de la mascara (CoreImage tiene el origen abajo).
let mcg = ctx.createCGImage(mask, from: img.extent, format: .RGBA8, colorSpace: CGColorSpaceCreateDeviceRGB())!
let w = mcg.width, h = mcg.height
let data = CFDataGetBytePtr(mcg.dataProvider!.data)!; let bpr = mcg.bytesPerRow
var minX = w, maxX = 0, minY = h, maxY = 0
for y in 0..<h { for x in 0..<w where data[y*bpr+x*4] > 128 { minX = min(minX,x); maxX = max(maxX,x); minY = min(minY,y); maxY = max(maxY,y) } }
print("sujeto (px desde arriba): x \(minX)-\(maxX), y \(minY)-\(maxY) de \(w)x\(h)")
// Encuadre como la foto actual: cabeza arriba con un margen, ancho del sujeto + aire, misma proporcion.
let top = CGFloat(minY) - 20
let cropH = CGFloat(h) - top
let cropW = cropH * outW / outH
let cx = CGFloat(minX + maxX) / 2
let rectTopLeft = CGRect(x: cx - cropW/2, y: top, width: cropW, height: cropH)
let rect = CGRect(x: rectTopLeft.minX, y: CGFloat(h) - rectTopLeft.maxY, width: cropW, height: cropH)
let scaled = cut.cropped(to: rect).transformed(by: CGAffineTransform(translationX: -rect.minX, y: -rect.minY)).transformed(by: CGAffineTransform(scaleX: outW/cropW, y: outH/cropH))
let cg = ctx.createCGImage(scaled, from: CGRect(x: 0, y: 0, width: outW, height: outH))!
let dest = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, cg, nil); CGImageDestinationFinalize(dest)
print("salida \(cg.width)x\(cg.height), recorte origen \(Int(cropW))x\(Int(cropH)) en x=\(Int(rectTopLeft.minX)) y=\(Int(top))")
