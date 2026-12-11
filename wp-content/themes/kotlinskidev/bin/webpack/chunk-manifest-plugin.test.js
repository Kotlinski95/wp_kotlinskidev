const { collectChunkFiles } = require("./chunk-manifest-plugin");

describe("collectChunkFiles", () => {
  it("keeps versioned js and css files, drops maps, rtl copies and duplicates", () => {
    const chunks = [
      { files: new Set(["js/a.js?v=1", "js/a.js.map", "css/a.css?v=2", "css/a-rtl.css?v=2"]) },
      { files: new Set(["js/a.js?v=1", "js/main.js", "css/main.css", "build-id.php"]) },
    ];

    expect(collectChunkFiles(chunks)).toEqual([
      "css/a.css?v=2",
      "css/main.css",
      "js/a.js?v=1",
      "js/main.js",
    ]);
  });
});
