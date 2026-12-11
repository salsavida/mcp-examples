# Find dance events with Salsa Vida

Search for upcoming salsa and bachata events by city and date using the public [Salsa Vida MCP service](https://www.salsavida.com/developers/mcp/). Access is free and requires no API key. The example uses Node.js 22 or later and the official MCP client.

## Run the example

From this directory, install the dependency and search the next 14 days.

```sh
npm ci
node find-events.mjs "Paris France"
```

To choose your dates, replace the two placeholders with upcoming calendar dates at the destination. Both endpoints are inclusive.

```sh
node find-events.mjs "Paris France" YYYY-MM-DD YYYY-MM-DD
```

The script calls `search_locations` to resolve the city, then passes its stable ID to `search_events`. If multiple places match, run again with an ID from the list. With dates omitted, the search starts on the current UTC date.

The JSON output includes up to five scheduled occurrences, the dates searched, and a canonical Salsa Vida source URL for each listing. A `more_available` value of `true` means additional results exist. Link to each event when displaying its details. Check the listing and organizer before making plans.
