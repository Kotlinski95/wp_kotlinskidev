class MockXHR {
  static instances: MockXHR[] = [];
  method = "";
  url = "";
  headers: Record<string, string> = {};
  sentBody = "";
  onreadystatechange: (() => void) | null = null;
  readyState = 0;
  status = 0;
  responseText = "";

  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }

  setRequestHeader(name: string, value: string) {
    this.headers[name] = value;
  }

  send(body: string) {
    this.sentBody = body;
    MockXHR.instances.push(this);
  }

  respond(status: number, responseText: string) {
    this.status = status;
    this.readyState = 4;
    this.responseText = responseText;
    this.onreadystatechange?.();
  }
}

function setAjaxGlobal() {
  (window as unknown as { kotlinskidev_ajax?: unknown }).kotlinskidev_ajax = {
    ajaxurl: "/wp-admin/admin-ajax.php",
    nonce: "abc123",
  };
}

const flush = async (): Promise<void> => {
  for (let i = 0; i < 20; i += 1) {
    await Promise.resolve();
  }
};

function loadWithPostId(postId: number) {
  document.body.innerHTML = "";
  document.body.className = `postid-${postId}`;
  jest.resetModules();
  require("./page-views");
}

function grantStatisticsConsent() {
  document.dispatchEvent(
    new CustomEvent("cmplz_fire_categories", { detail: { categories: ["statistics"] } })
  );
}

describe("page-views.ts", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    localStorage.clear();
    MockXHR.instances = [];
    (global as unknown as { XMLHttpRequest: unknown }).XMLHttpRequest = MockXHR;
    Object.defineProperty(window, "scrollY", { writable: true, configurable: true, value: 0 });
    Object.defineProperty(document, "hidden", { writable: true, configurable: true, value: false });
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    delete (window as unknown as { kotlinskidev_ajax?: unknown }).kotlinskidev_ajax;
    document.body.className = "";
  });

  it("does nothing when kotlinskidev_ajax is not present on window", () => {
    document.body.className = "postid-5";
    jest.resetModules();

    expect(() => require("./page-views")).not.toThrow();
    expect(MockXHR.instances).toHaveLength(0);
  });

  it("does nothing when no post id can be determined", () => {
    setAjaxGlobal();
    document.body.className = "";
    jest.resetModules();

    require("./page-views");
    jest.advanceTimersByTime(10000);

    expect(MockXHR.instances).toHaveLength(0);
  });

  it("reads the post id from a meta tag when present", async () => {
    setAjaxGlobal();
    document.body.innerHTML = '<meta name="post-id" content="42">';
    document.body.className = "";
    jest.resetModules();

    require("./page-views");
    grantStatisticsConsent();
    jest.advanceTimersByTime(10000);
    await flush();

    expect(MockXHR.instances[0].sentBody).toContain("post_id=42");
  });

  it("reads the post id from a page-id- body class", async () => {
    setAjaxGlobal();
    document.body.innerHTML = "";
    document.body.className = "page-id-7";
    jest.resetModules();

    require("./page-views");
    grantStatisticsConsent();
    jest.advanceTimersByTime(10000);
    await flush();

    expect(MockXHR.instances[0].sentBody).toContain("post_id=7");
  });

  it("tracks the view once the user scrolls past 100px", async () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();

    window.dispatchEvent(new Event("scroll"));
    expect(MockXHR.instances).toHaveLength(0);

    Object.defineProperty(window, "scrollY", { writable: true, configurable: true, value: 150 });
    window.dispatchEvent(new Event("scroll"));
    await flush();

    expect(MockXHR.instances).toHaveLength(1);
  });

  it("tracks the view when the page becomes hidden after the minimum dwell time", async () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();
    jest.advanceTimersByTime(3000);

    Object.defineProperty(document, "hidden", { writable: true, configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
    await flush();

    expect(MockXHR.instances).toHaveLength(1);
  });

  it("does not track on visibilitychange before the minimum dwell time unless scrolled", () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();

    Object.defineProperty(document, "hidden", { writable: true, configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));

    expect(MockXHR.instances).toHaveLength(0);
  });

  it("tracks the view after 10 seconds regardless of scroll or visibility", async () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);
    await flush();

    expect(MockXHR.instances).toHaveLength(1);
  });

  it("does not send a second tracking request the same day for the same post", async () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);
    await flush();
    expect(MockXHR.instances).toHaveLength(1);

    Object.defineProperty(window, "scrollY", { writable: true, configurable: true, value: 200 });
    window.dispatchEvent(new Event("scroll"));
    await flush();

    expect(MockXHR.instances).toHaveLength(1);
  });

  it("sends the expected AJAX action, post id, and nonce", async () => {
    setAjaxGlobal();
    loadWithPostId(13);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);
    await flush();

    const request = MockXHR.instances[0];
    expect(request.url).toBe("/wp-admin/admin-ajax.php");
    expect(request.sentBody).toContain("action=kotlinskidev_track_page_view");
    expect(request.sentBody).toContain("nonce=abc123");
  });

  it("logs an error when the AJAX response is not valid JSON", async () => {
    setAjaxGlobal();
    loadWithPostId(21);
    grantStatisticsConsent();
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    jest.advanceTimersByTime(10000);
    await flush();
    MockXHR.instances[0].respond(200, "not-json{");

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining("21"));
    errorSpy.mockRestore();
  });

  it("does not write to localStorage or send anything without statistics consent", () => {
    setAjaxGlobal();
    loadWithPostId(9);

    jest.advanceTimersByTime(10000);

    expect(MockXHR.instances).toHaveLength(0);
    expect(localStorage.getItem(`pv_9_${new Date().toDateString()}`)).toBeNull();
  });

  it("sends the queued view once statistics consent is granted after the dwell threshold already passed", async () => {
    setAjaxGlobal();
    loadWithPostId(9);

    jest.advanceTimersByTime(10000);
    expect(MockXHR.instances).toHaveLength(0);

    grantStatisticsConsent();
    await flush();

    expect(MockXHR.instances).toHaveLength(1);
  });

  it("does not track when cmplz_fire_categories reports every category except statistics", () => {
    setAjaxGlobal();
    loadWithPostId(9);

    document.dispatchEvent(
      new CustomEvent("cmplz_fire_categories", {
        detail: { categories: ["functional", "marketing", "preferences"] },
      })
    );
    jest.advanceTimersByTime(10000);

    expect(MockXHR.instances).toHaveLength(0);
  });

  describe("fresh nonce", () => {
    const sentBodyFor = (postId: number): string =>
      MockXHR.instances.find((request) => request.sentBody.includes(`post_id=${postId}`))
        ?.sentBody ?? "";
    const mockFetch = (impl: jest.Mock) => {
      (global as unknown as { fetch: jest.Mock }).fetch = impl;
    };

    afterEach(() => {
      delete (global as unknown as { fetch?: unknown }).fetch;
    });

    it("replaces the cached nonce with a fresh one before sending", async () => {
      const fetchMock = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({ success: true, data: { nonce: "fresh999" } }),
      });
      mockFetch(fetchMock);
      setAjaxGlobal();
      loadWithPostId(77);
      grantStatisticsConsent();

      jest.advanceTimersByTime(10000);
      await flush();

      expect(fetchMock).toHaveBeenCalledWith(
        "/wp-admin/admin-ajax.php?action=kotlinskidev_page_view_nonce",
        { cache: "no-store", credentials: "same-origin" }
      );
      expect(sentBodyFor(77)).toContain("nonce=fresh999");
    });

    it("falls back to the cached nonce when the refresh fails", async () => {
      mockFetch(jest.fn().mockRejectedValue(new Error("offline")));
      setAjaxGlobal();
      loadWithPostId(77);
      grantStatisticsConsent();

      jest.advanceTimersByTime(10000);
      await flush();

      expect(sentBodyFor(77)).toContain("nonce=abc123");
    });

    it("does not request a nonce while the page loads", () => {
      const fetchMock = jest.fn();
      mockFetch(fetchMock);
      setAjaxGlobal();
      loadWithPostId(77);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("skips the refresh when the view was already counted today", async () => {
      const fetchMock = jest.fn();
      mockFetch(fetchMock);
      localStorage.setItem(`pv_77_${new Date().toDateString()}`, "1");
      setAjaxGlobal();
      loadWithPostId(77);
      grantStatisticsConsent();

      jest.advanceTimersByTime(10000);
      await flush();

      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});
