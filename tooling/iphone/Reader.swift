// A reader of the example site in Safari, on a simulated iPhone: one big swipe to the end of a page, a tap on what
// comes next, often while the page still glides. Built, run and read by `check.ts`, whose header says why.
// Each event is a line of JSON after `READER `.
import XCTest

final class Reader: XCTestCase {
  struct Page {
    var title = ""
    var top = CGFloat(0)
    var links: [(label: String, frame: CGRect)] = []
  }

  static let given = ProcessInfo.processInfo.environment
  let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
  let site = given["READER_SITE"] ?? ""
  let steps = Int(given["READER_STEPS"] ?? "") ?? 6
  let looks = (given["READER_LOOKS"] ?? "").split(separator: "|").map { $0.split(separator: "+").map(String.init) }
  let labels = (try? JSONDecoder().decode([String: String].self, from: Data((given["READER_LABELS"] ?? "{}").utf8))) ?? [:]
  var seed = UInt64(given["READER_SEED"] ?? "") ?? 1
  /// Where the top of a page stands when it is not scrolled, under Safari's own bars.
  var home = CGFloat(0)

  var web: XCUIElement { safari.webViews.firstMatch }

  override class func setUp() {
    // XCTest waits for the page to stand still around each touch, some 3 seconds; a reader taps while it glides.
    // Private to XCTest: without them the walk is slower, and still right.
    guard let type = NSClassFromString("XCUIApplicationProcess") else { return }

    for name in ["shouldSkipPreEventQuiescence", "shouldSkipPostEventQuiescence"] {
      guard let method = class_getInstanceMethod(type, NSSelectorFromString(name)) else { continue }
      let yes: @convention(block) (AnyObject) -> Bool = { _ in true }
      method_setImplementation(method, imp_implementationWithBlock(yes))
    }
  }

  override func setUp() {
    continueAfterFailure = true
    safari.terminate()
    safari.launch()
  }

  func say(_ kind: String, _ data: [String: Any] = [:]) {
    let event = data.merging(["kind": kind]) { _, new in new }
    if let json = try? JSONSerialization.data(withJSONObject: event, options: .sortedKeys) {
      print("READER \(String(decoding: json, as: UTF8.self))")
    }
  }

  func text(_ key: String) -> String { labels[key] ?? key }

  func pause(_ seconds: Double) { RunLoop.current.run(until: Date().addingTimeInterval(seconds)) }

  /// The same walk for the same seed, on any machine.
  func random() -> Double {
    seed = seed &* 6364136223846793005 &+ 1442695040888963407
    return Double(seed >> 33) / Double(1 << 31)
  }

  /// The page as it is right now, read once: its title, how far it is scrolled, its links.
  func read() -> Page? {
    guard let root = try? web.snapshot() else { return nil }
    var page = Page()

    func visit(_ node: XCUIElementSnapshot) {
      if page.title.isEmpty, node.elementType == .other, node.label.lowercased().contains(text("site")), node.frame.height > 300 {
        page.title = node.label
        page.top = node.frame.minY
      }
      if node.elementType == .link, !node.label.isEmpty { page.links.append((node.label, node.frame)) }
      node.children.forEach(visit)
    }

    visit(root)
    return page.title.isEmpty ? nil : page
  }

  func until(_ seconds: Double, _ done: (Page) -> Bool) -> Page? {
    let end = Date().addingTimeInterval(seconds)
    repeat { if let page = read(), done(page) { return page } } while Date() < end
    return nil
  }

  func at(_ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
    safari.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y))
  }

  func swipe(_ speed: CGFloat = 16000) {
    let height = safari.frame.height
    at(200, height * 0.85).press(
      forDuration: 0.01, thenDragTo: at(200, height * 0.1), withVelocity: XCUIGestureVelocity(rawValue: speed),
      thenHoldForDuration: 0)
  }

  func open(_ path: String) -> Page? {
    guard let url = URL(string: site + path) else { return nil }
    safari.open(url)
    return until(30) { !$0.links.isEmpty }
  }

  /// Taps a link as soon as it shows, again when the first tap only stopped the page, then says where the next opened.
  func follow(_ why: String, _ from: Page, _ pick: (Page) -> CGRect?) {
    let height = safari.frame.height
    let shown: (Page) -> Bool = { page in pick(page).map { $0.midY > 110 && $0.midY < height * 0.9 } ?? false }
    var found = until(2, shown)

    // A page longer than one swipe, or a swipe that a table or a block of code took.
    for _ in 0..<3 where found == nil {
      swipe()
      found = until(1.5, shown)
    }

    guard let seen = found, var frame = pick(seen) else { return say("skipped", ["by": why, "why": "the link never showed"]) }
    var next: Page?

    for _ in 0..<3 {
      at(frame.midX, frame.midY).tap()
      next = until(1.6) { $0.title != from.title }
      if next != nil { break }
      if let page = read(), let again = pick(page) { frame = again }
    }

    guard var opened = next else { return say("skipped", ["by": why, "why": "the tap opened nothing"]) }
    var tops: [Int] = []
    let end = Date().addingTimeInterval(0.9)

    repeat {
      if let page = read(), tops.last != Int(home - page.top) {
        tops.append(Int(home - page.top))
        opened = page
      }
    } while Date() < end

    let good = tops.last.map { abs($0) <= 6 } ?? false
    say("opened", ["by": why, "from": from.title, "to": opened.title, "positions": tops, "good": good])

    if !good {
      let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
      shot.name = "\(why): \(opened.title)"
      shot.lifetime = .keepAlways
      add(shot)
    }
  }

  /// Chooses a layout and a brightness. iOS takes the choices of this dialog for switches.
  func choose(_ look: [String]) {
    let trigger = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", text("appearance"))).firstMatch
    at(trigger.frame.midX, trigger.frame.midY).tap()

    for option in look {
      let choice = web.switches[option].firstMatch
      guard choice.waitForExistence(timeout: 5) else {
        say("missing", ["option": option, "look": look.joined(separator: "+")])
        continue
      }
      choice.tap()
      pause(0.4)
      say("look", ["option": option, "chosen": "\(choice.value ?? "")" == "1"])
    }

    web.buttons[text("close")].firstMatch.tap()
    pause(0.4)
  }

  func back(_ from: Page) {
    let button = safari.buttons["BackButton"].firstMatch

    if button.exists && button.isHittable {
      button.tap()
    } else {
      let middle = safari.frame.height / 2
      at(0, middle).press(forDuration: 0.1, thenDragTo: at(380, middle), withVelocity: 900, thenHoldForDuration: 0.05)
    }

    pause(0.8)
    let page = read()
    say("back", ["from": from.title, "to": page?.title ?? "", "position": Int(home - (page?.top ?? home))])
  }

  func testWalk() {
    for look in looks {
      guard let first = open("/") else {
        say("lost", ["why": "\(site) did not open"])
        return
      }

      // The top is where a page just loaded stays, once Safari's bars are in place.
      pause(1.5)
      home = read()?.top ?? first.top
      choose(look)
      swipe()
      follow("last button", first) { page in page.links.last { $0.label == self.text("start") }?.frame }

      for step in 1..<max(steps, 2) {
        guard let page = until(5, { _ in true }) else {
          say("lost", ["why": "the page can no longer be read"])
          return
        }

        let has = { (key: String) in page.links.contains { $0.label.hasPrefix(self.text(key)) } }
        let pager = { (key: String) in { (page: Page) in page.links.first { $0.label.hasPrefix(self.text(key)) }?.frame } }
        let dice = random()

        if dice < 0.5, has("next") {
          swipe()
          follow("next", page, pager("next"))
        } else if dice < 0.6, has("previous") {
          swipe()
          follow("previous", page, pager("previous"))
        } else if dice < 0.7, step > 2 {
          back(page)
        } else if dice < 0.85 {
          let names = [text("home"), text("docs"), text("blog")]
          let name = names[Int(random() * Double(names.count))]
          swipe()
          follow("footer, \(name)", page) { page in page.links.last { $0.label == name }?.frame }
        } else {
          swipe(1500 + 5000 * CGFloat(random()))
          pause(0.3)
          let shown = (read()?.links ?? []).filter { $0.frame.midY > 140 && $0.frame.midY < safari.frame.height * 0.85 }
          let inside = shown.filter { $0.label != "GitHub" && !$0.label.hasPrefix(text("skip")) }
          guard !inside.isEmpty else { continue }
          let label = inside[Int(random() * Double(inside.count))].label
          follow("link, \(label)", page) { page in page.links.last { $0.label == label }?.frame }
        }

        // A link led out of the site.
        if read() == nil { _ = open("/docs") }
      }
    }

    say("end")
  }
}
