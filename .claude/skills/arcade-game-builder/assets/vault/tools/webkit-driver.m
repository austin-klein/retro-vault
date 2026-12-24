// A small WebKit window for tools/engine-check.mjs: the engine Safari uses, on any Mac, with nothing to download.
// It reads one JSON command per line and answers each with one JSON line:
//   {"id":1,"cmd":"open","url":"...","w":390,"h":844,"init":"js to run before the page's own"}
//   {"id":2,"cmd":"eval","js":"return 1+1"}     {"id":3,"cmd":"shot","file":"/path/picture.png"}
// The window sits off the screen and never takes the keyboard. What pages save is thrown away at the end.
// engine-check.mjs builds it:  clang -fobjc-arc -framework Cocoa -framework WebKit tools/webkit-driver.m -o <temp file>
#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>

@interface Driver : NSObject <WKNavigationDelegate>
@property(strong) WKWebView *web;
@property(strong) NSWindow *win;
@property(strong) NSNumber *opening;
@end

@implementation Driver
- (void)say:(NSNumber *)n value:(id)value error:(NSString *)error {
  NSDictionary *o = error ? @{@"id" : n, @"error" : error} : @{@"id" : n, @"value" : value ?: NSNull.null};
  if (![NSJSONSerialization isValidJSONObject:o]) o = @{@"id" : n, @"error" : @"unreadable answer"};
  NSMutableData *d = [[NSJSONSerialization dataWithJSONObject:o options:0 error:nil] mutableCopy];
  [d appendBytes:"\n" length:1];
  [NSFileHandle.fileHandleWithStandardOutput writeData:d];
}
- (void)run:(NSDictionary *)c {
  NSNumber *n = c[@"id"] ?: @0;
  NSString *cmd = c[@"cmd"];
  if ([cmd isEqual:@"open"]) {
    NSRect r = NSMakeRect(-9000, 0, [c[@"w"] doubleValue], [c[@"h"] doubleValue]);
    [self.win orderOut:nil];
    WKWebViewConfiguration *cfg = [WKWebViewConfiguration new];
    static WKWebsiteDataStore *store;
    if (!store) store = WKWebsiteDataStore.nonPersistentDataStore;
    cfg.websiteDataStore = store;
    cfg.mediaTypesRequiringUserActionForPlayback = WKAudiovisualMediaTypeNone;
    if (c[@"init"])
      [cfg.userContentController addUserScript:[[WKUserScript alloc] initWithSource:c[@"init"]
                                                                      injectionTime:WKUserScriptInjectionTimeAtDocumentStart
                                                                   forMainFrameOnly:NO]];
    self.web = [[WKWebView alloc] initWithFrame:NSMakeRect(0, 0, r.size.width, r.size.height) configuration:cfg];
    self.web.navigationDelegate = self;
    // keep drawing although nobody can see the window
    SEL seen = NSSelectorFromString(@"_setWindowOcclusionDetectionEnabled:");
    if ([self.web respondsToSelector:seen])
      ((void (*)(id, SEL, BOOL))[self.web methodForSelector:seen])(self.web, seen, NO);
    self.win = [[NSWindow alloc] initWithContentRect:r styleMask:NSWindowStyleMaskBorderless backing:NSBackingStoreBuffered defer:NO];
    self.win.releasedWhenClosed = NO;
    self.win.contentView = self.web;
    [self.win orderBack:nil];
    self.opening = n;
    [self.web loadRequest:[NSURLRequest requestWithURL:[NSURL URLWithString:c[@"url"]]]];
  } else if (!self.web) {
    [self say:n value:nil error:@"no page is open"];
  } else if ([cmd isEqual:@"eval"]) {
    [self.web callAsyncJavaScript:c[@"js"]
                        arguments:@{}
                          inFrame:nil
                   inContentWorld:WKContentWorld.pageWorld
                completionHandler:^(id v, NSError *e) {
                  [self say:n value:v error:e ? (e.userInfo[@"WKJavaScriptExceptionMessage"] ?: e.localizedDescription) : nil];
                }];
  } else if ([cmd isEqual:@"shot"]) {
    [self.web takeSnapshotWithConfiguration:nil
                          completionHandler:^(NSImage *img, NSError *e) {
                            NSData *t = img.TIFFRepresentation;
                            NSData *png = t ? [[NSBitmapImageRep imageRepWithData:t] representationUsingType:NSBitmapImageFileTypePNG
                                                                                                 properties:@{}]
                                            : nil;
                            [png writeToFile:c[@"file"] atomically:YES];
                            [self say:n value:@(png != nil) error:nil];
                          }];
  } else
    [self say:n value:nil error:@"unknown command"];
}
- (void)opened:(NSString *)error {
  if (!self.opening) return;
  NSNumber *n = self.opening;
  self.opening = nil;
  [self say:n value:@YES error:error];
}
- (void)webView:(WKWebView *)w didFinishNavigation:(WKNavigation *)n {
  [self opened:nil];
}
- (void)webView:(WKWebView *)w didFailNavigation:(WKNavigation *)n withError:(NSError *)e {
  [self opened:e.localizedDescription];
}
- (void)webView:(WKWebView *)w didFailProvisionalNavigation:(WKNavigation *)n withError:(NSError *)e {
  [self opened:e.localizedDescription];
}
@end

int main(void) {
  @autoreleasepool {
    NSApplication *app = NSApplication.sharedApplication;
    app.activationPolicy = NSApplicationActivationPolicyAccessory;
    Driver *d = [Driver new];
    dispatch_async(dispatch_get_global_queue(0, 0), ^{
      char *line = NULL;
      size_t cap = 0;
      ssize_t len;
      while ((len = getline(&line, &cap, stdin)) > 0) {
        NSDictionary *c = [NSJSONSerialization JSONObjectWithData:[NSData dataWithBytes:line length:len] options:0 error:nil];
        if (c) dispatch_async(dispatch_get_main_queue(), ^{ [d run:c]; });
      }
      exit(0); // the checks have finished, or stopped
    });
    [app run];
  }
  return 0;
}
