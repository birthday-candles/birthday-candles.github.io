# Birthday Candles

A dependency-free `<birthday-candles>` web component for making a birthday wish.
Serve this directory over HTTPS (or localhost) and open `index.html`.

The words used here (Host, Birthday person, Cake link, Blow, Blow threshold…)
are defined in [GLOSSARY.md](GLOSSARY.md).

## How it works

- **Microphone test.** On a device's first visit the page asks for a short
  Microphone test: it listens to the room, then to three Blows, and sets the
  Blow threshold. It can be skipped, and run again later with "Test the
  microphone again". The result is remembered on the device.
- **Celebrate.** The Host enters a name, a Candle count (or a Birth date, to
  use the Age) and an optional Message, then presses **Celebrate**. Three
  Blows put the candles out: blow at the microphone, or press the button.
  The form is remembered on the device.
- **Share.** **Share** makes a Cake link for the Birthday person: copied to
  the clipboard, or offered through the share sheet on phones and tablets.

## Cake links

A link opens a ready cake (with "Tap to light the candles", and no form) when
it has a Candle count:

- `candles` (or the older `count`): a Candle count from 0 to 200.
- `name`: the Birthday person's name.
- `message` (or the older `word`): the Message the confetti forms. The
  default is `Congratulations`.

For example: `?name=Sam&candles=26&message=Hooray`

Share never puts the Birth date in a link; it works out the Age when sharing
(see [ADR 0001](docs/adr/0001-cake-link-carries-candle-count-not-birth-date.md)).
Older links with `date` (`YYYY-MM-DD`) still open as a Cake link, with the Age
worked out when opened. A link with only `name` and/or `message` fills in the
form instead. Opening a Cake link never changes what the device remembers.

## Using the component elsewhere

Load `birthday-candles.js` as a module and add
`<birthday-candles></birthday-candles>`. Microphone access needs a secure
context and permission; the blow button always works without it.
