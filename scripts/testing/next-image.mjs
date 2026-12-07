import { createElement } from "react";
import imageModule from "next/image.js";

// Node tests have no Next compiler interop or image optimizer configuration.
export default function TestImage(props) {
  return createElement(imageModule.default, { ...props, unoptimized: true });
}
