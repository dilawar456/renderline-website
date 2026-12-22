import sampleManifest from "./published-drawing-samples.json";
import { validSamples } from "./drawing-samples";
export const bundledSamples = validSamples(sampleManifest) ? sampleManifest : [];
