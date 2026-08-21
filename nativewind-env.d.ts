/// <reference types="nativewind/types" />

// Metro resolves CSS through NativeWind, but TypeScript still needs to know
// that a side-effect `import "./global.css"` is legal.
declare module "*.css";
