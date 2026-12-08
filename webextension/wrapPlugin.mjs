import path from 'path'

const bootstrapPath = path.resolve("src/bootstrap.ts");

const wrapPlugin = {
  name: "content-wrap",
  setup(build) {
    build.onResolve({ filter: /^wrap:/ }, (args) => ({
      path: path.resolve(args.path.slice("wrap:".length)),
      namespace: "content-wrap",
    }));

    build.onLoad({ filter: /.*/, namespace: "content-wrap" }, (args) => {
      const name = path.basename(args.path, ".ts");
      return {
        loader: "ts",
        resolveDir: path.dirname(args.path),
        contents: `
          import { bootstrap } from ${JSON.stringify(bootstrapPath)};
          import run from ${JSON.stringify(args.path)};
          bootstrap(run);
        `,
      };
    });
  },
};

export default wrapPlugin