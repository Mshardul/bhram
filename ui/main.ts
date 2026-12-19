import { mount } from "svelte";
import libraryShader from "../engine/shaders/library.frag.glsl";
import App from "./App.svelte";

// The shared shader stays in the production bundle so the minify check can read it.
const shaderMarker = document.createElement("meta");
shaderMarker.name = "bhram-shader";
shaderMarker.content = libraryShader;
document.head.append(shaderMarker);

const target = document.getElementById("app");
if (!target) {
    throw new Error("Missing #app");
}

export default mount(App, { target });
