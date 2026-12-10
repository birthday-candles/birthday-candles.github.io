# Birthday Candles

A dependency-free `<birthday-candles>` web component for making a birthday wish.
Serve this directory over HTTPS (or localhost), open `index.html`, and press
**Celebrate**. Allow microphone access and blow three separate times, or use
the button to blow out the candles.

The form can be prefilled using URL parameters:

- `name`: the birthday person's name.
- `candles` (or `count`): a candle count from 0 to 200.
- `date`: a birth date in `YYYY-MM-DD` format, used to calculate the age.
  If both date and count are supplied, the date is selected.
- `message` (or `word`): the word or message formed by the confetti. The
  default is `Congratiolations`.

For example: `?name=Sam&date=2000-05-01&message=Hooray`

To use the component on another page, load `birthday-candles.js` as a module
and add `<birthday-candles></birthday-candles>`. Microphone access requires a
secure context and permission; the button remains available without it.
