// A Go button for anything that knows its way (a `go`, systems/wayTo.js): put the HTML anywhere, a tap on it is heard by ui/goThere.js.
import { GUIDE_TEXT } from '../data/guide.js';

export const goButton = (go, label = GUIDE_TEXT.go) => (go ? `<button class="go way" data-way="${encodeURIComponent(JSON.stringify(go))}">${label}</button>` : '');
