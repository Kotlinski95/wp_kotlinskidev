const REST_URL = "/wp-json/kotlinskidev/v1/page-view";

const sendBeacon = jest.fn<boolean, [string, URLSearchParams]>();
const fetchMock = jest.fn();

function setAjaxGlobal(restUrl: string | undefined = REST_URL) {
  (window as unknown as { kotlinskidev_ajax?: unknown }).kotlinskidev_ajax = restUrl
    ? { restUrl }
    : {};
}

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

function sentPostIds(): string[] {
  return sendBeacon.mock.calls.map(([, body]) => body.get("post_id") ?? "");
}

describe("page-views.ts", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    localStorage.clear();
    sendBeacon.mockReset().mockReturnValue(true);
    fetchMock.mockReset().mockResolvedValue({});
    Object.defineProperty(navigator, "sendBeacon", {
      writable: true,
      configurable: true,
      value: sendBeacon,
    });
    (global as unknown as { fetch: jest.Mock }).fetch = fetchMock;
    Object.defineProperty(window, "scrollY", { writable: true, configurable: true, value: 0 });
    Object.defineProperty(document, "hidden", { writable: true, configurable: true, value: false });
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    delete (window as unknown as { kotlinskidev_ajax?: unknown }).kotlinskidev_ajax;
    delete (global as unknown as { fetch?: unknown }).fetch;
    document.body.className = "";
  });

  it("does nothing when kotlinskidev_ajax is not present on window", () => {
    document.body.className = "postid-5";
    jest.resetModules();

    require("./page-views");
    jest.advanceTimersByTime(10000);

    expect(sendBeacon).not.toHaveBeenCalled();
  });

  it("does nothing when no post id can be determined", () => {
    setAjaxGlobal();
    document.body.innerHTML = "";
    document.body.className = "";
    jest.resetModules();

    require("./page-views");
    jest.advanceTimersByTime(10000);

    expect(sendBeacon).not.toHaveBeenCalled();
  });

  it("reads the post id from a meta tag when present", () => {
    setAjaxGlobal();
    document.body.innerHTML = '<meta name="post-id" content="42">';
    document.body.className = "";
    jest.resetModules();

    require("./page-views");
    grantStatisticsConsent();
    jest.advanceTimersByTime(10000);

    expect(sentPostIds()).toEqual(["42"]);
  });

  it("reads the post id from a page-id- body class", () => {
    setAjaxGlobal();
    document.body.innerHTML = "";
    document.body.className = "page-id-7";
    jest.resetModules();

    require("./page-views");
    grantStatisticsConsent();
    jest.advanceTimersByTime(10000);

    expect(sentPostIds()).toEqual(["7"]);
  });

  it("sends nothing over the network while the page loads", () => {
    setAjaxGlobal();
    loadWithPostId(9);

    expect(sendBeacon).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("tracks the view once the user scrolls past 100px", () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();

    window.dispatchEvent(new Event("scroll"));
    expect(sendBeacon).not.toHaveBeenCalled();

    Object.defineProperty(window, "scrollY", { writable: true, configurable: true, value: 150 });
    window.dispatchEvent(new Event("scroll"));

    expect(sendBeacon).toHaveBeenCalledTimes(1);
  });

  it("tracks the view when the page becomes hidden after the minimum dwell time", () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();
    jest.advanceTimersByTime(3000);

    Object.defineProperty(document, "hidden", { writable: true, configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));

    expect(sendBeacon).toHaveBeenCalledTimes(1);
  });

  it("does not track on visibilitychange before the minimum dwell time unless scrolled", () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();

    Object.defineProperty(document, "hidden", { writable: true, configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));

    expect(sendBeacon).not.toHaveBeenCalled();
  });

  it("tracks the view after 10 seconds regardless of scroll or visibility", () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);

    expect(sendBeacon).toHaveBeenCalledTimes(1);
  });

  it("does not send a second tracking request the same day for the same post", () => {
    setAjaxGlobal();
    loadWithPostId(9);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);
    expect(sendBeacon).toHaveBeenCalledTimes(1);

    Object.defineProperty(window, "scrollY", { writable: true, configurable: true, value: 200 });
    window.dispatchEvent(new Event("scroll"));

    expect(sendBeacon).toHaveBeenCalledTimes(1);
  });

  it("posts only the post id to the REST url, with no nonce and no admin-ajax call", () => {
    setAjaxGlobal();
    loadWithPostId(13);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);

    const [url, body] = sendBeacon.mock.calls[0];
    expect(url).toBe(REST_URL);
    expect(body.toString()).toBe("post_id=13");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falls back to the default REST url when the page config has none", () => {
    setAjaxGlobal(undefined);
    loadWithPostId(13);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);

    expect(sendBeacon.mock.calls[0][0]).toBe("/wp-json/kotlinskidev/v1/page-view");
  });

  it("falls back to a keepalive fetch when the browser refuses the beacon", () => {
    sendBeacon.mockReturnValue(false);
    setAjaxGlobal();
    loadWithPostId(13);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);

    expect(fetchMock).toHaveBeenCalledWith(REST_URL, {
      method: "POST",
      body: expect.any(URLSearchParams),
      keepalive: true,
      credentials: "same-origin",
    });
  });

  it("falls back to a keepalive fetch when sendBeacon does not exist", () => {
    Object.defineProperty(navigator, "sendBeacon", {
      writable: true,
      configurable: true,
      value: undefined,
    });
    setAjaxGlobal();
    loadWithPostId(13);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("swallows a failing fallback fetch", async () => {
    sendBeacon.mockReturnValue(false);
    fetchMock.mockRejectedValue(new Error("offline"));
    setAjaxGlobal();
    loadWithPostId(13);
    grantStatisticsConsent();

    jest.advanceTimersByTime(10000);
    await Promise.resolve();
    await Promise.resolve();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not write to localStorage or send anything without statistics consent", () => {
    setAjaxGlobal();
    loadWithPostId(9);

    jest.advanceTimersByTime(10000);

    expect(sendBeacon).not.toHaveBeenCalled();
    expect(localStorage.getItem(`pv_9_${new Date().toDateString()}`)).toBeNull();
  });

  it("sends the queued view once statistics consent is granted after the dwell threshold already passed", () => {
    setAjaxGlobal();
    loadWithPostId(9);

    jest.advanceTimersByTime(10000);
    expect(sendBeacon).not.toHaveBeenCalled();

    grantStatisticsConsent();

    expect(sendBeacon).toHaveBeenCalledTimes(1);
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

    expect(sendBeacon).not.toHaveBeenCalled();
  });
});
