import { useLayoutEffect, useState } from "react";
import { TapGestureRecognizer } from "nitro-ui-renderer";

// NitroUI has no Pressable: a view takes native gesture recognizers. One
// recognizer per view for its lifetime, so a recycled list row does not
// build a new one each time it is bound; only the callback is swapped.
export function useTap(onTap: () => void): TapGestureRecognizer[] {
  const [recognizers] = useState(() => [new TapGestureRecognizer()]);

  useLayoutEffect(() => {
    recognizers[0].onTap = onTap;
  }, [recognizers, onTap]);

  return recognizers;
}
