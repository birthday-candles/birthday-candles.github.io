# A Cake link carries the Candle count, never the Birth date

When a Host shares a cake, the Age is worked out on the Host's device at that moment and the Cake link carries only the resulting Candle count, the name and the Message. A Birth date is personal: a link travels through chat histories and browser history and is readable by anyone it is forwarded to. We accept that a Cake link opened after the next birthday shows last year's Age.

## Consequences

Old links with `?date=` still open as a Cake link, for backwards compatibility, with the Age worked out when opened. So the page reads `date` from links, but Share never writes it. That is deliberate, not an oversight to "fix".
