// Растеризує вихідні SVG іконки й splash у PNG точних розмірів.
// Запуск з кореня проєкту (інтерпретатор swift падає в AppKit, тому компілюємо):
//   swiftc -O scripts/render-icons.swift -o /tmp/render-icons && /tmp/render-icons
// Джерела й правила — assets/images/app/source/README.md; іконки швидких дій —
// assets/images/quick-actions/source
import AppKit

struct Job {
  let svg: String
  let png: String
  let width: Int
  let height: Int
  // PNG без альфа-каналу (для зображень на весь кадр без прозорості)
  let opaque: Bool

  init(svg: String, png: String, size: Int) {
    self.init(svg: svg, png: png, width: size, height: size)
  }

  init(svg: String, png: String, width: Int, height: Int, opaque: Bool = false) {
    self.svg = svg
    self.png = png
    self.width = width
    self.height = height
    self.opaque = opaque
  }
}

// Шляхи від кореня проєкту
let app = "assets/images/app"
let quickActions = "assets/images/quick-actions"
let jobs = [
  Job(svg: "\(app)/source/icon-full.svg", png: "\(app)/icon.png", size: 1024),
  Job(svg: "\(app)/source/android-background.svg", png: "\(app)/android-icon-background.png", size: 1024),
  Job(svg: "\(app)/source/android-foreground.svg", png: "\(app)/android-icon-foreground.png", size: 1024),
  Job(svg: "\(app)/source/android-monochrome.svg", png: "\(app)/android-icon-monochrome.png", size: 1024),
  Job(svg: "\(app)/source/splash-mark.svg", png: "\(app)/splash-icon.png", size: 1024),
  // Повноекранний системний splash iOS: 402×874 pt @3x, градієнт накладки й
  // знак. Без альфа-каналу: прозорість на весь кадр не потрібна, а launch
  // screen бере менше памʼяті
  Job(svg: "\(app)/source/splash-full-ios.svg", png: "\(app)/splash-full-ios.png", width: 1206, height: 2622, opaque: true),
  // Передній план іконок швидких дій Android (тло — колір у плагіні expo-quick-actions)
  Job(svg: "\(quickActions)/source/object.svg", png: "\(quickActions)/object.png", size: 1024),
  Job(svg: "\(quickActions)/source/bill.svg", png: "\(quickActions)/bill.png", size: 1024),
  Job(svg: "\(quickActions)/source/outages.svg", png: "\(quickActions)/outages.png", size: 1024),
  Job(svg: "\(quickActions)/source/analytics.svg", png: "\(quickActions)/analytics.png", size: 1024),
]

func render(_ job: Job) throws {
  let url = URL(fileURLWithPath: job.svg)
  guard let image = NSImage(contentsOf: url) else {
    throw NSError(domain: "render", code: 1, userInfo: [NSLocalizedDescriptionKey: "cannot read \(job.svg)"])
  }
  guard let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: job.width, pixelsHigh: job.height,
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true,
    isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)
  else { throw NSError(domain: "render", code: 2) }
  rep.size = NSSize(width: job.width, height: job.height)
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  let rect = NSRect(x: 0, y: 0, width: job.width, height: job.height)
  image.draw(in: rect, from: .zero, operation: .sourceOver, fraction: 1)
  NSGraphicsContext.restoreGraphicsState()
  let output = URL(fileURLWithPath: job.png)
  if job.opaque {
    try writeOpaquePNG(rep, to: output)
  } else {
    guard let data = rep.representation(using: .png, properties: [:]) else {
      throw NSError(domain: "render", code: 3)
    }
    try data.write(to: output)
  }
  print("\(job.svg) -> \(job.png) \(job.width)×\(job.height)px")
}

// Перемальовує RGBA у контекст без альфи й пише PNG RGB
func writeOpaquePNG(_ rep: NSBitmapImageRep, to url: URL) throws {
  guard let source = rep.cgImage,
    let context = CGContext(
      data: nil, width: source.width, height: source.height, bitsPerComponent: 8,
      bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!,
      bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)
  else { throw NSError(domain: "render", code: 4) }
  context.draw(source, in: CGRect(x: 0, y: 0, width: source.width, height: source.height))
  guard let opaque = context.makeImage(),
    let destination = CGImageDestinationCreateWithURL(url as CFURL, "public.png" as CFString, 1, nil)
  else { throw NSError(domain: "render", code: 5) }
  CGImageDestinationAddImage(destination, opaque, nil)
  guard CGImageDestinationFinalize(destination) else { throw NSError(domain: "render", code: 6) }
}

do {
  for job in jobs { try render(job) }
} catch {
  FileHandle.standardError.write("render-icons: \(error.localizedDescription)\n".data(using: .utf8)!)
  exit(1)
}
