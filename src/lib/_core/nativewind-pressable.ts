import { Pressable } from "react-native";
import { cssInterop } from "nativewind";

/**
 * Side-effect module: teaches NativeWind about <Pressable>.
 *
 * Pressable takes a style *function* (`({ pressed }) => style`), so NativeWind
 * cannot map `className` onto it automatically the way it does for View/Text.
 * Registering the interop here — once, from the root layout — makes
 * `className` work on every Pressable in the app.
 */
cssInterop(Pressable, { className: "style" });
