// Polyfill for TextEncoder/TextDecoder in jsdom
import { TextEncoder, TextDecoder } from "util";

Object.assign(global, { TextEncoder, TextDecoder });
