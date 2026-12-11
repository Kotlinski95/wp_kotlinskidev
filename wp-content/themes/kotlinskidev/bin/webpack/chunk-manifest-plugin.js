const path = require("node:path");
const webpack = require("webpack");

const MANIFEST_FILE = "chunk-manifest.json";

const isServedAsset = (filename) =>
  /\.(js|css)(\?|$)/.test(filename) && !/-rtl\.css(\?|$)/.test(filename);

const collectChunkFiles = (chunks) => {
  const files = new Set();
  for (const chunk of chunks) {
    for (const filename of chunk.files) {
      if (isServedAsset(filename)) {
        files.add(path.posix.normalize(filename));
      }
    }
  }
  return [...files].sort();
};

class ChunkManifestPlugin {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("ChunkManifestPlugin", (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: "ChunkManifestPlugin", stage: webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT },
        () => {
          const files = collectChunkFiles(compilation.chunks);
          compilation.emitAsset(
            MANIFEST_FILE,
            new webpack.sources.RawSource(JSON.stringify({ files }))
          );
        }
      );
    });
  }
}

module.exports = ChunkManifestPlugin;
module.exports.collectChunkFiles = collectChunkFiles;
